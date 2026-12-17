import type { MissingReason } from './tiktokThumbnails'
import type { PlayableVideo } from './videos'

/** What each reason means for the person editing videos.ts, and what to do about it. */
const advice: Record<MissingReason, string> = {
  unavailable: 'TikTok says this video is unavailable (deleted, private or the link is wrong). Check the link.',
  'no-thumbnail': 'TikTok answered but gave no thumbnail. Add a local `thumbnail` file in videos.ts.',
  unreachable: 'TikTok could not be reached from the browser (offline, blocked, or the endpoint refuses browser requests). Run `npm run thumbnails` to fetch it from the server side.',
  timeout: 'TikTok did not answer in time. It will be tried again later.',
  'invalid-response': 'TikTok sent an answer that could not be used. Add a local `thumbnail` file in videos.ts.',
  mismatch: 'TikTok answered with a different video, so it was rejected. Check the link.',
  'image-failed': 'TikTok gave a thumbnail link but the image would not load. Add a local `thumbnail` file in videos.ts.',
}

const missing = new Map<string, { video: string; reason: MissingReason; fix: string }>()
let timer: number | undefined

/**
 * Development only: lists every video that ended up without a thumbnail, once things settle,
 * so none are missed. Nothing is shown in the production site's console.
 */
export function reportMissingThumbnail(item: PlayableVideo, reason: MissingReason) {
  if (!import.meta.env.DEV) return
  const { video, tiktok } = item
  const idOnly = tiktok.watchUrl === null
  missing.set(video.id, {
    video: tiktok.watchUrl ?? `video ${tiktok.id}`,
    reason,
    fix: idOnly
      ? `${advice[reason]} This entry has no account name; a full address (https://www.tiktok.com/@username/video/${tiktok.id}) is more reliable.`
      : advice[reason],
  })
  window.clearTimeout(timer)
  timer = window.setTimeout(() => {
    console.warn(`[thumbnails] ${missing.size} video(s) have no thumbnail:`)
    console.table(Object.fromEntries([...missing].map(([id, info]) => [id, info])))
  }, 1500)
}
