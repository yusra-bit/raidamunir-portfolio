import seedData from '@/data/tiktok-oembed.json'
import type { TikTokVideo } from './tiktok'

/**
 * Thumbnails for the video phones, from TikTok's official oEmbed endpoint.
 *
 * What it does, in order, for each video:
 *   1. Looks in memory, then the browser's local cache, then the build-time cache
 *      (src/data/tiktok-oembed.json, written by scripts/sync-tiktok-thumbnails.mjs).
 *   2. If nothing usable is cached, asks https://www.tiktok.com/oembed for the video.
 *   3. Checks the answer really belongs to this video before trusting it.
 *   4. Caches it until the link TikTok gave us expires.
 *
 * It never makes up an image. If TikTok gives no thumbnail the result is "missing", with the reason.
 */

export type MissingReason =
  | 'unavailable' // TikTok says the video does not exist, is private or was removed
  | 'no-thumbnail' // TikTok answered but included no thumbnail
  | 'unreachable' // the request failed (offline, blocked by the browser, or TikTok is down)
  | 'timeout' // no answer in time
  | 'invalid-response' // an answer we could not use
  | 'mismatch' // the answer was for a different video, so it was rejected
  | 'image-failed' // TikTok's link was given but the image would not load

export type ThumbnailResult =
  | { status: 'ready'; url: string; source: 'seed' | 'cache' | 'network' | 'stale' }
  | { status: 'missing'; reason: MissingReason }

/** One remembered answer. Short keys keep the stored text small. */
interface Entry {
  /** thumbnail url */
  u?: string
  /** fetched at (ms) */
  f: number
  /** link expires at (ms), already reduced by a safety margin */
  x?: number
  /** why the last attempt failed */
  fail?: MissingReason
  /** do not retry before (ms) */
  r?: number
  /** the account name, without the @ */
  n?: string
}

const ENDPOINT = 'https://www.tiktok.com/oembed'
const STORAGE_KEY = 'raida:tiktok-oembed:v1'
const TIMEOUT_MS = 8000
const CONCURRENCY = 3
const HOUR = 3_600_000
/** TikTok's thumbnail links are signed and expire; never trust one for longer than this. */
const MAX_TTL = 24 * HOUR
/** Used when the link carries no expiry of its own. */
const DEFAULT_TTL = 6 * HOUR
const SAFETY = 10 * 60_000
const KEEP_FOR = 7 * 24 * HOUR

const seed = seedData as Record<string, Entry>
const memory = new Map<string, Entry>()
const ignoredSeed = new Set<string>()
const inflight = new Map<string, Promise<ThumbnailResult>>()
let storeLoaded = false

// ---- storage ---------------------------------------------------------------------------------

function loadStore() {
  if (storeLoaded) return
  storeLoaded = true
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}') as Record<string, Entry>
    const now = Date.now()
    for (const [id, entry] of Object.entries(raw)) {
      if (entry && typeof entry.f === 'number' && now - entry.f < KEEP_FOR) memory.set(id, entry)
    }
  } catch {
    /* private mode or corrupt data: carry on without a persistent cache */
  }
}

function saveStore() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(Object.fromEntries(memory)))
  } catch {
    /* storage full or unavailable: the in-memory copy still works for this visit */
  }
}

function entryFor(id: string): Entry | undefined {
  loadStore()
  const own = memory.get(id)
  if (own) return own
  return ignoredSeed.has(id) ? undefined : seed[id]
}

function remember(id: string, entry: Entry) {
  memory.set(id, entry)
  saveStore()
}

// ---- reading the cache -----------------------------------------------------------------------

function sourceOf(id: string): 'seed' | 'cache' {
  return memory.has(id) ? 'cache' : 'seed'
}

/**
 * What is already known about a video, without any network request. Returns null when the cache
 * has nothing usable and a request is needed.
 */
export function peekThumbnail(id: string): ThumbnailResult | null {
  const entry = entryFor(id)
  if (!entry) return null
  const now = Date.now()
  if (entry.u && (entry.x ?? 0) > now) return { status: 'ready', url: entry.u, source: sourceOf(id) }
  if (entry.fail && (entry.r ?? 0) > now) {
    // A recent failure is remembered so a broken video is not asked about again and again.
    // An old link is still worth a try: it may well load even though it is past its expiry.
    return entry.u ? { status: 'ready', url: entry.u, source: 'stale' } : { status: 'missing', reason: entry.fail }
  }
  return null
}

/** The account name already known for a video (from an earlier answer), or undefined. */
export function knownUsername(id: string): string | undefined {
  return entryFor(id)?.n
}

/** Throw away what is cached for a video, e.g. because its image link no longer loads. */
export function forgetThumbnail(id: string) {
  const username = entryFor(id)?.n
  memory.delete(id)
  ignoredSeed.add(id)
  if (username) memory.set(id, { f: Date.now(), n: username }) // keep the name, drop the picture link
  saveStore()
}

// ---- asking TikTok ---------------------------------------------------------------------------

/**
 * The address to ask oEmbed about. A full video link is used as given. Entries that only have a
 * video number (from TikTok's embed code) are asked about with a placeholder account name, which
 * is a best effort: oEmbed may refuse it, in which case the entry is reported as missing a
 * thumbnail and a full video link in videos.ts is the fix.
 */
export function oembedSource(tiktok: TikTokVideo): string {
  return tiktok.watchUrl ?? `https://www.tiktok.com/@_/video/${tiktok.id}`
}

/** Works out when a signed thumbnail link stops working. */
function expiryOf(url: string, fetchedAt: number): number {
  let expires = fetchedAt + DEFAULT_TTL
  try {
    const signed = Number(new URL(url).searchParams.get('x-expires'))
    if (Number.isFinite(signed) && signed > 0) expires = signed * 1000
  } catch {
    /* keep the default */
  }
  return Math.min(expires, fetchedAt + MAX_TTL) - SAFETY
}

/** Which video an oEmbed answer is about, if it says. */
function answerIsFor(data: Record<string, unknown>): string | null {
  const direct = data.embed_product_id
  if (typeof direct === 'string' || typeof direct === 'number') return String(direct)
  const html = data.html
  if (typeof html === 'string') {
    const match = /data-video-id="(\d+)"/.exec(html) ?? /\/video\/(\d+)/.exec(html)
    if (match) return match[1]
  }
  return null
}

/** The account name from an oEmbed answer, if it gave one in a form we can trust. */
function usernameFrom(data: Record<string, unknown>): string | undefined {
  const fromUrl = typeof data.author_url === 'string' ? /\/@([^/?#]+)/.exec(data.author_url)?.[1] : undefined
  for (const candidate of [data.author_unique_id, fromUrl]) {
    if (typeof candidate === 'string' && /^[A-Za-z0-9._-]{1,64}$/.test(candidate)) return candidate
  }
  return undefined
}

const retryDelay = (reason: MissingReason) => (reason === 'unreachable' || reason === 'timeout' ? 10 * 60_000 : HOUR)

function fail(tiktok: TikTokVideo, reason: MissingReason, username?: string): ThumbnailResult {
  const previous = memory.get(tiktok.id)
  const now = Date.now()
  remember(tiktok.id, { ...previous, f: now, fail: reason, r: now + retryDelay(reason), n: username ?? previous?.n })
  return previous?.u ? { status: 'ready', url: previous.u, source: 'stale' } : { status: 'missing', reason }
}

async function request(tiktok: TikTokVideo): Promise<ThumbnailResult> {
  const controller = new AbortController()
  const timer = window.setTimeout(() => controller.abort(), TIMEOUT_MS)
  try {
    const response = await fetch(`${ENDPOINT}?url=${encodeURIComponent(oembedSource(tiktok))}`, {
      signal: controller.signal,
      credentials: 'omit',
    })
    if (!response.ok) return fail(tiktok, [400, 403, 404, 410].includes(response.status) ? 'unavailable' : 'unreachable')

    let data: Record<string, unknown>
    try {
      data = (await response.json()) as Record<string, unknown>
    } catch {
      return fail(tiktok, 'invalid-response')
    }
    if (!data || typeof data !== 'object') return fail(tiktok, 'invalid-response')

    // The answer must be about this video. Only a positive mismatch rejects it, and a different
    // video's account name is never used.
    const about = answerIsFor(data)
    if (about && about !== tiktok.id) return fail(tiktok, 'mismatch')

    const username = usernameFrom(data)
    const thumbnail = data.thumbnail_url
    if (typeof thumbnail !== 'string' || !thumbnail) return fail(tiktok, 'no-thumbnail', username)

    let url: URL
    try {
      url = new URL(thumbnail)
    } catch {
      return fail(tiktok, 'invalid-response', username)
    }
    if (url.protocol !== 'https:') return fail(tiktok, 'invalid-response', username)

    const now = Date.now()
    remember(tiktok.id, { u: url.href, f: now, x: expiryOf(url.href, now), n: username })
    return { status: 'ready', url: url.href, source: 'network' }
  } catch (error) {
    return fail(tiktok, error instanceof DOMException && error.name === 'AbortError' ? 'timeout' : 'unreachable')
  } finally {
    window.clearTimeout(timer)
  }
}

// ---- politeness: never more than a few requests at once --------------------------------------

let active = 0
const waiting: Array<() => void> = []

function enqueue<T>(task: () => Promise<T>): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const run = () => {
      active++
      task()
        .then(resolve, reject)
        .finally(() => {
          active--
          waiting.shift()?.()
        })
    }
    if (active < CONCURRENCY) run()
    else waiting.push(run)
  })
}

/**
 * The thumbnail for a video: from the cache if it is good, otherwise from TikTok. Asking again
 * while a request is already running joins that request instead of making a second one.
 */
export function loadThumbnail(tiktok: TikTokVideo): Promise<ThumbnailResult> {
  const known = peekThumbnail(tiktok.id)
  if (known) return Promise.resolve(known)
  const running = inflight.get(tiktok.id)
  if (running) return running
  const promise = enqueue(() => request(tiktok)).finally(() => inflight.delete(tiktok.id))
  inflight.set(tiktok.id, promise)
  return promise
}
