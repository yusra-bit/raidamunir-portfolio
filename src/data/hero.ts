import type { ImageRatio } from '@/components/ui'
import type { ImageAsset } from '@/types'

export interface HeroPhoto {
  image: ImageAsset
  /** Crop shape of this slot. Keep it in step with the slot's size in HeroCollage. */
  ratio: ImageRatio
}

/**
 * All hero content in one place.
 *
 * To swap a placeholder photograph, change `src` (and `alt`) below, or overwrite the file
 * in public/images/hero/ under the same name. Photos are ordered by slot: 1 is the large
 * portrait, 2 the landscape, 3 the small square, 4 the tall vertical. A different shape is
 * fine; it is cropped to fit its slot.
 */
export const hero = {
  /** One word per line. The headline reads "Capturing moments. Creating stories." */
  headline: ['Capturing', 'Moments.', 'Creating', 'Stories.'],
  supporting: ['Videographer', 'Photographer', 'Visual Storyteller'],
  location: 'Based in Hargeisa',
  scrollHref: '#photography',

  photos: [
    {
      ratio: 'portrait',
      image: {
        src: '/images/hero/hero-01.jpg',
        alt: 'Placeholder photograph: a warm dusk over layered hills',
        width: 1000,
        height: 1250,
        sizes: '(min-width: 1024px) 17vw, (min-width: 768px) 24vw, 46vw',
      },
    },
    {
      ratio: 'landscape',
      image: {
        src: '/images/hero/hero-02.jpg',
        alt: 'Placeholder photograph: cool coastal ridges in soft light',
        width: 1500,
        height: 1000,
        sizes: '(min-width: 1024px) 21vw, (min-width: 768px) 34vw, 50vw',
      },
    },
    {
      ratio: 'square',
      image: {
        src: '/images/hero/hero-03.jpg',
        alt: 'Placeholder photograph: a pale moon over a dark horizon',
        width: 800,
        height: 800,
        sizes: '(min-width: 1024px) 10vw, (min-width: 768px) 14vw, 30vw',
      },
    },
    {
      ratio: 'vertical',
      image: {
        src: '/images/hero/hero-04.jpg',
        alt: 'Placeholder photograph: misty green hills in warm haze',
        width: 900,
        height: 1600,
        sizes: '(min-width: 1024px) 12vw, (min-width: 768px) 18vw, 36vw',
      },
    },
  ] satisfies HeroPhoto[],
}
