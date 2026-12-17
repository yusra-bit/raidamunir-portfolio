import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from 'motion/react'
import { useRef } from 'react'

interface ScrollWordsProps {
  text: string
  className?: string
}

/**
 * Text whose words brighten one after another as it scrolls into view, like a line being read
 * aloud. The words are real text in normal reading order, so screen readers read it as usual.
 * With reduced motion every word is simply shown at full brightness.
 */
export function ScrollWords({ text, className }: ScrollWordsProps) {
  const ref = useRef<HTMLParagraphElement>(null)
  const reduced = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.95', 'end 0.78'] })
  const words = text.split(' ')

  return (
    <p ref={ref} className={className}>
      {words.map((word, index) => (
        <Word key={`${word}-${index}`} progress={scrollYProgress} index={index} total={words.length} still={Boolean(reduced)}>
          {word}
        </Word>
      ))}
    </p>
  )
}

interface WordProps {
  progress: MotionValue<number>
  index: number
  total: number
  still: boolean
  children: string
}

function Word({ progress, index, total, still, children }: WordProps) {
  // Each word has its own slice of the scroll, overlapping its neighbours so the wave is smooth.
  const start = (index / total) * 0.78
  const opacity = useTransform(progress, [start, start + 0.22], [0.2, 1])
  return (
    <>
      {/* Not the `inline-block` class: with a `--spacing-block` token, Tailwind reads that class as
          "inline-size: <block spacing>" and fixes every word to the same width. */}
      <motion.span style={still ? undefined : { opacity }} className="[display:inline-block]">
        {children}
      </motion.span>{' '}
    </>
  )
}
