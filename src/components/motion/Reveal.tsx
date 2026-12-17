import { useReducedMotion } from 'motion/react'
import type { ReactNode } from 'react'
import { fade, variants, viewport, type RevealVariant } from '@/lib/motion'
import { motionTags, type MotionTag } from './tags'

interface RevealProps {
  children: ReactNode
  /** fade: opacity only. rise: fade plus upward travel. mask: curtain reveal for images. */
  variant?: RevealVariant
  /** Seconds to wait before playing. */
  delay?: number
  as?: MotionTag
  id?: string
  className?: string
}

/** Plays once when the element scrolls into view. */
export function Reveal({ children, variant = 'rise', delay = 0, as = 'div', id, className }: RevealProps) {
  const reduced = useReducedMotion()
  const Tag = motionTags[as]
  // The curtain reveal animates clip-path, which MotionConfig does not soften,
  // so fall back to a plain fade when the visitor prefers reduced motion.
  const chosen = reduced && variant === 'mask' ? fade : variants[variant]

  return (
    <Tag
      id={id}
      className={className}
      variants={chosen}
      initial="hidden"
      whileInView="visible"
      viewport={viewport}
      transition={delay ? { delay } : undefined}
    >
      {children}
    </Tag>
  )
}
