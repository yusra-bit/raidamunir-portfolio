import { hero } from '@/data/hero'
import { HeroPhoto } from './HeroPhoto'

/**
 * Where each photograph sits. One entry per slot in data/hero.ts.
 *
 * Mobile (no prefix): the collage is its own vertical composition, a staggered cluster in a
 *   box below the text. Positions are % of that box.
 * Tablet (md) and desktop (lg): the box becomes a layer behind the headline and the photos
 *   scatter around it. Positions are % of the hero stage.
 * On desktop, widths are min(% of width, % of height) so short laptop screens get smaller
 *   photos instead of crowding the headline.
 * Every md/lg rule first resets the mobile edge it replaces (e.g. md:top-auto).
 */
const slots = [
  {
    // large portrait: top right
    placement:
      'left-0 top-0 w-[46%] md:left-auto md:right-[5%] md:top-[4%] md:w-[25%] lg:right-[4%] lg:top-[4%] lg:w-[min(17%,28dvh)]',
    rotate: -3,
    delay: 0.7,
    drift: { distance: 10, seconds: 7 },
  },
  {
    // landscape: bottom left
    placement:
      'right-0 top-[12%] w-[50%] md:right-auto md:top-auto md:bottom-[4%] md:left-[3%] md:w-[34%] lg:bottom-[4%] lg:left-[4%] lg:w-[min(21%,32dvh)]',
    rotate: 2,
    delay: 0.85,
  },
  {
    // small square: top, left of centre
    placement:
      'left-[5%] top-[60%] w-[34%] md:left-[8%] md:top-[6%] md:w-[13%] lg:left-[40%] lg:top-[1%] lg:w-[min(8%,13dvh)]',
    rotate: 4,
    delay: 1.0,
    drift: { distance: 8, seconds: 6 },
  },
  {
    // tall vertical: bottom right
    placement:
      'right-[4%] top-[50%] w-[36%] md:top-auto md:right-[4%] md:bottom-[5%] md:w-[18%] lg:right-[4%] lg:bottom-[5%] lg:w-[min(11%,17dvh)]',
    rotate: -2,
    delay: 1.15,
    drift: { distance: 12, seconds: 9 },
  },
] as const

export function HeroCollage() {
  return (
    <div className="pointer-events-none mt-10 px-gutter md:absolute md:inset-0 md:-z-10 md:mt-0 md:px-0">
      <div className="relative mx-auto aspect-[10/13] w-full max-w-page md:aspect-auto md:h-full">
        {hero.photos.map((photo, index) => (
          <HeroPhoto key={photo.image.src} photo={photo} {...slots[index]} />
        ))}
      </div>
    </div>
  )
}
