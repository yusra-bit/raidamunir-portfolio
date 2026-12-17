import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { navLinks, site } from '@/data/site'
import { useActiveSection } from '@/hooks/useActiveSection'
import { useBodyScrollLock } from '@/hooks/useBodyScrollLock'
import { cn } from '@/lib/cn'
import { duration, rise, stagger, transition } from '@/lib/motion'
import { Label } from '@/components/ui/Label'
import { Logo } from '@/components/ui/Logo'
import { Container } from './Container'

const sectionIds = navLinks.map((link) => link.href.slice(1))

/**
 * Tablet and desktop: name on the left, links on the right.
 * Mobile: name and a text "Menu" button, opening a full-screen list of large links.
 * The header uses blend-mode difference so it stays legible over photography.
 */
export function Navigation() {
  const [open, setOpen] = useState(false)
  const active = useActiveSection(sectionIds)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const menuRef = useRef<HTMLElement>(null)
  const wasOpen = useRef(false)

  useBodyScrollLock(open)

  // Escape closes the menu; growing to tablet width closes it too.
  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    const media = window.matchMedia('(min-width: 768px)')
    const onChange = (event: MediaQueryListEvent) => event.matches && setOpen(false)
    document.addEventListener('keydown', onKey)
    media.addEventListener('change', onChange)
    return () => {
      document.removeEventListener('keydown', onKey)
      media.removeEventListener('change', onChange)
    }
  }, [open])

  // Move focus into the menu when it opens and back to the button when it closes.
  useEffect(() => {
    if (open) {
      menuRef.current?.querySelector('a')?.focus()
      wasOpen.current = true
    } else if (wasOpen.current) {
      buttonRef.current?.focus()
      wasOpen.current = false
    }
  }, [open])

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-gutter focus:top-4 focus:z-[60] focus:bg-paper focus:px-4 focus:py-3 focus:text-label focus:uppercase focus:text-ink"
      >
        Skip to content
      </a>

      <header className={cn('fixed inset-x-0 top-0 z-50', !open && 'mix-blend-difference')}>
        <Container className="flex h-header items-center justify-between">
          <a href="#" className="text-paper transition-opacity duration-500 ease-cinematic hover:opacity-70">
            <Logo className="h-[1.1rem]" />
          </a>

          <nav aria-label="Primary" className="hidden md:block">
            <ul className="flex gap-10">
              {navLinks.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    aria-current={active === link.href.slice(1) ? 'location' : undefined}
                    className={cn(
                      'relative block py-2 text-label uppercase text-paper',
                      'after:absolute after:inset-x-0 after:bottom-0 after:h-px after:origin-left after:scale-x-0 after:bg-current',
                      'after:transition-transform after:duration-700 after:ease-cinematic',
                      'hover:after:scale-x-100 aria-[current=location]:after:scale-x-100',
                    )}
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <button
            ref={buttonRef}
            type="button"
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((value) => !value)}
            className="-mr-2 flex min-h-11 min-w-11 items-center justify-end px-2 text-label uppercase text-paper md:hidden"
          >
            {open ? 'Close' : 'Menu'}
          </button>
        </Container>
      </header>

      <AnimatePresence>
        {open && (
          <motion.nav
            ref={menuRef}
            id="mobile-menu"
            aria-label="Mobile"
            className="fixed inset-0 z-40 flex flex-col bg-ink pb-gutter pt-header md:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={transition(duration.fast)}
          >
            <Container className="flex flex-1 flex-col justify-between pt-block">
              <motion.ul
                className="flex flex-col"
                variants={stagger(0.07, 0.1)}
                initial="hidden"
                animate="visible"
              >
                {navLinks.map((link) => (
                  <motion.li key={link.href} variants={rise} className="border-b">
                    <a
                      href={link.href}
                      onClick={() => setOpen(false)}
                      className="block py-5 text-headline text-paper"
                    >
                      {link.label}
                    </a>
                  </motion.li>
                ))}
              </motion.ul>
              <Label>{site.descriptor}</Label>
            </Container>
          </motion.nav>
        )}
      </AnimatePresence>
    </>
  )
}
