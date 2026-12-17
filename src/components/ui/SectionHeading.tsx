import { Grid } from '@/components/layout/Grid'
import { Reveal } from '@/components/motion'
import { cn } from '@/lib/cn'
import { Label } from './Label'

interface SectionHeadingProps {
  title: string
  /** Metadata shown in the left column on tablet/desktop and above the title on mobile. */
  label?: string
  description?: string
  level?: 'h1' | 'h2' | 'h3'
  /** Set so the parent <Section labelledBy> can point at this heading. */
  id?: string
  /** Uppercase headline, as in the reference. Off by default. */
  caps?: boolean
  className?: string
}

/**
 * Section title. With a label it uses the asymmetric split (label left, title right);
 * without one the title spans the full grid. Render it inside a <Container>.
 */
export function SectionHeading({
  title,
  label,
  description,
  level = 'h2',
  id,
  caps = false,
  className,
}: SectionHeadingProps) {
  return (
    <Grid className={cn('items-start gap-y-5', className)}>
      {label && (
        <Reveal variant="fade" className="col-span-4 md:col-span-2 lg:col-span-3 md:pt-[0.6em]">
          <Label>{label}</Label>
        </Reveal>
      )}
      <div className={cn('col-span-4', label ? 'md:col-span-6 lg:col-span-9' : 'md:col-span-8 lg:col-span-12')}>
        <Reveal as={level} id={id} className={cn('text-headline text-paper', caps && 'uppercase')}>
          {title}
        </Reveal>
        {description && (
          <Reveal as="p" delay={0.12} className="mt-6 max-w-[34rem] text-lead text-soft">
            {description}
          </Reveal>
        )}
      </div>
    </Grid>
  )
}
