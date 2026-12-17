import { Reveal } from '@/components/motion'
import { ImageFrame } from '@/components/ui'
import { about } from '@/data/about'

/**
 * The portrait. A curtain reveal on scroll, a gentle zoom on hover, and a small wall-label
 * caption. Cropped to 4:5 from the bottom, so the horizon and the subject are kept and a little
 * of the empty sky is trimmed.
 */
export function AboutPortrait() {
  const { image, caption } = about.portrait
  return (
    <Reveal variant="mask">
      <ImageFrame
        image={image}
        ratio="portrait"
        position="object-bottom"
        caption={
          (caption.left || caption.right) && (
            <span className="flex items-baseline justify-between gap-4">
              <span>{caption.left}</span>
              <span>{caption.right}</span>
            </span>
          )
        }
      />
    </Reveal>
  )
}
