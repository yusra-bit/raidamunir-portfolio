import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

interface GridProps {
  children: ReactNode
  as?: 'div' | 'ul' | 'ol'
  className?: string
}

/**
 * The editorial grid: 4 columns on mobile, 8 on tablet, 12 on desktop.
 * Place children with column utilities, e.g. "col-span-4 md:col-span-5 lg:col-start-2 lg:col-span-6".
 * Asymmetry comes from offsetting and uneven spans, not from extra wrappers.
 */
export function Grid({ children, as: Tag = 'div', className }: GridProps) {
  return (
    <Tag className={cn('grid grid-cols-4 gap-x-gutter md:grid-cols-8 lg:grid-cols-12', className)}>
      {children}
    </Tag>
  )
}
