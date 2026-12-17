import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

interface LabelProps {
  children: ReactNode
  /** soft (#999) for most metadata, paper (#fff) when it needs emphasis. */
  tone?: 'soft' | 'paper'
  as?: 'span' | 'p' | 'div'
  className?: string
}

/**
 * Small uppercase metadata: categories, years, captions, locations.
 * Muted (#666) is deliberately not offered here. It is too low in contrast for text this small.
 */
export function Label({ children, tone = 'soft', as: Tag = 'span', className }: LabelProps) {
  return (
    <Tag className={cn('text-label uppercase', tone === 'soft' ? 'text-soft' : 'text-paper', className)}>
      {children}
    </Tag>
  )
}
