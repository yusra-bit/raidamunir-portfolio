#!/usr/bin/env node
/**
 * Fetches each video's thumbnail from TikTok's official oEmbed endpoint and saves the results in
 * src/data/tiktok-oembed.json, which the site uses as a ready-made cache.
 *
 *   npm run thumbnails            fetch what is missing or about to expire
 *   npm run thumbnails -- --force fetch everything again
 *
 * It also runs automatically before `npm run dev` and `npm run build`.
 *
 * It never fails the build: if TikTok cannot be reached, or a video has no thumbnail, it says so
 * and leaves the existing cache alone. TikTok's thumbnail links are signed and expire, so the site
 * also refreshes them in the browser; this just gives the first visit a head start.
 */
import { readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const VIDEOS = `${ROOT}src/data/videos.ts`
const CACHE = `${ROOT}src/data/tiktok-oembed.json`
const ENDPOINT = process.env.TIKTOK_OEMBED_ENDPOINT || 'https://www.tiktok.com/oembed'
const FORCE = process.argv.includes('--force')

const HOUR = 3_600_000
const MAX_TTL = 24 * HOUR
const DEFAULT_TTL = 6 * HOUR
const SAFETY = 10 * 60_000
const CONCURRENCY = 3
const TIMEOUT_MS = 8000

// ---- reading videos.ts (same rules as src/lib/tiktok.ts) -------------------------------------

const HOSTS = new Set(['tiktok.com', 'www.tiktok.com', 'm.tiktok.com'])
const VIDEO_PATH = /^\/@([A-Za-z0-9._-]+)\/video\/(\d{8,25})\/?$/
const PLAYER_PATH = /^\/(?:player\/v1|embed(?:\/v2)?)\/(\d{8,25})\/?$/
const BARE_ID = /^\d{8,25}$/

function parse(input) {
  let text = input.trim()
  if (text.startsWith('<')) {
    const src = /\ssrc\s*=\s*["']([^"']+)["']/i.exec(text)
    if (!src) return null
    text = src[1]
  }
  if (BARE_ID.test(text)) return { id: text, watchUrl: null }
  let url
  try {
    url = new URL(text)
  } catch {
    return null
  }
  if (!['https:', 'http:'].includes(url.protocol) || !HOSTS.has(url.hostname.toLowerCase())) return null
  const video = VIDEO_PATH.exec(url.pathname)
  if (video) return { id: video[2], watchUrl: `https://www.tiktok.com/@${video[1]}/video/${video[2]}` }
  const player = PLAYER_PATH.exec(url.pathname)
  return player ? { id: player[1], watchUrl: null } : null
}

async function readVideos() {
  const source = await readFile(VIDEOS, 'utf8')
  // Only the data, not the example in the comment above it.
  const data = source.slice(source.indexOf('export const videos'))
  const found = []
  const seen = new Set()
  for (const match of data.matchAll(/tiktokUrl:\s*(['"`])([\s\S]*?)\1/g)) {
    const video = parse(match[2])
    if (video && !seen.has(video.id)) {
      seen.add(video.id)
      found.push(video)
    }
  }
  return found
}

// ---- asking oEmbed (same checks as src/lib/tiktokThumbnails.ts) ------------------------------

function expiryOf(url, fetchedAt) {
  let expires = fetchedAt + DEFAULT_TTL
  const signed = Number(new URL(url).searchParams.get('x-expires'))
  if (Number.isFinite(signed) && signed > 0) expires = signed * 1000
  return Math.min(expires, fetchedAt + MAX_TTL) - SAFETY
}

function answerIsFor(data) {
  if (data.embed_product_id != null) return String(data.embed_product_id)
  const match = typeof data.html === 'string' && (/data-video-id="(\d+)"/.exec(data.html) ?? /\/video\/(\d+)/.exec(data.html))
  return match ? match[1] : null
}

function usernameFrom(data) {
  const fromUrl = typeof data.author_url === 'string' ? /\/@([^/?#]+)/.exec(data.author_url)?.[1] : undefined
  for (const candidate of [data.author_unique_id, fromUrl]) {
    if (typeof candidate === 'string' && /^[A-Za-z0-9._-]{1,64}$/.test(candidate)) return candidate
  }
  return undefined
}

async function ask(video) {
  const source = video.watchUrl ?? `https://www.tiktok.com/@_/video/${video.id}`
  let response
  try {
    response = await fetch(`${ENDPOINT}?url=${encodeURIComponent(source)}`, { signal: AbortSignal.timeout(TIMEOUT_MS) })
  } catch (error) {
    return { reason: error?.name === 'TimeoutError' ? 'timeout' : 'unreachable', network: true }
  }
  if (!response.ok) return { reason: [400, 403, 404, 410].includes(response.status) ? 'unavailable' : `http ${response.status}` }
  let data
  try {
    data = await response.json()
  } catch {
    return { reason: 'invalid response' }
  }
  const about = answerIsFor(data ?? {})
  if (about && about !== video.id) return { reason: 'mismatch (answer was for another video)' }
  if (typeof data?.thumbnail_url !== 'string' || !data.thumbnail_url) return { reason: 'no thumbnail' }
  let url
  try {
    url = new URL(data.thumbnail_url)
  } catch {
    return { reason: 'invalid response' }
  }
  if (url.protocol !== 'https:') return { reason: 'invalid response' }
  const now = Date.now()
  const entry = { u: url.href, f: now, x: expiryOf(url.href, now) }
  const username = usernameFrom(data)
  if (username) entry.n = username
  return { entry }
}

// ---- main ------------------------------------------------------------------------------------

async function main() {
  const videos = await readVideos()
  let cache = {}
  try {
    cache = JSON.parse(await readFile(CACHE, 'utf8'))
  } catch {
    /* first run, or an unreadable file: start from empty */
  }

  const now = Date.now()
  const todo = videos.filter((v) => FORCE || !(cache[v.id]?.u && (cache[v.id].x ?? 0) - now > HOUR))
  console.log(`[thumbnails] ${videos.length} video(s) in videos.ts, ${videos.length - todo.length} already cached, ${todo.length} to fetch`)

  const next = {}
  for (const v of videos) if (cache[v.id]) next[v.id] = cache[v.id] // also drops videos that were removed
  const failures = []
  let networkDown = 0
  let cursor = 0

  async function worker() {
    while (cursor < todo.length && networkDown < 3) {
      const video = todo[cursor++]
      const result = await ask(video)
      if (result.entry) {
        next[video.id] = result.entry
        console.log(`  ok    ${video.id}`)
      } else {
        failures.push({ id: video.id, reason: result.reason })
        console.log(`  none  ${video.id}  (${result.reason})`)
        if (result.network) networkDown++
      }
    }
  }
  await Promise.all(Array.from({ length: Math.min(CONCURRENCY, todo.length) }, worker))

  if (networkDown >= 3) console.log('[thumbnails] TikTok could not be reached from here, so the rest were skipped. Existing cache kept.')
  const sorted = Object.fromEntries(Object.entries(next).sort(([a], [b]) => a.localeCompare(b)))
  await writeFile(CACHE, `${JSON.stringify(sorted, null, 2)}\n`)
  if (failures.length && networkDown < 3) console.log(`[thumbnails] ${failures.length} video(s) have no thumbnail from TikTok; they will show "Thumbnail unavailable".`)
}

main().catch((error) => {
  console.log(`[thumbnails] skipped: ${error?.message ?? error}`)
})
