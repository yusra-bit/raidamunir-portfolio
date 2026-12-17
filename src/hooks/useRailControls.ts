import { useCallback, useEffect, useState, type RefObject } from 'react'
import { useReducedMotion } from 'motion/react'

/**
 * State and actions for a horizontally scrolling element:
 * which directions can still scroll, a one-card-at-a-time page action, and a progress thumb
 * that is moved directly in the DOM, so scrolling never re-renders React.
 */
export function useRailControls(
  scrollerRef: RefObject<HTMLElement | null>,
  thumbRef: RefObject<HTMLElement | null>,
) {
  const reduced = useReducedMotion()
  const [state, setState] = useState({ canPrev: false, canNext: false, scrollable: false })

  const update = useCallback(() => {
    const el = scrollerRef.current
    if (!el) return
    const max = el.scrollWidth - el.clientWidth
    const next = { canPrev: el.scrollLeft > 4, canNext: el.scrollLeft < max - 4, scrollable: max > 4 }
    setState((prev) =>
      prev.canPrev === next.canPrev && prev.canNext === next.canNext && prev.scrollable === next.scrollable
        ? prev
        : next,
    )

    const thumb = thumbRef.current
    if (thumb && el.scrollWidth > 0) {
      const ratio = el.clientWidth / el.scrollWidth
      const progress = max > 0 ? el.scrollLeft / max : 0
      thumb.style.width = `${ratio * 100}%`
      // translateX % is relative to the thumb itself, so travel = (1 / ratio - 1) thumb-widths
      thumb.style.transform = `translateX(${progress * (1 / ratio - 1) * 100}%)`
    }
  }, [scrollerRef, thumbRef])

  useEffect(() => {
    const el = scrollerRef.current
    if (!el) return
    update()
    el.addEventListener('scroll', update, { passive: true })
    // Re-measure when the viewport or the number of cards changes.
    const observer = new ResizeObserver(update)
    observer.observe(el)
    if (el.firstElementChild) observer.observe(el.firstElementChild)
    return () => {
      el.removeEventListener('scroll', update)
      observer.disconnect()
    }
  }, [scrollerRef, update])

  /** Scroll by whole cards: one fewer than fit on screen, so one card stays in view as an anchor. */
  const page = useCallback(
    (direction: 1 | -1) => {
      const el = scrollerRef.current
      const list = el?.firstElementChild
      const item = list?.firstElementChild as HTMLElement | null | undefined
      if (!el || !list || !item) return
      const gap = parseFloat(getComputedStyle(list).columnGap) || 0
      const step = item.getBoundingClientRect().width + gap
      const cards = Math.max(1, Math.floor(el.clientWidth / step) - 1)
      el.scrollBy({ left: direction * cards * step, behavior: reduced ? 'auto' : 'smooth' })
    },
    [scrollerRef, reduced],
  )

  return { ...state, page }
}
