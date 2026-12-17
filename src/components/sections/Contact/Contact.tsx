import { ArrowUpRight } from 'lucide-react'
import { Container, Grid, Section } from '@/components/layout'
import { Reveal, Stagger, StaggerItem } from '@/components/motion'
import { ArrowLink, Button, Divider, Label } from '@/components/ui'
import { contact } from '@/data/contact'
import { contactInfo } from '@/lib/contact'
import { cn } from '@/lib/cn'

/** How far each headline line steps in from the left. A gentle cascade, like the hero. */
const indent = ['', 'md:pl-[10%]', 'md:pl-[20%]']

/**
 * Contact. Every word and link comes from src/data/contact.ts.
 * Reading order is the visual order at every size: headline, introduction, email, then the
 * button and social links. Anything not yet set up in the config is drawn but is not a link.
 */
export function Contact() {
  const { mailto, socials } = contactInfo

  return (
    <Section id="contact" labelledBy="contact-title" rule>
      <Container>
        <Reveal variant="fade">
          <Label tone="paper" as="p">
            {contact.label}
          </Label>
        </Reveal>

        {/* Oversized headline. Each line slides up out of its own mask; line breaks are set in the config. */}
        <h2 id="contact-title" className="mt-8 text-statement uppercase text-paper md:mt-10 md:text-display">
          <Stagger as="span" className="block" gap={0.14}>
            {contact.headline.map((line, index) => (
              <span key={line} className={cn('block overflow-hidden py-[0.04em] -my-[0.04em]', indent[index % indent.length])}>
                <StaggerItem as="span" variant="line" className="block">
                  {line}
                </StaggerItem>
              </span>
            ))}
          </Stagger>
        </h2>

        <Grid className="mt-block">
          <Reveal
            as="p"
            delay={0.1}
            className="col-span-4 max-w-[34rem] text-lead text-soft md:col-span-6 md:col-start-3 lg:col-span-5 lg:col-start-7"
          >
            {contact.intro}
          </Reveal>
        </Grid>

        {/* The email: the largest thing after the headline. */}
        <div className="mt-section">
          <Divider />
          <div className="pt-8 md:pt-10">
            <Reveal variant="fade">
              <Label as="p">{contact.emailLabel}</Label>
            </Reveal>
            <Reveal className="mt-4 md:mt-6">
              <ArrowLink
                href={mailto}
                label={mailto ? `Email ${contactInfo.email}` : undefined}
                iconClassName="size-[0.55em]"
                className="text-email text-paper [overflow-wrap:anywhere]"
              >
                {contactInfo.email}
              </ArrowLink>
            </Reveal>
          </div>
        </div>

        {/* The button and the social links */}
        <Stagger className="mt-block flex flex-col gap-10 md:flex-row md:items-center md:justify-between" gap={0.12}>
          <StaggerItem>
            <Button
              href={mailto ?? undefined}
              icon={ArrowUpRight}
              aria-label={`${contact.ctaLabel}, opens your email app`}
              {...(mailto ? {} : { 'aria-disabled': true, onClick: (event: { preventDefault: () => void }) => event.preventDefault() })}
              className={cn('w-full md:w-auto', !mailto && 'cursor-not-allowed')}
            >
              {contact.ctaLabel}
            </Button>
          </StaggerItem>

          <StaggerItem as="div">
            <nav aria-label="Social media">
              <ul className="flex flex-wrap gap-x-10 gap-y-4">
                {socials.map((social) => (
                  <li key={social.label}>
                    <ArrowLink
                      href={social.href}
                      external
                      className="min-h-11 text-label uppercase text-soft transition-colors duration-500 ease-cinematic hover:text-paper"
                    >
                      {social.label}
                    </ArrowLink>
                  </li>
                ))}
              </ul>
            </nav>
          </StaggerItem>
        </Stagger>
      </Container>
    </Section>
  )
}
