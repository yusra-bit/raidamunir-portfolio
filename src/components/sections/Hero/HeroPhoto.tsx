import { motion, useReducedMotion } from 'motion/react'
import { ImageFrame } from '@/components/ui'
import type { HeroPhoto as HeroPhotoData } from '@/data/hero'
import { cn } from '@/lib/cn'
import { duration, intro, introEnd, transition } from '@/lib/motion'

interface HeroPhotoProps {
  photo: HeroPhotoData
  /** Tailwind classes that place and size this photo at each breakpoint. */
  placement: string
  /** Resting tilt in degrees. Keep it small. */
  rotate: number
  /** Entrance delay in seconds. */
  delay: number
  /** Idle drift: how far it floats (px) and how long one way takes (s). Omit for a still photo. */
  drift?: { distance: number; seconds: number }
}

/**
 * One photograph in the collage. Three layers, each owning one job so animations never fight:
 * positioner (layout) > entrance and tilt (load + hover) > drift (idle float).
 */
export function HeroPhoto({ photo, rotate, delay, drift }: HeroPhotoProps) {
  const reduced = useReducedMotion()

  return (
    <div className={cn('pointer-events-auto absolute')}>
      <motion.div
        variants={intro.float}
        custom={delay}
        initial="hidden"
        animate="visible"
        style={{ rotate }}
        whileHover={
          reduced ? undefined : { rotate: rotate * 0.25, scale: 1.035, transition: transition(duration.fast + 0.2) }
        }
      >
        <motion.div
          animate={drift && !reduced ? { y: [0, -drift.distance] } : undefined}
          transition={{
            duration: drift?.seconds,
            delay: introEnd + delay,
            ease: 'easeInOut',
            repeat: Infinity,
            repeatType: 'mirror',
          }}
        >
          <ImageFrame image={photo.image} ratio={photo.ratio} priority />
        </motion.div>
      </motion.div>
    </div>
  )
}

