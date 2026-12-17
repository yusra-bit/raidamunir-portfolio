import { Container, Grid, Section } from '@/components/layout'
import { SectionHeading } from '@/components/ui'
import { about } from '@/data/about'
import { AboutDetails } from './AboutDetails'
import { AboutPortrait } from './AboutPortrait'
import { CreativeStatement } from './CreativeStatement'

/**
 * About. All text comes from src/data/about.ts.
 * Desktop and tablet: portrait left (it stays in view while the longer text scrolls past), text
 * right. Mobile: stacked, portrait first. The statement closes the section.
 */
export function About() {
  return (
    <Section id="about" labelledBy="about-title" rule>
      <Container>
        <SectionHeading
          id="about-title"
          label={about.label}
          title={about.title}
          description={about.intro}
          caps
        />

        <Grid className="mt-block items-start gap-y-12">
          <div className="col-span-4 md:col-span-4 lg:col-span-5 md:sticky md:top-28">
            <AboutPortrait />
          </div>
          <div className="col-span-4 md:col-span-4 lg:col-span-6 lg:col-start-7">
            <AboutDetails />
          </div>
        </Grid>
      </Container>

      {about.statement && (
        <div className="mt-section">
          <CreativeStatement />
        </div>
      )}
    </Section>
  )
}
