import { useEffect, useState, type RefObject } from 'react'

/**
 * True once the element has come close to the screen. It stays true after that, so work that
 * depends on it (like fetching a thumbnail) happens once, and only for things actually reached.
 */
export function useNearViewport(ref: RefObject<Element | null>, margin = '400px'): boolean {
  const [near, setNear] = useState(false)

  useEffect(() => {
    const element = ref.current
    if (!element || near) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setNear(true)
          observer.disconnect()
        }
      },
      { rootMargin: margin },
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [ref, near, margin])

  return near
}
