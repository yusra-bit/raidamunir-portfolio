import { motion, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { imageHover } from '@/lib/motion'
import { cn } from '@/lib/cn'
import type { ImageAsset } from '@/types'

const ratios = {
  portrait: 'aspect-[4/5]',
  landscape: 'aspect-[3/2]',
  square: 'aspect-square',
  video: 'aspect-video',
  cinema: 'aspect-[2.39/1]',
  vertical: 'aspect-[9/16]',
} as const

export type ImageRatio = keyof typeof ratios | 'natural'

interface ImageFrameProps {
  image: ImageAsset
  /** Crop shape. "natural" uses the image's own width and height. */
  ratio?: ImageRatio
  /** Above-the-fold images load immediately and at high priority; everything else is lazy. */
  priority?: boolean
  /**
   * self: zooms when the frame itself is hovered.
   * inherit: zooms when a parent motion element (e.g. ProjectCard) sets whileHover="hover".
   */
  hover?: 'self' | 'inherit' | 'none'
  /** On mobile, run edge to edge past the page gutters. */
  bleed?: boolean
  caption?: ReactNode
  className?: string
  /** Tailwind object-position, e.g. "object-top", to control cropping. */
  position?: string
  /** Called if the image fails to load, e.g. a link that has expired. */
  onError?: () => void
  /** Set to "no-referrer" for images hosted by another site, so no page address is sent to it. */
  referrerPolicy?: 'no-referrer'
}

/**
 * Every photograph on the site goes through this component, so loading, cropping,
 * placeholders and hover behave the same everywhere.
 */
export function ImageFrame({
  image,
  ratio = 'landscape',
  priority = false,
  hover = 'self',
  bleed = false,
  caption,
  className,
  position = 'object-center',
  onError,
  referrerPolicy,
}: ImageFrameProps) {
  const [loaded, setLoaded] = useState(false)
  // Motion applies transforms instantly (not never) under reduced motion, which would make
  // the zoom jump on hover. Drop the zoom entirely for those visitors.
  const reduced = useReducedMotion()
  const imgRef = useRef<HTMLImageElement>(null)

  // A cached image can finish before React attaches onLoad.
  useEffect(() => {
    if (imgRef.current?.complete) setLoaded(true)
  }, [])

  const natural = ratio === 'natural' && image.width && image.height
  const aspectClass = ratio === 'natural' ? (natural ? undefined : ratios.landscape) : ratios[ratio]

  return (
    <figure className={cn('m-0', bleed && '-mx-gutter md:mx-0', className)}>
      <motion.div
        className={cn('relative overflow-hidden bg-surface', aspectClass)}
        style={natural ? { aspectRatio: `${image.width} / ${image.height}` } : undefined}
        {...(hover === 'self' ? { initial: 'rest', whileHover: 'hover' } : {})}
      >
        <motion.img
          ref={imgRef}
          src={image.src}
          srcSet={image.srcSet}
          sizes={image.sizes}
          alt={image.alt}
          width={image.width}
          height={image.height}
          loading={priority ? 'eager' : 'lazy'}
          fetchPriority={priority ? 'high' : 'auto'}
          decoding="async"
          onLoad={() => setLoaded(true)}
          onError={onError}
          referrerPolicy={referrerPolicy}
          variants={reduced ? undefined : imageHover}
          className={cn(
            'absolute inset-0 size-full object-cover transition-opacity duration-1000 ease-cinematic',
            position,
            loaded ? 'opacity-100' : 'opacity-0',
          )}
        />
      </motion.div>
      {caption && <figcaption className="mt-3 text-label uppercase text-soft">{caption}</figcaption>}
    </figure>
  )
}
