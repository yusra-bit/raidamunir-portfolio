export interface TikTokVideo {
  /** Numeric video id. This is all the official embed player needs. */
  id: string
  /** Account name without the @. Only known when a full video link was given. */
  username: string | null
  /** Link to the video on tiktok.com. Only known when a full video link was given. */
  watchUrl: string | null
}

const HOSTS = new Set(['tiktok.com', 'www.tiktok.com', 'm.tiktok.com'])
/** https://www.tiktok.com/@username/video/1234567890123456789 */
const VIDEO_PATH = /^\/@([A-Za-z0-9._-]+)\/video\/(\d{8,25})\/?$/
/** https://www.tiktok.com/player/v1/1234567890123456789  (the src of TikTok's embed code) */
const PLAYER_PATH = /^\/(?:player\/v1|embed(?:\/v2)?)\/(\d{8,25})\/?$/
const BARE_ID = /^\d{8,25}$/

/**
 * Reads whatever was pasted into `tiktokUrl` and finds the video. Accepted:
 *  - the src of TikTok's embed code (.../player/v1/<id>?...), query string and all
 *  - a full video link (.../@username/video/<id>); this also enables the "Watch on TikTok" button
 *  - a bare numeric video id
 *  - TikTok's whole <iframe ...> embed code, from which the src is taken
 * Returns null for anything else, including short share links (vm.tiktok.com), which hide the
 * video id behind a redirect the browser cannot follow here.
 */
export function parseTikTokUrl(input: string): TikTokVideo | null {
  let text = input.trim()

  if (text.startsWith('<')) {
    const src = /\ssrc\s*=\s*["']([^"']+)["']/i.exec(text)
    if (!src) return null
    text = src[1]
  }

  if (BARE_ID.test(text)) return { id: text, username: null, watchUrl: null }

  let url: URL
  try {
    url = new URL(text)
  } catch {
    return null
  }
  if (url.protocol !== 'https:' && url.protocol !== 'http:') return null
  if (!HOSTS.has(url.hostname.toLowerCase())) return null

  const video = VIDEO_PATH.exec(url.pathname)
  if (video) {
    const [, username, id] = video
    return { id, username, watchUrl: `https://www.tiktok.com/@${username}/video/${id}` }
  }

  const player = PLAYER_PATH.exec(url.pathname)
  if (player) return { id: player[1], username: null, watchUrl: null }

  return null
}

/**
 * TikTok's official Embed Player (https://developers.tiktok.com/doc/embed-player).
 *  - music_info, description: show the sound and caption (TikTok's own attribution).
 *  - autoplay: the video starts as soon as the player loads, because the visitor just pressed play.
 *  - rel=0: the "more videos" row shows this creator's own videos. The default (1) shows
 *    recommendations from other accounts.
 *  - muted is left off, because muted=1 stops viewers turning the sound on. Pass { muted: true }
 *    only as a fallback when a browser refuses to autoplay with sound.
 */
export function tiktokPlayerUrl(id: string, options: { muted?: boolean } = {}): string {
  const params = new URLSearchParams({
    embed_from: 'webapp_share',
    music_info: '1',
    description: '1',
    autoplay: '1',
    rel: '0',
  })
  if (options.muted) params.set('muted', '1')
  return `https://www.tiktok.com/player/v1/${id}?${params}`
}
