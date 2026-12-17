import { motion } from 'motion/react'

/** Motion elements that the animation components can render as. */
export const motionTags = {
  div: motion.div,
  section: motion.section,
  article: motion.article,
  header: motion.header,
  footer: motion.footer,
  ul: motion.ul,
  ol: motion.ol,
  li: motion.li,
  p: motion.p,
  span: motion.span,
  h1: motion.h1,
  h2: motion.h2,
  h3: motion.h3,
  h4: motion.h4,
  dl: motion.dl,
  figcaption: motion.figcaption,
} as const

export type MotionTag = keyof typeof motionTags
