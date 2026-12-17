import { useMemo, useState } from 'react'
import { Container, Section } from '@/components/layout'
import { Reveal } from '@/components/motion'
import { Label, SectionHeading } from '@/components/ui'
import { photography } from '@/data/photography'
import { getGalleryPhotos } from '@/lib/photography'
import { Lightbox } from './Lightbox'
import { PhotoGallery } from './PhotoGallery'

/**
 * Photography. Renders every entry in src/data/photography.ts; the number of photographs is
 * never hardcoded. A photograph opens a full-screen viewer, created only while it is open.
 */
export function Photography() {
  const photos = useMemo(() => getGalleryPhotos(photography), [])
  const [active, setActive] = useState<number | null>(null)

  // The viewer has already closed itself. Hand focus to the card of the photograph last viewed,
  // which may not be the one that opened it.
  const closed = (lastId: string) => {
    setActive(null)
    document.querySelector<HTMLElement>(`[data-photo-id="${CSS.escape(lastId)}"] button`)?.focus()
  }

  return (
    <Section id="photography" labelledBy="photography-title" rule>
      <Container>
        <SectionHeading
          id="photography-title"
          title="Selected Photography"
          description="Still frames, emotions and stories captured through the lens."
          label={
            photos.length > 0
              ? `${String(photos.length).padStart(2, '0')} ${photos.length === 1 ? 'Frame' : 'Frames'}`
              : undefined
          }
          caps
        />

        <div className="mt-block">
          {photos.length > 0 ? (
            <PhotoGallery photos={photos} onOpen={setActive} />
          ) : (
            <Reveal variant="fade" className="grid min-h-64 place-items-center gap-3 border px-6 py-16 text-center">
              <div className="grid gap-3">
                <Label tone="paper">New photographs coming soon</Label>
                {import.meta.env.DEV && (
                  <p className="text-small text-soft">
                    Development note: add photographs to src/data/photography.ts and they appear here.
                  </p>
                )}
              </div>
            </Reveal>
          )}
        </div>
      </Container>

      {active !== null && <Lightbox photos={photos} startIndex={active} onClosed={closed} />}
    </Section>
  )
}
