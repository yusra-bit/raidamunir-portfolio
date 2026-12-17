import { motion } from 'motion/react'
import { draw, viewport } from '@/lib/motion'
import { cn } from '@/lib/cn'

/** Hairline rule that draws in from the left when scrolled into view. */
export function Divider({ className }: { className?: string }) {
  return (
    <motion.div
      aria-hidden="true"
      className={cn('h-px origin-left bg-line', className)}
      variants={draw}
      initial="hidden"
      whileInView="visible"
      viewport={viewport}
    />
  )
}
