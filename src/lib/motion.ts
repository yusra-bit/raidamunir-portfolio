import type { Transition, Variants } from 'motion/react'

/**
 * Motion presets. One easing curve and a short list of durations keep every
 * animation on the site feeling like part of the same piece.
 * The easing mirrors --ease-cinematic in index.css.
 */
export const ease = [0.22, 1, 0.36, 1] as const

export const duration = {
  fast: 0.4,
  base: 0.9,
  slow: 1.4,
} as const

/** Scroll-triggered animations play once, slightly before the element is fully in view. */
export const viewport = { once: true, margin: '0px 0px -12% 0px' } as const

export const transition = (seconds: number = duration.base, delay = 0): Transition => ({
  duration: seconds,
  delay,
  ease,
})

/** Plain fade. */
export const fade: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: transition() },
}

/** Fade with a short upward travel. Distance is small on purpose. */
export const rise: Variants = {
  hidden: { opacity: 0, y: 28 },
  visible: { opacity: 1, y: 0, transition: transition() },
}

/** Curtain reveal for images: opens from the bottom edge upward. */
export const mask: Variants = {
  hidden: { clipPath: 'inset(0 0 100% 0)' },
  visible: { clipPath: 'inset(0 0 0% 0)', transition: transition(duration.slow) },
}

/** Hairline that draws in from the left. */
export const draw: Variants = {
  hidden: { scaleX: 0 },
  visible: { scaleX: 1, transition: transition(duration.slow) },
}

/**
 * Image hover. Applied to the <img> and triggered by a parent that sets
 * whileHover="hover" (ImageFrame or ProjectCard), so the whole card reacts.
 */
export const imageHover: Variants = {
  rest: { scale: 1, transition: transition(duration.slow) },
  hover: { scale: 1.045, transition: transition(duration.slow) },
}

/** Parent variant that staggers its children. */
export const stagger = (gap = 0.09, delayChildren = 0): Variants => ({
  hidden: {},
  visible: { transition: { staggerChildren: gap, delayChildren } },
})

/** Headline line sliding up out of its own overflow-hidden mask, once scrolled into view. */
export const line: Variants = {
  hidden: { y: '108%' },
  visible: { y: '0%', transition: transition(duration.slow) },
}

export const variants = { fade, rise, mask, line } as const
export type RevealVariant = keyof typeof variants

/**
 * Page-load entrance. Unlike the scroll reveals above, these play immediately and take a
 * per-element delay through Motion's `custom` prop, e.g. custom={0.4}. That keeps the
 * choreography of the hero readable in one place.
 */
export const intro: Record<'fade' | 'rise' | 'line' | 'float', Variants> = {
  fade: {
    hidden: { opacity: 0 },
    visible: (delay: number = 0) => ({ opacity: 1, transition: transition(duration.base, delay) }),
  },
  rise: {
    hidden: { opacity: 0, y: 24 },
    visible: (delay: number = 0) => ({ opacity: 1, y: 0, transition: transition(duration.base, delay) }),
  },
  /** Headline line sliding up out of its own overflow-hidden mask. */
  line: {
    hidden: { y: '108%' },
    visible: (delay: number = 0) => ({ y: '0%', transition: transition(duration.slow, delay) }),
  },
  /** Photograph settling into place. */
  float: {
    hidden: { opacity: 0, y: 56, scale: 0.97 },
    visible: (delay: number = 0) => ({
      opacity: 1,
      y: 0,
      scale: 1,
      transition: transition(duration.slow + 0.2, delay),
    }),
  },
}

/** Seconds after load when the entrance has finished and idle drifting may begin. */
export const introEnd = 2.4
