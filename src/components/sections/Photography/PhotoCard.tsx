import { motion } from 'motion/react'
import { ImageFrame, Label } from '@/components/ui'
import type { GalleryPhoto } from '@/lib/photography'

interface PhotoCardProps {
  item: GalleryPhoto
  onSelect: () => void
}

/** Stretched over the whole card, so the photograph and caption are one button and one tab stop. */
const stretched = 'text-left outline-none after:absolute after:inset-0'

/**
 * One photograph with an exhibition-style wall label (title left, category right).
 * Lazy-loaded; the image zooms gently when the card is hovered or focused.
 */
export function PhotoCard({ item, onSelect }: PhotoCardProps) {
  const { photo, tile, alt } = item
  const actionLabel = `View ${photo.title ?? alt}${photo.category ? `, ${photo.category}` : ''}`

  return (
    <motion.article
      initial="rest"
      whileHover="hover"
      className={
        'group relative cursor-zoom-in ' +
        'has-[button:focus-visible]:outline-2 has-[button:focus-visible]:outline-offset-8 has-[button:focus-visible]:outline-paper'
      }
    >
      <ImageFrame image={tile} ratio="natural" hover="inherit" />

      {(photo.title || photo.category) && (
        <div className="mt-3 flex items-baseline justify-between gap-4">
          {photo.title && (
            <h3 className="text-small text-paper">
              <button
                type="button"
                aria-haspopup="dialog"
                aria-label={actionLabel}
                onClick={onSelect}
                className={stretched}
              >
                {photo.title}
              </button>
            </h3>
          )}
          {photo.category && <Label className="text-right">{photo.category}</Label>}
        </div>
      )}

      {/* Without a title there is no text to hold the button, so it is a bare overlay. */}
      {!photo.title && (
        <button
          type="button"
          aria-haspopup="dialog"
          aria-label={actionLabel}
          onClick={onSelect}
          className="absolute inset-0 outline-none"
        />
      )}
    </motion.article>
  )
}
