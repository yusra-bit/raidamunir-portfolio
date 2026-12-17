import { contact } from '@/data/contact'

/**
 * Strict on purpose. No spaces, brackets, quotes, question marks or ampersands, so a typo or a
 * placeholder can never turn into a broken or tampered mailto: address.
 */
const EMAIL = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/

export function isEmail(value: string): boolean {
  return EMAIL.test(value.trim())
}

/** A real web address: http(s) only (never javascript: and friends), with a dot in the host, and no placeholder brackets. */
export function isWebUrl(value: string): boolean {
  const text = value.trim()
  if (/[\s<>"'[\]]/.test(text)) return false
  try {
    const url = new URL(text)
    return (url.protocol === 'https:' || url.protocol === 'http:') && url.hostname.includes('.')
  } catch {
    return false
  }
}

export interface ResolvedContact {
  /** The email as written in the config, shown as the link text. */
  email: string
  /** A mailto: link, or null while the email is still a placeholder. */
  mailto: string | null
  socials: { label: string; href: string | null }[]
}

const warn = (message: string) => {
  if (import.meta.env.DEV) console.warn(`[contact.ts] ${message}`)
}

/** Turns the config into links, and says which ones are not set up yet. */
function resolve(): ResolvedContact {
  const email = contact.email.trim()
  let mailto: string | null = null
  if (isEmail(email)) {
    const subject = contact.emailSubject.trim()
    mailto = `mailto:${email}${subject ? `?subject=${encodeURIComponent(subject)}` : ''}`
  } else {
    warn(`"email" is still a placeholder or not a valid address ("${email}"). The email link and the button are switched off until you set it.`)
  }

  const socials = contact.socials.map((social) => {
    const href = isWebUrl(social.url) ? social.url.trim() : null
    if (!href) warn(`The ${social.label} link is still a placeholder or not a full web address ("${social.url}"). It is shown but not clickable until you set it.`)
    return { label: social.label, href }
  })

  return { email, mailto, socials }
}

export const contactInfo = resolve()
