import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Container, Section } from '@/components/layout'
import { Reveal } from '@/components/motion'
import { HorizontalRail, Label, SectionHeading } from '@/components/ui'
import { videos } from '@/data/videos'
import { getPlayableVideos } from '@/lib/videos'
import { VideoCard } from './VideoCard'

/** Phone widths: on mobile the next phone peeks in; tablet and desktop scale with the screen. */
const cardWidth = 'w-[min(66vw,17rem)] md:w-[clamp(15rem,28vw,18rem)] lg:w-[clamp(15rem,20vw,19rem)]'

/**
 * Videography. Renders every entry in src/data/videos.ts as a phone; the number of phones is
 * never hardcoded. Pressing play puts TikTok's official player on that phone's screen, and only
 * one phone plays at a time.
 */
export function Videography() {
  const items = useMemo(() => getPlayableVideos(videos), [])
  const [playingId, setPlayingId] = useState<string | null>(null)

  // The latest value, readable from callbacks that must stay stable.
  const playingRef = useRef(playingId)
  useEffect(() => {
    playingRef.current = playingId
  })

  const play = useCallback((id: string) => setPlayingId(id), [])

  const stop = useCallback((returnFocus: boolean) => {
    const id = playingRef.current
    setPlayingId(null)
    // The play button is back on screen; give it focus so keyboard users keep their place.
    if (returnFocus && id) {
      requestAnimationFrame(() =>
        document.querySelector<HTMLElement>(`[data-video-id="${CSS.escape(id)}"] button`)?.focus(),
      )
    }
  }, [])

  // Escape stops the video that is playing.
  useEffect(() => {
    if (!playingId) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') stop(true)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [playingId, stop])

  return (
    <Section id="videography" labelledBy="videography-title" rule>
      <Container>
        <SectionHeading
          id="videography-title"
          title="Selected Videography"
          description="A collection of moments, stories and moving images."
          label={items.length > 0 ? `${String(items.length).padStart(2, '0')} ${items.length === 1 ? 'Film' : 'Films'}` : undefined}
          caps
        />
      </Container>

      <div className="mt-block">
        {items.length > 0 ? (
          <HorizontalRail label="Videography">
            {items.map((item, index) => (
              <Reveal
                key={item.video.id}
                as="li"
                delay={Math.min(index, 3) * 0.08}
                className={`${cardWidth} shrink-0 snap-start`}
              >
                <VideoCard
                  item={item}
                  index={index}
                  playing={playingId === item.video.id}
                  onPlay={play}
                  onStop={stop}
                />
              </Reveal>
            ))}
          </HorizontalRail>
        ) : (
          <Container>
            <Reveal variant="fade" className="grid min-h-64 place-items-center gap-3 border px-6 py-16 text-center">
              <div className="grid gap-3">
                <Label tone="paper">New films coming soon</Label>
                {import.meta.env.DEV && (
                  <p className="text-small text-soft">
                    Development note: add your TikTok links to src/data/videos.ts and they appear here.
                  </p>
                )}
              </div>
            </Reveal>
          </Container>
        )}
      </div>
    </Section>
  )
}
