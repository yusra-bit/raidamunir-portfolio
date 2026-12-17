import { motion } from 'motion/react'
import { Container } from '@/components/layout'
import { Label, ScrollCue } from '@/components/ui'
import { hero } from '@/data/hero'
import { intro } from '@/lib/motion'

/** Bottom edge of the hero: location on the left, scroll cue on the right, on a hairline. */
export function HeroBar() {
  return (
    <Container>
      <motion.div
        variants={intro.fade}
        custom={1.5}
        initial="hidden"
        animate="visible"
        className="flex items-center justify-between gap-6 border-t py-5 md:py-6"
      >
        <Label tone="paper" as="p">
          {hero.location}
        </Label>
        <ScrollCue href={hero.scrollHref} />
      </motion.div>
    </Container>
  )
}
