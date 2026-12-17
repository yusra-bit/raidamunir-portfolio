import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

interface ContainerProps {
  children: ReactNode
  as?: 'div' | 'header' | 'footer' | 'main' | 'nav'
  className?: string
}

/** The one content width for the whole site: centred, capped at max-w-page, with responsive gutters. */
export function Container({ children, as: Tag = 'div', className }: ContainerProps) {
  return <Tag className={cn('mx-auto w-full max-w-page px-gutter', className)}>{children}</Tag>
}
