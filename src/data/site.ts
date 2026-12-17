import type { NavLink } from '@/types'

/** Site-wide facts used by the navigation and footer. */
export const site = {
  name: 'RAIDA',
  descriptor: 'Videographer, photographer & visual storyteller',
  /** Shown in the footer. */
  footerTagline: 'Videographer & Photographer',
} as const

export const navLinks: NavLink[] = [
  { label: 'Work', href: '#photography' },
  { label: 'About', href: '#about' },
  { label: 'Contact', href: '#contact' },
]
