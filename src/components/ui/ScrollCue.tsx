import { motion, useReducedMotion } from 'motion/react'
import { ease } from '@/lib/motion'

interface ScrollCueProps {
  href: string
  label?: string
}

/** "Scroll" label with a hairline that a short bar travels along. Static under reduced motion. */
export function ScrollCue({ href, label = 'Scroll' }: ScrollCueProps) {
  const reduced = useReducedMotion()
  return (
    <a
      href={href}
      aria-label={`${label} down to the work`}
      className="group inline-flex items-center gap-4 text-label uppercase text-soft transition-colors duration-500 ease-cinematic hover:text-paper"
    >
      {label}
      <span aria-hidden="true" className="relative block h-px w-14 overflow-hidden bg-line">
        <motion.span
          className="absolute inset-y-0 left-0 w-1/2 bg-paper"
          initial={{ x: reduced ? '50%' : '-100%' }}
          animate={reduced ? undefined : { x: ['-100%', '200%'] }}
          transition={{ duration: 2.4, ease, repeat: Infinity, repeatDelay: 0.6 }}
        />
      </span>
    </a>
  )
}
