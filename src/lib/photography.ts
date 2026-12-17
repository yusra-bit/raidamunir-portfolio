import type { ImageAsset, Photo, PhotoOrientation } from '@/types'
import { hash } from './hash'

/** A data-file entry that passed validation, with everything the gallery and viewer need. */
export interface GalleryPhoto {
  photo: Photo
  orientation: PhotoOrientation
  /** Width divided by height. Drives the masonry layout. */
  aspect: number
  alt: string
  /** Responsive candidates for the full-screen viewer, when the entry lists variants. */
  srcSet?: string
  /** The image as the gallery tile shows it. */
  tile: ImageAsset
}

const warn = (message: string) => {
  if (import.meta.env.DEV) console.warn(`[photography.ts] ${message}`)
}

/** Used only when an entry gives no width and height. Varied so the rhythm is not uniform. */
const PORTRAIT_ASPECTS = [4 / 5, 2 / 3, 3 / 4]
const LANDSCAPE_ASPECTS = [3 / 2, 16 / 10, 4 / 3]

/** "/a/b/photo.jpg" + 600 -> "/a/b/photo-600.jpg". Returns null if there is no extension. */
function variantUrl(src: string, width: number): string | null {
  const dot = src.lastIndexOf('.')
  if (dot <= src.lastIndexOf('/')) return null
  return `${src.slice(0, dot)}-${width}${src.slice(dot)}`
}

function buildSrcSet(photo: Photo): string | undefined {
  const parts: string[] = []
  for (const width of [...(photo.variants ?? [])].sort((a, b) => a - b)) {
    const url = variantUrl(photo.image, width)
    if (url && width > 0) parts.push(`${url} ${width}w`)
  }
  if (parts.length === 0) return undefined
  if (photo.width) parts.push(`${photo.image} ${photo.width}w`)
  else warn(`"${photo.id}" lists variants but no width, so the main file is left out of the size list.`)
  return parts.join(', ')
}

/** Which grid tile sizes the browser should assume when choosing a variant. Roughly the column width. */
const TILE_SIZES = '(min-width: 1024px) 34vw, (min-width: 768px) 48vw, 92vw'

/**
 * Turns the raw data file into what the gallery renders. Entries with no image or a repeated
 * id are skipped (with a development warning) so one typo never breaks the whole section.
 */
export function getGalleryPhotos(list: readonly Photo[]): GalleryPhoto[] {
  const seen = new Set<string>()
  const result: GalleryPhoto[] = []

  for (const photo of list) {
    if (!photo.image) {
      warn(`Skipped "${photo.id}": it has no image path.`)
      continue
    }
    if (seen.has(photo.id)) {
      warn(`Skipped "${photo.title ?? photo.image}": the id "${photo.id}" is used more than once.`)
      continue
    }
    seen.add(photo.id)

    const hasSize = Boolean(photo.width && photo.height)
    let orientation = photo.orientation
    if (orientation !== 'portrait' && orientation !== 'landscape') {
      orientation = hasSize && photo.height! > photo.width! ? 'portrait' : 'landscape'
      warn(`"${photo.id}" has no valid orientation ('portrait' or 'landscape'); using "${orientation}".`)
    }

    const fallbacks = orientation === 'portrait' ? PORTRAIT_ASPECTS : LANDSCAPE_ASPECTS
    const aspect = hasSize ? photo.width! / photo.height! : fallbacks[hash(photo.id) % fallbacks.length]
    const alt =
      photo.alt || [photo.title, photo.category].filter(Boolean).join(', ') || 'Photograph'
    const srcSet = buildSrcSet(photo)

    result.push({
      photo,
      orientation,
      aspect,
      alt,
      srcSet,
      tile: {
        src: photo.image,
        alt,
        srcSet,
        sizes: TILE_SIZES,
        width: hasSize ? photo.width : 1000,
        height: hasSize ? photo.height : Math.round(1000 / aspect),
      },
    })
  }
  return result
}
