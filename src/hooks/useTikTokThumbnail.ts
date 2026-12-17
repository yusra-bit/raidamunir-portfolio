import { useCallback, useEffect, useRef, useState } from 'react'
import { reportMissingThumbnail } from '@/lib/thumbnailReport'
import { forgetThumbnail, knownUsername, loadThumbnail, peekThumbnail, type MissingReason, type ThumbnailResult } from '@/lib/tiktokThumbnails'
import type { PlayableVideo } from '@/lib/videos'

export interface ThumbnailView {
  status: 'loading' | 'ready' | 'missing'
  src: string | null
  /** Where the picture came from: TikTok, or the local file named in videos.ts. */
  source: 'tiktok' | 'local' | null
  reason: MissingReason | null
  /** The account name (no @): from the video's address, or else from what TikTok said. Null if unknown. */
  username: string | null
  /** Pass to the <img>, so a link that has expired is replaced once, then given up on. */
  onImageError: () => void
}

/**
 * Resolves the picture for one phone.
 *   1. TikTok's own thumbnail (from the cache, or from oEmbed once `enabled`).
 *   2. If TikTok gives none: the local `thumbnail` file named in videos.ts, if there is one.
 *   3. Otherwise "missing". Nothing is ever generated or substituted.
 */
export function useTikTokThumbnail(item: PlayableVideo, enabled: boolean): ThumbnailView {
  const { tiktok, video } = item
  const [result, setResult] = useState<ThumbnailResult | null>(() => peekThumbnail(tiktok.id))
  const retried = useRef(false)

  useEffect(() => {
    if (!enabled || result) return
    let cancelled = false
    loadThumbnail(tiktok).then((next) => {
      if (!cancelled) setResult(next)
    })
    return () => {
      cancelled = true
    }
  }, [enabled, result, tiktok])

  const onImageError = useCallback(() => {
    if (result?.status !== 'ready') return
    forgetThumbnail(tiktok.id)
    if (retried.current) {
      setResult({ status: 'missing', reason: 'image-failed' })
    } else {
      retried.current = true
      setResult(null) // ask TikTok for a fresh link, once
    }
  }, [result, tiktok.id])

  let view: Pick<ThumbnailView, 'status' | 'src' | 'source' | 'reason'>
  if (result?.status === 'ready') {
    view = { status: 'ready', src: result.url, source: 'tiktok', reason: null }
  } else if (result?.status === 'missing') {
    view = video.thumbnail
      ? { status: 'ready', src: video.thumbnail, source: 'local', reason: null }
      : { status: 'missing', src: null, source: null, reason: result.reason }
  } else {
    view = { status: 'loading', src: null, source: null, reason: null }
  }

  const missingReason = view.status === 'missing' ? view.reason : null
  useEffect(() => {
    if (missingReason) reportMissingThumbnail(item, missingReason)
  }, [missingReason, item])

  return { ...view, username: tiktok.username ?? knownUsername(tiktok.id) ?? null, onImageError }
}
