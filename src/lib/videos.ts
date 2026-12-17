import type { Video } from '@/types'
import { parseTikTokUrl, type TikTokVideo } from './tiktok'

/** A data-file entry that passed validation, paired with its parsed TikTok details. */
export interface PlayableVideo {
  video: Video
  tiktok: TikTokVideo
}

const warn = (message: string) => {
  if (import.meta.env.DEV) console.warn(`[videos.ts] ${message}`)
}

/**
 * Turns the raw data file into what the gallery renders. Invalid links and duplicate ids are
 * skipped (with a development warning) so one typo never breaks the whole section.
 */
export function getPlayableVideos(list: readonly Video[]): PlayableVideo[] {
  const seen = new Set<string>()
  const playable: PlayableVideo[] = []

  for (const video of list) {
    if (seen.has(video.id)) {
      warn(`Skipped the entry with id "${video.id}": the id is used more than once.`)
      continue
    }
    const tiktok = parseTikTokUrl(video.tiktokUrl)
    if (!tiktok) {
      warn(
        `Skipped the entry with id "${video.id}": could not find a TikTok video in "${video.tiktokUrl}". ` +
          'Use the src of the embed code (https://www.tiktok.com/player/v1/<id>) or the full video link (https://www.tiktok.com/@username/video/<id>).',
      )
      continue
    }
    seen.add(video.id)
    playable.push({ video, tiktok })
  }
  return playable
}
