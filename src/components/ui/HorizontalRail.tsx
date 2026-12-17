import { ArrowLeft, ArrowRight } from 'lucide-react'
import { useId, useRef, type KeyboardEvent, type ReactNode } from 'react'
import { Container } from '@/components/layout/Container'
import { useDragScroll } from '@/hooks/useDragScroll'
import { useRailControls } from '@/hooks/useRailControls'
import { useWheelScroll } from '@/hooks/useWheelScroll'
import { cn } from '@/lib/cn'

interface HorizontalRailProps {
  /** Names the scrolling region for screen readers, e.g. "Videography". */
  label: string
  /** The items. Each child should be an <li>; give them a width and `shrink-0 snap-start`. */
  children: ReactNode
  /** Mouse-wheel scrolling over the rail. On by default. */
  wheel?: boolean
  className?: string
}

/**
 * A full-bleed, horizontally scrolling row with no visible scrollbar.
 * Ways to move: touch swipe, trackpad, mouse wheel, click and drag, Tab / arrow keys,
 * and the previous / next buttons (tablet and up). A hairline shows scroll progress.
 */
export function HorizontalRail({ label, children, wheel = true, className }: HorizontalRailProps) {
  const scrollerRef = useRef<HTMLDivElement>(null)
  const thumbRef = useRef<HTMLSpanElement>(null)
  const scrollerId = useId()
  const { canPrev, canNext, scrollable, page } = useRailControls(scrollerRef, thumbRef)
  useWheelScroll(scrollerRef, wheel)
  useDragScroll(scrollerRef)

  // Left and right arrows move focus between neighbouring cards. Tab still works as usual.
  const onKeyDown = (event: KeyboardEvent<HTMLUListElement>) => {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return
    const item = (event.target as HTMLElement).closest('li')
    const sibling = event.key === 'ArrowRight' ? item?.nextElementSibling : item?.previousElementSibling
    const target = sibling?.querySelector<HTMLElement>('button, a')
    if (!target) return
    event.preventDefault()
    target.focus()
  }

  return (
    <section aria-label={label} className={className}>
      {/* Reserved even when everything fits, so the layout never jumps once measured. */}
      <Container className={cn('mb-6 flex items-center gap-8 md:mb-8', !scrollable && 'invisible')}>
        <div aria-hidden="true" className="relative h-px flex-1 bg-line">
          <span ref={thumbRef} className="absolute inset-y-0 left-0 block h-px w-0 bg-paper will-change-transform" />
        </div>
        <div className="hidden gap-3 md:flex">
          <RailButton label={`Previous ${label.toLowerCase()}`} controls={scrollerId} disabled={!canPrev} onClick={() => page(-1)}>
            <ArrowLeft aria-hidden="true" className="size-5" />
          </RailButton>
          <RailButton label={`Next ${label.toLowerCase()}`} controls={scrollerId} disabled={!canNext} onClick={() => page(1)}>
            <ArrowRight aria-hidden="true" className="size-5" />
          </RailButton>
        </div>
      </Container>

      <div
        ref={scrollerRef}
        id={scrollerId}
        className="no-scrollbar rail-inset cursor-grab select-none snap-x snap-proximity overflow-x-auto overscroll-x-contain py-3 motion-safe:scroll-smooth [&_img]:pointer-events-none"
      >
        <ul className="flex w-max gap-4 md:gap-6" onKeyDown={onKeyDown}>
          {children}
        </ul>
      </div>
    </section>
  )
}

interface RailButtonProps {
  label: string
  controls: string
  disabled: boolean
  onClick: () => void
  children: ReactNode
}

/**
 * Uses aria-disabled rather than `disabled` so keyboard focus is not lost when the
 * button reaches the end of the rail and switches off.
 */
function RailButton({ label, controls, disabled, onClick, children }: RailButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-controls={controls}
      aria-disabled={disabled}
      onClick={() => !disabled && onClick()}
      className={cn(
        'grid size-12 place-items-center border text-paper transition-[border-color,opacity] duration-500 ease-cinematic',
        'hover:border-paper aria-disabled:pointer-events-none aria-disabled:opacity-30',
      )}
    >
      {children}
    </button>
  )
}
