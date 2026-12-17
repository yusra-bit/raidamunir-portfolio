import { site } from '@/data/site'
import { cn } from '@/lib/cn'

/**
 * RAIDA wordmark. Drawn as a monoline geometric logotype rather than typed in the body font:
 * both A's are open chevrons (no crossbar), the R and D are built from a stem and a true arc.
 * It inherits the surrounding text colour, and scales from its height, so size it with a
 * height class, e.g. className="h-5".
 */
export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn('inline-flex h-5 items-center', className)}>
      <svg
        viewBox="0 0 92 22"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="miter"
        strokeLinecap="butt"
        aria-hidden="true"
        className="h-full w-auto overflow-visible"
      >
        {/* R */}
        <path d="M1 21V1h7a5 5 0 0 1 0 10H1M7.5 11 13 21" />
        {/* A */}
        <path d="M22 21 29 1l7 20" />
        {/* I */}
        <path d="M45 1v20" />
        {/* D */}
        <path d="M54 21V1h4.5a10 10 0 0 1 0 20H54" />
        {/* A */}
        <path d="M77 21 84 1l7 20" />
      </svg>
      <span className="sr-only">{site.name}</span>
    </span>
  )
}
