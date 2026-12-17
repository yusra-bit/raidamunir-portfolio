import { motion } from 'motion/react'
import { hero } from '@/data/hero'
import { cn } from '@/lib/cn'
import { intro } from '@/lib/motion'

/**
 * How far each headline line is pushed in from the left, per breakpoint (% of the text width).
 * The lines step in and out, so the headline reads as a cascade rather than a flush block.
 * On desktop the supporting line (in Hero.tsx) hangs from the same indent as the last word.
 */
const headlineIndent = [
  'pl-0',
  'pl-[16%] md:pl-[22%] lg:pl-[24%]',
  'pl-[3%] md:pl-[6%] lg:pl-[8%]',
  'pl-[18%] md:pl-[34%] lg:pl-[32%]',
] as const

/**
 * The oversized statement. Each word slides up out of its own mask, one after another.
 * mix-blend-difference keeps the text legible where a photograph passes behind it.
 */
export function HeroHeadline() {
  return (
    <h1
      id="hero-title"
      className="w-full text-hero uppercase text-paper mix-blend-difference md:text-hero-wide"
    >
      {hero.headline.map((word, index) => (
        <span
          key={word}
          // padding + matching negative margin stop the mask clipping letter overshoot
          className={cn('block overflow-hidden py-[0.04em] -my-[0.04em]', headlineIndent[index])}
        >
          <motion.span
            className="block"
            variants={intro.line}
            custom={0.2 + index * 0.12}
            initial="hidden"
            animate="visible"
          >
            {word}
          </motion.span>
        </span>
      ))}
    </h1>
  )
}
