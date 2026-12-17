import { useEffect, type RefObject } from 'react'

/**
 * Lets a mouse user grab and drag a horizontal scroller. Touch already scrolls natively,
 * so only mouse pointers are handled. A drag never counts as a click on the card under it.
 */
export function useDragScroll(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = ref.current
    if (!el) return

    const drag = { startX: 0, startScroll: 0, active: false, suppressClick: false }

    const onMove = (event: PointerEvent) => {
      const dx = event.clientX - drag.startX
      if (!drag.active && Math.abs(dx) > 6) {
        drag.active = true
        el.style.scrollSnapType = 'none' // snapping fights the drag
        el.style.scrollBehavior = 'auto' // smooth scrolling would lag behind the cursor
        el.style.cursor = 'grabbing'
      }
      if (drag.active) el.scrollLeft = drag.startScroll - dx
    }

    const onUp = () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onUp)
      if (drag.active) {
        // The click that follows a drag must not open the card under the cursor.
        drag.suppressClick = true
        setTimeout(() => {
          drag.suppressClick = false
        }, 0)
      }
      drag.active = false
      el.style.scrollSnapType = ''
      el.style.scrollBehavior = ''
      el.style.cursor = ''
    }

    const onDown = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' || event.button !== 0) return
      drag.startX = event.clientX
      drag.startScroll = el.scrollLeft
      window.addEventListener('pointermove', onMove)
      window.addEventListener('pointerup', onUp)
      window.addEventListener('pointercancel', onUp)
    }

    const onClickCapture = (event: MouseEvent) => {
      if (!drag.suppressClick) return
      event.preventDefault()
      event.stopPropagation()
    }

    el.addEventListener('pointerdown', onDown)
    el.addEventListener('click', onClickCapture, true)
    return () => {
      el.removeEventListener('pointerdown', onDown)
      el.removeEventListener('click', onClickCapture, true)
      onUp()
    }
  }, [ref])
}
