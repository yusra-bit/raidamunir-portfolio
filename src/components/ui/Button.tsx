import type { ComponentPropsWithoutRef, ReactNode } from 'react'
import { cn } from '@/lib/cn'
import type { IconComponent } from '@/types'

interface BaseProps {
  /** primary: solid white. secondary: hairline outline. */
  variant?: 'primary' | 'secondary'
  /** Optional trailing Lucide icon. */
  icon?: IconComponent
  children: ReactNode
  className?: string
}

type AnchorProps = BaseProps &
  Omit<ComponentPropsWithoutRef<'a'>, keyof BaseProps> & { href: string }
type NativeButtonProps = BaseProps &
  Omit<ComponentPropsWithoutRef<'button'>, keyof BaseProps> & { href?: undefined }

const base =
  'group inline-flex min-h-12 items-center justify-center gap-3 border px-7 text-label uppercase ' +
  'transition-colors duration-500 ease-cinematic'

const styles = {
  primary: 'border-paper bg-paper text-ink hover:bg-transparent hover:text-paper',
  secondary: 'border-line text-paper hover:border-paper',
} as const

function Content({ icon: Icon, children }: Pick<BaseProps, 'icon' | 'children'>) {
  return (
    <>
      {children}
      {Icon && (
        <Icon
          aria-hidden="true"
          className="size-4 transition-transform duration-500 ease-cinematic motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:translate-x-0.5"
        />
      )}
    </>
  )
}

/** Renders a link when given an href, otherwise a native button. Minimum 48px tall for touch. */
export function Button(props: AnchorProps | NativeButtonProps) {
  if (props.href !== undefined) {
    const { variant = 'primary', icon, className, children, ...anchor } = props
    return (
      <a {...anchor} className={cn(base, styles[variant], className)}>
        <Content icon={icon}>{children}</Content>
      </a>
    )
  }
  const { variant = 'primary', icon, className, children, type = 'button', ...button } = props
  return (
    <button {...button} type={type} className={cn(base, styles[variant], className)}>
      <Content icon={icon}>{children}</Content>
    </button>
  )
}
