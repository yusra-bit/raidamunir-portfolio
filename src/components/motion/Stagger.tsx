import type { ReactNode } from 'react'
import { stagger, variants, viewport, type RevealVariant } from '@/lib/motion'
import { motionTags, type MotionTag } from './tags'

interface StaggerProps {
  children: ReactNode
  /** Seconds between each child. */
  gap?: number
  /** Seconds before the first child. */
  delay?: number
  as?: MotionTag
  className?: string
}

/** Container that reveals its <StaggerItem> children one after another on scroll. */
export function Stagger({ children, gap, delay, as = 'div', className }: StaggerProps) {
  const Tag = motionTags[as]
  return (
    <Tag
      className={className}
      variants={stagger(gap, delay)}
      initial="hidden"
      whileInView="visible"
      viewport={viewport}
    >
      {children}
    </Tag>
  )
}

interface StaggerItemProps {
  children: ReactNode
  variant?: Exclude<RevealVariant, 'mask'>
  as?: MotionTag
  className?: string
}

/** Child of <Stagger>. Takes its timing from the parent. */
export function StaggerItem({ children, variant = 'rise', as = 'div', className }: StaggerItemProps) {
  const Tag = motionTags[as]
  return (
    <Tag className={className} variants={variants[variant]}>
      {children}
    </Tag>
  )
}
