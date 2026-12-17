import { Container } from '@/components/layout'
import { Reveal, ScrollWords } from '@/components/motion'
import { Label } from '@/components/ui'
import { about } from '@/data/about'

/**
 * The statement, set very large. Its words brighten one by one as it scrolls into view.
 * A figure with a blockquote, so it is marked up as the quotation it is.
 */
export function CreativeStatement() {
  return (
    <Container>
      <figure className="m-0 flex flex-col gap-10 md:gap-14">
        <blockquote className="m-0 md:pl-[8%]">
          <ScrollWords
            text={about.statement}
            className="max-w-[12.5em] text-statement uppercase text-paper text-balance"
          />
        </blockquote>
        {about.portrait.caption.left && (
          <Reveal as="figcaption" variant="fade" className="md:pl-[8%]">
            <Label tone="paper">{about.portrait.caption.left}</Label>
          </Reveal>
        )}
      </figure>
    </Container>
  )
}
