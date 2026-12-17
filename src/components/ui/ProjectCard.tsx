import { motion } from 'motion/react'
import { ArrowUpRight } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'
import type { ImageAsset } from '@/types'
import { ImageFrame, type ImageRatio } from './ImageFrame'
import { Label } from './Label'

interface ProjectCardProps {
  title: string
  image: ImageAsset
  category?: string
  /** Small label on the right of the metadata row: a year, an index, a count. */
  meta?: string
  /** Makes the whole card one link (a single tab stop). */
  href?: string
  /** Makes the whole card one button instead. Receives the button so focus can return to it. */
  onSelect?: (trigger: HTMLElement) => void
  /** Spoken name for the button, e.g. "Play Market Day, Documentary". Defaults to the title. */
  actionLabel?: string
  /** Reserve two lines for the title so the metadata rows line up across a row of cards. */
  alignMeta?: boolean
  /** Decorative layer on top of the image, e.g. a play mark. Must not be interactive. */
  overlay?: ReactNode
  ratio?: ImageRatio
  priority?: boolean
  className?: string
}

/** Image, title and metadata. Hovering anywhere on the card zooms the image. */
export function ProjectCard({
  title,
  image,
  category,
  meta,
  href,
  onSelect,
  actionLabel,
  overlay,
  alignMeta = false,
  ratio = 'portrait',
  priority,
  className,
}: ProjectCardProps) {
  // Both the link and the button are stretched over the whole card by their ::after layer.
  const stretched = 'text-left outline-none after:absolute after:inset-0'

  return (
    <motion.article
      initial="rest"
      whileHover="hover"
      className={cn(
        'group relative',
        'has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-8 has-[a:focus-visible]:outline-paper',
        'has-[button:focus-visible]:outline-2 has-[button:focus-visible]:outline-offset-8 has-[button:focus-visible]:outline-paper',
        className,
      )}
    >
      <div className="relative">
        <ImageFrame image={image} ratio={ratio} priority={priority} hover="inherit" />
        {overlay}
      </div>
      <div className="mt-4 flex items-start justify-between gap-4">
        <h3 className={cn('text-title text-paper', alignMeta && 'line-clamp-2 min-h-[2.3em]')}>
          {href ? (
            <a href={href} className={stretched}>
              {title}
            </a>
          ) : onSelect ? (
            <button
              type="button"
              aria-haspopup="dialog"
              aria-label={actionLabel}
              onClick={(event) => onSelect(event.currentTarget)}
              className={stretched}
            >
              {title}
            </button>
          ) : (
            title
          )}
        </h3>
        {href && (
          <ArrowUpRight
            aria-hidden="true"
            className="mt-1 size-5 shrink-0 text-soft transition-colors duration-500 ease-cinematic group-hover:text-paper"
          />
        )}
      </div>
      {(category || meta) && (
        <div className="mt-2 flex items-baseline justify-between gap-4">
          {category && <Label>{category}</Label>}
          {meta && <Label>{meta}</Label>}
        </div>
      )}
    </motion.article>
  )
}
