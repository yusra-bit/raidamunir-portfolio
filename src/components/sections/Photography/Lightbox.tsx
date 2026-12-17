import { ArrowLeft, ArrowRight, X } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
  type SyntheticEvent,
} from 'react'
import { Label } from '@/components/ui'
import { useBodyScrollLock } from '@/hooks/useBodyScrollLock'
import { cn } from '@/lib/cn'
import { duration, transition } from '@/lib/motion'
import type { GalleryPhoto } from '@/lib/photography'

interface LightboxProps {
  photos: GalleryPhoto[]
  /** Index of the photograph that was clicked. */
  startIndex: number
  /** Called once the viewer has finished closing, with the id of the photograph last shown. */
  onClosed: (lastId: string) => void
}

const pad = (n: number) => String(n).padStart(2, '0')

/**
 * Full-screen viewer on the native <dialog> element, which supplies the focus trap, the Escape
 * key, the inert page behind it and the correct accessibility role.
 *
 * Keys: Left / Right (previous / next, looping), Home / End (first / last), Escape (close).
 * Touch: swipe left or right. The page behind is locked while it is open.
 */
export function Lightbox({ photos, startIndex, onClosed }: LightboxProps) {
  const [index, setIndex] = useState(startIndex)
  const [direction, setDirection] = useState<1 | -1>(1)
  const [closing, setClosing] = useState(false)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const swipeStart = useRef<{ x: number; y: number } | null>(null)
  const count = photos.length
  const current = photos[index]
  const reduced = useReducedMotion()

  useBodyScrollLock(true)

  // The latest values, readable from callbacks that must stay stable.
  const latest = useRef({ id: current.photo.id, onClosed })
  useEffect(() => {
    latest.current = { id: current.photo.id, onClosed }
  })

  useEffect(() => {
    const dialog = dialogRef.current
    if (dialog && !dialog.open) dialog.showModal()
    return () => {
      if (dialog?.open) dialog.close()
    }
  }, [])

  const finish = useCallback(() => {
    dialogRef.current?.close()
    latest.current.onClosed(latest.current.id)
  }, [])

  const requestClose = () => setClosing(true)

  // Safety net: if the exit animation never reports back (background tab), still close.
  useEffect(() => {
    if (!closing) return
    const timer = window.setTimeout(finish, 700)
    return () => window.clearTimeout(timer)
  }, [closing, finish])

  const step = useCallback(
    (delta: 1 | -1) => {
      setDirection(delta)
      setIndex((i) => (i + delta + count) % count)
    },
    [count],
  )

  // Warm the browser cache with the neighbours so moving on feels instant.
  useEffect(() => {
    if (count < 2) return
    for (const i of [(index + 1) % count, (index - 1 + count) % count]) {
      const preload = new Image()
      preload.sizes = '100vw'
      if (photos[i].srcSet) preload.srcset = photos[i].srcSet!
      preload.src = photos[i].photo.image
    }
  }, [index, count, photos])

  const onKeyDown = (event: KeyboardEvent<HTMLDialogElement>) => {
    if (event.key === 'ArrowRight') step(1)
    else if (event.key === 'ArrowLeft') step(-1)
    else if (event.key === 'Home') {
      setDirection(-1)
      setIndex(0)
    } else if (event.key === 'End') {
      setDirection(1)
      setIndex(count - 1)
    } else return
    event.preventDefault()
  }

  const onCancel = (event: SyntheticEvent) => {
    event.preventDefault() // Escape: close through our animated path instead
    requestClose()
  }

  // Touch swipe. Mouse pointers are ignored; vertical gestures (pinch, scroll) are left alone.
  const onPointerDown = (event: PointerEvent) => {
    if (event.pointerType === 'mouse') return
    swipeStart.current = { x: event.clientX, y: event.clientY }
  }
  const onPointerUp = (event: PointerEvent) => {
    const start = swipeStart.current
    swipeStart.current = null
    if (!start) return
    const dx = event.clientX - start.x
    const dy = event.clientY - start.y
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) step(dx < 0 ? 1 : -1)
  }

  const { photo } = current
  const prevButton = (
    <NavButton label="Previous photograph" onClick={() => step(-1)}>
      <ArrowLeft aria-hidden="true" className="size-5" />
    </NavButton>
  )
  const nextButton = (
    <NavButton label="Next photograph" onClick={() => step(1)}>
      <ArrowRight aria-hidden="true" className="size-5" />
    </NavButton>
  )

  return (
    <dialog
      ref={dialogRef}
      aria-label="Photograph viewer"
      onCancel={onCancel}
      onKeyDown={onKeyDown}
      className="m-0 h-dvh max-h-none w-dvw max-w-none overflow-hidden bg-ink p-0 text-paper backdrop:bg-ink"
    >
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: closing ? 0 : 1 }}
        transition={transition(closing ? duration.fast : 0.6)}
        onAnimationComplete={() => closing && finish()}
        className="flex h-full flex-col"
      >
        {/* Top bar: position and close */}
        <div className="flex h-16 shrink-0 items-center justify-between px-gutter md:h-20">
          <span aria-hidden="true">
            <Label tone="paper">
              {pad(index + 1)} / {pad(count)}
            </Label>
          </span>
          <button
            type="button"
            onClick={requestClose}
            aria-label="Close viewer"
            className="grid size-12 place-items-center border text-paper transition-colors duration-500 ease-cinematic hover:border-paper"
          >
            <X aria-hidden="true" className="size-5" />
          </button>
        </div>

        {/* Stage: the photograph is fitted whole into the space, never cropped */}
        <div
          className="relative min-h-0 flex-1 touch-pan-y touch-pinch-zoom px-gutter md:px-24"
          onPointerDown={onPointerDown}
          onPointerUp={onPointerUp}
          onPointerCancel={() => (swipeStart.current = null)}
        >
          <div className="relative size-full">
            <LightboxImage key={photo.id} item={current} direction={direction} reduced={Boolean(reduced)} />
          </div>
          {count > 1 && (
            <>
              <div className="pointer-events-none absolute inset-y-0 left-gutter hidden items-center md:flex">
                <div className="pointer-events-auto">{prevButton}</div>
              </div>
              <div className="pointer-events-none absolute inset-y-0 right-gutter hidden items-center md:flex">
                <div className="pointer-events-auto">{nextButton}</div>
              </div>
            </>
          )}
        </div>

        {/* Caption, announced politely when the photograph changes. Buttons join it on mobile. */}
        <div className="flex shrink-0 items-end justify-between gap-6 px-gutter pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-5 md:pb-8">
          <div aria-live="polite" className="flex min-h-14 max-w-2xl flex-col gap-2">
            <span className="sr-only">
              Photograph {index + 1} of {count}
            </span>
            {photo.category && <Label>{photo.category}</Label>}
            {photo.title && <h2 className="text-title text-paper">{photo.title}</h2>}
            {photo.description && <p className="text-small text-soft">{photo.description}</p>}
          </div>
          {count > 1 && (
            <div className="flex gap-3 md:hidden">
              {prevButton}
              {nextButton}
            </div>
          )}
        </div>
      </motion.div>
    </dialog>
  )
}

interface LightboxImageProps {
  item: GalleryPhoto
  direction: 1 | -1
  reduced: boolean
}

/** Keyed by photograph id, so each one mounts fresh and fades in once it has loaded. */
function LightboxImage({ item, direction, reduced }: LightboxImageProps) {
  const [loaded, setLoaded] = useState(false)
  const ref = useRef<HTMLImageElement>(null)

  // A cached image can finish before React attaches onLoad.
  useEffect(() => {
    if (ref.current?.complete) setLoaded(true)
  }, [])

  return (
    <motion.img
      ref={ref}
      src={item.photo.image}
      srcSet={item.srcSet}
      sizes="100vw"
      alt={item.alt}
      decoding="async"
      onLoad={() => setLoaded(true)}
      initial={{ opacity: 0, x: reduced ? 0 : direction * 48 }}
      animate={{ opacity: loaded ? 1 : 0, x: 0 }}
      transition={transition(duration.base)}
      className="absolute inset-0 size-full select-none object-contain"
      draggable={false}
    />
  )
}

function NavButton({ label, onClick, children }: { label: string; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className={cn(
        'grid size-12 place-items-center border bg-ink text-paper',
        'transition-colors duration-500 ease-cinematic hover:border-paper',
      )}
    >
      {children}
    </button>
  )
}
