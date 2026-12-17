import { ArrowUpRight } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

interface ArrowLinkProps {
  /** Where it goes. Pass null while the address is not set up yet: it is then drawn the same but is plain text, not a link. */
  href: string | null
  children: ReactNode
  /** Opens in a new tab, and says so to screen readers. For links leaving the site. */
  external?: boolean
  /** Spoken name, if the visible text alone is not enough. Should contain the visible text. */
  label?: string
  className?: string
  /** Size of the arrow, as a Tailwind size class. Defaults to a bit smaller than the text. */
  iconClassName?: string
}

/**
 * Text with a thin arrow. On hover or keyboard focus an underline draws in from the left and the
 * arrow nudges up and to the right. The underline follows the text across wrapped lines.
 */
export function ArrowLink({ href, children, external = false, label, className, iconClassName }: ArrowLinkProps) {
  const content = (
    <>
      <span
        className={cn(
          'box-decoration-clone bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_1px] bg-[position:0_100%] bg-no-repeat',
          'transition-[background-size] duration-700 ease-cinematic',
          'group-hover:bg-[length:100%_1px] group-focus-visible:bg-[length:100%_1px]',
        )}
      >
        {children}
      </span>
      <ArrowUpRight
        aria-hidden="true"
        strokeWidth={1.25}
        className={cn(
          'relative top-[0.05em] shrink-0 transition-transform duration-500 ease-cinematic',
          'motion-safe:group-hover:-translate-y-[0.1em] motion-safe:group-hover:translate-x-[0.1em]',
          iconClassName ?? 'size-[0.8em]',
        )}
      />
      {external && <span className="sr-only"> (opens in a new tab)</span>}
    </>
  )

  const shared = cn('group inline-flex items-baseline gap-[0.35em]', className)

  if (!href) return <span className={shared}>{content}</span>

  return (
    <a
      href={href}
      aria-label={label}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      className={shared}
    >
      {content}
    </a>
  )
}
