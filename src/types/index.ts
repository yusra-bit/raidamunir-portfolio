import type { LucideIcon } from 'lucide-react'

export interface NavLink {
  label: string
  /** In-page anchor, e.g. "#photography". Also used to track the active section. */
  href: `#${string}`
}

export interface SocialLink {
  label: string
  href: string
}

/** An image with everything needed to load it responsively. */
export interface ImageAsset {
  src: string
  /** Describe the image. Use an empty string only for purely decorative images. */
  alt: string
  /** Intrinsic size. Lets the browser reserve space and avoid layout shift. */
  width?: number
  height?: number
  srcSet?: string
  sizes?: string
}

export type IconComponent = LucideIcon

/** One entry in src/data/videos.ts. Every video is published on TikTok. */
export interface Video {
  /** Unique, stable key. Any short string without spaces, e.g. "market-day". */
  id: string
  /**
   * Where the video lives on TikTok. Any of: the full video link
   * (https://www.tiktok.com/@username/video/<id>), the src of TikTok's embed code
   * (https://www.tiktok.com/player/v1/<id>), or just the numeric id.
   */
  tiktokUrl: string
  /** Not shown on the site. Free to use as a private note. */
  title?: string
  /** Not shown on the site. */
  category?: string
  /** Not shown on the site. */
  description?: string
  /**
   * Optional local image (a path under /public). Used ONLY if TikTok does not provide a thumbnail
   * for this video. TikTok's own thumbnail is always tried first.
   */
  thumbnail?: string
}

export type PhotoOrientation = 'portrait' | 'landscape'

/** One entry in src/data/photography.ts. */
export interface Photo {
  /** Unique, stable key, e.g. "dune-light". */
  id: string
  /** Path to the main (largest) image, e.g. "/images/photography/dune-light.jpg". */
  image: string
  orientation: PhotoOrientation
  title?: string
  category?: string
  /** Shown beneath the photograph in the full-screen viewer. */
  description?: string
  /** What the photograph shows, for screen readers. Falls back to the title and category. */
  alt?: string
  /** Pixel size of the main image. Recommended: gives the exact proportions with no cropping. */
  width?: number
  height?: number
  /** Widths of smaller copies saved beside the main file as name-600.jpg, name-1200.jpg. */
  variants?: number[]
}
