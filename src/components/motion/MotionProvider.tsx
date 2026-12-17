import { MotionConfig } from 'motion/react'
import type { ReactNode } from 'react'

/**
 * Wrap the app once. With reducedMotion="user", visitors who ask their device
 * for less motion get no movement or scaling; opacity changes still play.
 */
export function MotionProvider({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>
}
