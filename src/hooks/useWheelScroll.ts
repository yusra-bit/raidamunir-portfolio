import { useEffect, type RefObject } from 'react'

/**
 * Turns a mouse wheel into horizontal scrolling while the pointer is over the scroller.
 * Deliberately careful about taking over the page:
 *  - only for mouse-like devices (hover + fine pointer), never touch screens
 *  - only for notched wheels. Small deltas (trackpads) scroll natively in both directions
 *  - hands control back to the page at either end, so you can always scroll on past
 */
export function useWheelScroll(ref: RefObject<HTMLElement | null>, enabled = true) {
  useEffect(() => {
    const el = ref.current
    if (!el || !enabled) return
    const mouse = window.matchMedia('(hover: hover) and (pointer: fine)')

    const onWheel = (event: WheelEvent) => {
      if (!mouse.matches || event.ctrlKey) return
      if (Math.abs(event.deltaX) >= Math.abs(event.deltaY)) return // already horizontal
      const notched = event.deltaMode !== 0 || Math.abs(event.deltaY) >= 50
      if (!notched) return

      const max = el.scrollWidth - el.clientWidth
      if (max <= 0) return
      const forward = event.deltaY > 0
      const atStart = el.scrollLeft <= 1 && !forward
      const atEnd = el.scrollLeft >= max - 1 && forward
      if (atStart || atEnd) return

      event.preventDefault()
      // deltaMode 1 is "lines" (Firefox); convert to roughly the same distance as pixels
      el.scrollBy({ left: event.deltaMode === 1 ? event.deltaY * 40 : event.deltaY })
    }

    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [ref, enabled])
}
