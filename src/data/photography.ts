import type { Photo } from '@/types'
declare module '*.jpg';
/**
 * Every photograph on the site lives here. The Photography section renders whatever is in
 * this list, in this order, so adding a photograph is just adding an object. Nothing else to edit.
 *
 * HOW TO ADD A PHOTOGRAPH
 *   1. Export the photograph as a JPG (or WebP) and put it in public/images/photography/.
 *      Use simple file names: lowercase, no spaces, e.g. "market-light.jpg".
 *   2. Add an objecxt below. Required: `id` (unique), `image` (its path) and `orientation`.
 *      Strongly recommended: `title`, `category`, `alt`, and the real pixel `width` and `height`.
 *   3. Optional: `description` (shown in the full-screen viewer).
 *
 * FOR FAST LOADING, save two smaller copies beside the main file and list their widths:
 *      market-light.jpg        main file, about 1800 to 2400px on the long edge
 *      market-light-600.jpg    600px wide copy
 *      market-light-1200.jpg   1200px wide copy
 *   then add  width: <main file width>,  variants: [600, 1200].
 *   Phones and small tiles then download the small copies, and only the full-screen viewer
 *   loads the large one. Without variants the main file is used everywhere, which works but
 *   is slower. A photograph with no width and height is cropped to a standard proportion.
 *
 * `alt` should say what the photograph shows ("A fisherman mending a net at dawn"), not repeat
 * the title. It is read aloud by screen readers.
 *
 * Example entry:
 *   {
 *     id: 'market-light',
 *     image: '/images/photography/market-light.jpg',
 *     orientation: 'portrait',            // or 'landscape'
 *     title: 'Market Light',
 *     category: 'Documentary',
 *     alt: 'A trader arranging oranges in low morning sun',
 *     width: 1440,
 *     height: 1800,
 *     variants: [600, 1200],
 *     description: 'Optional. A line or two about the frame.',
 *   },
 *
 * Entries with no image, or a repeated id, are skipped, and a warning explaining why appears
 * in the browser console while developing.
 *
 */
export const photography: Photo[] = [
  {
    id: 'dune-light',
    image: '/images/photography/image1.jpg',
    orientation: 'landscape',
    alt: 'A farmer holding up a bunch of freshly pulled carrots with soil still on the roots',
    width: 2400,
    height: 1600,
    variants: [600, 1200],
  },
  {
    id: 'above-the-mist',
    image: '/images/photography/image2.jpg',
    orientation: 'landscape',
    alt: 'Yellow citrus fruit hanging from a branch, with a greenhouse tunnel behind',
    width: 2400,
    height: 1600,
    variants: [600, 1200],
  },
  {
    id: 'the-lighthouse',
    image: '/images/photography/image3.jpg',
    orientation: 'landscape',
    alt: 'A hand reaching up to a ripe lemon on the branch',
    width: 2400,
    height: 1600,
    variants: [600, 1200],
  },
  {
    id: 'city-bokeh',
    image: '/images/photography/image4.jpg',
    orientation: 'landscape',
    alt: 'Citrus branches heavy with green and yellow fruit',
    width: 2400,
    height: 1600,
    variants: [600, 1200],
  },
  {
    id: 'arches-at-noon',
    image: '/images/photography/image5.jpg',
    orientation: 'landscape',
    alt: 'A hand reaching toward green citrus fruit among the leaves',
    width: 2400,
    height: 1600,
    variants: [600, 1200],
  },
  {
    id: 'slow-horizon',
    image: '/images/photography/image6.jpg',
    orientation: 'landscape',
    alt: 'Green and yellow citrus fruit hanging among dense leaves',
    width: 2400,
    height: 1600,
    variants: [600, 1200],
  },
  {
    id: 'the-walker',
    image: '/images/photography/image7.jpg',
    orientation: 'landscape',
    alt: 'Young crops and yellow flowers in a field, with bare branches and an acacia tree behind',
    width: 2400,
    height: 1600,
    variants: [600, 1200],
  },
  {
    id: 'moon-over-clouds',
    image: '/images/photography/image23.jpg',
    orientation: 'landscape',
    alt: 'A group of young cattle standing close together and looking toward the camera',
    width: 2400,
    height: 1600,
    variants: [600, 1200],
  },
  {
    id: 'leaf-shadows',
    image: '/images/photography/image17.jpg',
    orientation: 'landscape',
    alt: 'Close-up of a brown cow in profile, with white goats out of focus behind',
    width: 2400,
    height: 1600,
    variants: [600, 1200],
  },
  {
    id: 'light-trails',
    image: '/images/photography/image19.jpg',
    orientation: 'landscape',
    alt: 'Close-up of a brown cow\'s head, with white goats beside it',
    width: 2400,
    height: 1600,
    variants: [600, 1200],
  },
  {
    id: 'still-water',
    image: '/images/photography/image20.jpg',
    orientation: 'landscape',
    alt: 'White goats gathered in front of a fence of dry branches, with a brown cow at the right',
    width: 2400,
    height: 1600,
    variants: [600, 1200],
  },
  {
    id: 'field-fog',
    image: '/images/photography/image16.jpg',
    orientation: 'landscape',
    alt: 'A brown cow in the foreground with white goats behind it, against a fence of dry branches',
    width: 2400,
    height: 1600,
    variants: [600, 1200],
  },
]
