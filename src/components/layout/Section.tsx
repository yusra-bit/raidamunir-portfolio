import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'
import { Container } from './Container'
import { Divider } from '@/components/ui/Divider'

interface SectionProps {
  children: ReactNode
  id?: string
  /** id of the heading inside, so screen readers announce the section by name. */
  labelledBy?: string
  /** Draw a hairline along the top edge that animates in on scroll. */
  rule?: boolean
  className?: string
}

/**
 * Page section with consistent vertical rhythm.
 * Children bring their own <Container>, so images can still run edge to edge.
 */
export function Section({ children, id, labelledBy, rule = false, className }: SectionProps) {
  return (
    <section id={id} aria-labelledby={labelledBy} className={cn('relative py-section', className)}>
      {rule && (
        <Container className="absolute inset-x-0 top-0">
          <Divider />
        </Container>
      )}
      {children}
    </section>
  )
}
