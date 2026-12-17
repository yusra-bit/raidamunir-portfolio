import { Play } from 'lucide-react'
import { motion } from 'motion/react'
import { useEffect, useRef } from 'react'
import { useTikTokThumbnail } from '@/hooks/useTikTokThumbnail'
import type { PlayableVideo } from '@/lib/videos'
import { TikTokEmbed } from './TikTokEmbed'
import { ImageFrame, Label, PhoneFrame } from '@/components/ui'
import { useNearViewport } from '@/hooks/useNearViewport'

interface VideoCardProps {
  item: PlayableVideo
  /** Position in the list. Used only to name the button for screen readers. */
  index: number
  playing: boolean
  onPlay: (id: string) => void
  /** `returnFocus` is true when the visitor asked to stop (so focus goes back to the card). */
  onStop: (returnFocus: boolean) => void
}

/**
 * A video shown on a phone, captioned with the creator's username and nothing else. At rest the
 * screen holds TikTok's own thumbnail and a play button; pressing play swaps the screen for
 * TikTok's official player, right there. Nothing is made up: with no thumbnail the screen is
 * plain and says so. Only one card plays at a time (the parent decides which).
 */
export function VideoCard({ item, index, playing, onPlay, onStop }: VideoCardProps) {
  const { video, tiktok } = item
  const cardRef = useRef<HTMLElement>(null)
  const stopRef = useRef<HTMLButtonElement>(null)

  // The thumbnail is only asked for once the phone is near the screen.
  const near = useNearViewport(cardRef)
  const thumb = useTikTokThumbnail(item, near)
  const by = thumb.username ? ` by @${thumb.username}` : ''

  const cover = `${import.meta.env.BASE_URL}covers/${video.id}.png`
  // The play button is replaced by the player, so hand keyboard focus to the Stop button.
  useEffect(() => {
    if (playing) stopRef.current?.focus({ preventScroll: true })
  }, [playing])

  // A video scrolled completely out of view stops, so sound never carries on out of sight.
  useEffect(() => {
    const card = cardRef.current
    if (!playing || !card) return
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) onStop(false)
    })
    observer.observe(card)
    return () => observer.disconnect()
  }, [playing, onStop])

  return (
    <motion.article
      ref={cardRef}
      data-video-id={video.id}
      data-thumbnail={thumb.status}
      data-thumbnail-source={thumb.source ?? undefined}
      data-thumbnail-reason={thumb.reason ?? undefined}
      initial="rest"
      whileHover="hover"
      className="group relative has-[button:focus-visible]:outline-2 has-[button:focus-visible]:outline-offset-8 has-[button:focus-visible]:outline-paper"
    >
      {/* The play button covers the whole card, so the phone is one button and one tab stop. */}
      {!playing && (
        <button
          type="button"
          aria-label={`Play video ${index + 1}${by}`}
          onClick={() => onPlay(video.id)}
          className="absolute inset-0 z-10 cursor-pointer outline-none"
        />
      )}

      <PhoneFrame className="transition-transform duration-700 ease-cinematic motion-safe:group-hover:-translate-y-1.5">
        <div className="relative aspect-[9/16] bg-surface">
          {playing ? (
            <TikTokEmbed tiktok={tiktok} label={`TikTok video player${by}`} />
          ) : (
            <>
                    {thumb.status !== 'ready' && (
                <>
                  <span className="absolute inset-x-0 top-[60%] text-center">
                    <Label>Thumbnail unavailable</Label>
                  </span>
                  <img
                    src={cover}
                    alt=""
                    className="absolute inset-0 h-full w-full object-cover"
                    onError={(e) => (e.currentTarget.style.display = 'none')}
                  />
                </>
              )}     
             
                            {thumb.status === 'ready' && thumb.src && (
                <ImageFrame
                  key={thumb.src}
                  image={{ src: thumb.src, alt: '' }}
                  ratio="vertical"
                  hover="inherit"
                  referrerPolicy={thumb.source === 'tiktok' ? 'no-referrer' : undefined}
                  onError={thumb.onImageError}
                />
              )}
              
              <span aria-hidden="true" className="pointer-events-none absolute inset-0 grid place-items-center">
                <span className="grid size-14 place-items-center rounded-full border border-paper/70 bg-ink/30 text-paper transition-colors duration-500 ease-cinematic group-hover:border-paper group-hover:bg-paper group-hover:text-ink">
                  <Play className="ml-0.5 size-5 fill-current" />
                </span>
              </span>
            </>
          )}
        </div>
      </PhoneFrame>

      {/* The caption: the username, and Stop while playing. Nothing else. */}
      {(thumb.username || playing) && (
        <div className="mt-5 flex min-h-11 items-center justify-between gap-4">
          {thumb.username ? <p className="text-small text-soft">@{thumb.username}</p> : <span />}
          {playing && (
            <button
              ref={stopRef}
              type="button"
              aria-label={`Stop video ${index + 1}${by}`}
              onClick={() => onStop(true)}
              className="-mr-2 min-h-11 px-2 text-label uppercase text-soft transition-colors duration-500 ease-cinematic hover:text-paper"
            >
              Stop
            </button>
          )}
        </div>
      )}
    </motion.article>
  )
}
