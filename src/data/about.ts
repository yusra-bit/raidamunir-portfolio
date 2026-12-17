import type { ImageAsset } from '@/types'

/**
 * All About-section content lives here. Edit the text and the section updates.
 *
 * THE TEXT BELOW IS PLACEHOLDER. Replace it with your own words. Nothing here is a claim about
 * experience, clients or awards, and nothing should be added unless it is true.
 *
 * To change the portrait, replace public/images/about/raida-portrait.jpg (keep the name), or
 * point `src` at a new file. A tall photograph of at least 1200px wide looks best. If you add
 * a smaller copy named raida-portrait-400.jpg, phones download that one instead.
 */
export const about = {
  /** Small label above the headline. */
  label: 'A little about me',
  title: 'Behind the lens.',
  intro: 'Every frame has a story. Every moment has a feeling.',

  portrait: {
    image: {
      src: '/images/about/raida-portrait.jpg',
      srcSet: '/images/about/raida-portrait-400.jpg 400w, /images/about/raida-portrait.jpg 608w',
      sizes: '(min-width: 1024px) 40vw, (min-width: 768px) 44vw, 92vw',
      width: 608,
      height: 1080,
      alt: 'A smiling woman in a patterned head scarf stands on a beach at sunset, with dramatic clouds over the sea behind her',
    } satisfies ImageAsset,
    /** Small caption beneath the photograph. Leave either out to hide it. */
    caption: { left: 'RAIDA', right: 'Hargeisa' },
  },

  heading: 'The person behind the camera',

  /** One string per paragraph. */
  biography: [

   'I am a photographer and videographer based in Hargeisa, passionate about capturing people, places, and stories through visual storytelling. I create photographs and videos that preserve meaningful moments and communicate stories with creativity and purpose.',

  'My experience spans commercial and creative projects, working with Vision Creative Agency and Khibra Agribusiness as a photographer, videographer, and video editor.',
  'I enjoy exploring different perspectives, experimenting with visual styles, and turning everyday moments into compelling visual experiences.',
  ],

  /** Short labelled facts. `value` is one line of text, or a list of lines. Add, remove or reorder freely. */
  details: [
    
    {
      term: 'Experience',
      value: [
        'Vision Creative Agency — Photographer, Videographer & Video Editor',
        'Khibra Agribusiness — Photographer, Videographer & Video Editor',
      ],
    },
    { term: 'Based in', value: 'Hargeisa' },
  ] satisfies { term: string; value: string | string[] }[],

  specialtiesHeading: 'Creative specialties',
  specialties: ['Photography', 'Videography', 'Visual Storytelling', 'Commercial Projects'],

  /** Shown very large. Written in normal sentence case; the page capitalises it. */
  statement: 'I believe the best stories are felt, not just seen.',
}
