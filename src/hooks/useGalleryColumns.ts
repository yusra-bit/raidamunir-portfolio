import { useSyncExternalStore } from 'react'

const TABLET = '(min-width: 768px)'
const DESKTOP = '(min-width: 1024px)'

function subscribe(onChange: () => void) {
  const queries = [window.matchMedia(TABLET), window.matchMedia(DESKTOP)]
  queries.forEach((query) => query.addEventListener('change', onChange))
  return () => queries.forEach((query) => query.removeEventListener('change', onChange))
}

function getSnapshot(): 1 | 2 | 3 {
  if (window.matchMedia(DESKTOP).matches) return 3
  if (window.matchMedia(TABLET).matches) return 2
  return 1
}

/** Number of gallery columns for the current screen: 1 on mobile, 2 on tablet, 3 on desktop. */
export function useGalleryColumns() {
  return useSyncExternalStore(subscribe, getSnapshot, () => 1 as const)
}
