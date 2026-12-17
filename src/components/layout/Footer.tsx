import { ArrowUp } from 'lucide-react'
import { site } from '@/data/site'
import { ArrowLink } from '@/components/ui/ArrowLink'
import { Button } from '@/components/ui/Button'
import { Label } from '@/components/ui/Label'
import { Logo } from '@/components/ui/Logo'
import { contactInfo } from '@/lib/contact'
import { Container } from './Container'
import { Grid } from './Grid'

/** Computed once when the page loads, so it is always the current year. */
const year = new Date().getFullYear()

/**
 * Wordmark and tagline, social links (from src/data/contact.ts), and a way back to the top.
 * Mobile: everything stacked, with a full-width back-to-top button.
 * Tablet: wordmark on its own row, then social links left and back to top right.
 * Desktop: all three on one row.
 */
export function Footer() {
  return (
    <footer className="border-t pb-gutter pt-block">
      <Container>
        <Grid className="items-end gap-y-10">
          <div className="col-span-4 md:col-span-8 lg:col-span-5">
            <Logo className="h-6 text-paper" />
            <Label as="p" className="mt-3">
              {site.footerTagline}
            </Label>
          </div>

          <nav aria-label="Social media, footer" className="col-span-4 md:col-span-4 lg:col-span-4">
            <ul className="flex flex-wrap gap-x-8 gap-y-3">
              {contactInfo.socials.map((social) => (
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

          <div className="col-span-4 md:col-span-4 md:justify-self-end lg:col-span-3">
            <Button href="#" variant="secondary" icon={ArrowUp} className="w-full md:w-auto">
              Back to top
            </Button>
          </div>
        </Grid>

        <div className="mt-block border-t pt-6">
          <Label as="p">
            © {year} {site.name}
          </Label>
        </div>
      </Container>
    </footer>
  )
}
