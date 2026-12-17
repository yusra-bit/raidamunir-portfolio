import { motion } from 'motion/react'
import { Container } from '@/components/layout'
import { hero } from '@/data/hero'
import { cn } from '@/lib/cn'
import { intro } from '@/lib/motion'
import { HeroBar } from './HeroBar'
import { HeroCollage } from './HeroCollage'
import { HeroHeadline } from './HeroHeadline'

/**
 * Hero. Two parts:
 *   stage - the headline, the supporting line and the photo collage
 *   bar   - location and scroll cue
 * `isolate` keeps the headline's blend mode scoped to the hero and its photographs.
 */
export function Hero() {
  return (
    <section
      aria-labelledby="hero-title"
      className="relative isolate flex min-h-dvh flex-col overflow-x-clip pt-header"
    >
      {/* The stage and text layer are click-through so the photographs behind them stay hoverable. */}
      <div className="pointer-events-none relative flex flex-1 flex-col">
        <Container className="flex flex-col pt-6 md:flex-1 md:justify-center md:pb-8 md:pt-0">
          <div className="py-6 md:py-0">
            <HeroHeadline />

            <motion.p
              variants={intro.rise}
              custom={0.95}
              initial="hidden"
              animate="visible"
              className={cn(
                'mt-8 flex flex-col gap-1.5 text-label uppercase tracking-[0.18em] text-paper mix-blend-difference',
                'md:mt-10 md:block md:pl-0 md:tracking-[0.16em] lg:pl-[32%]',
                'xl:text-small xl:tracking-[0.22em]',
              )}
            >
              {hero.supporting.map((item, index) => (
                <span key={item}>
                  {index > 0 && (
                    <span aria-hidden="true" className="mx-3 hidden md:inline">
                      ·
                    </span>
                  )}
                  {item}
                </span>
              ))}
            </motion.p>
          </div>
        </Container>

        <HeroCollage />
      </div>

      <HeroBar />
    </section>
  )
}
