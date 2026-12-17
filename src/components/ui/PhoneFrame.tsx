import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

interface PhoneFrameProps {
  /** The screen. Give it a 9:16 box; the frame adds a bezel, a camera island and a home bar. */
  children: ReactNode
  className?: string
}

/**
 * A phone-shaped frame for showing vertical video, drawn in CSS so it stays sharp and weighs
 * nothing. Every measurement is in `cqw` (a hundredth of the frame's own width), so the phone
 * keeps the same proportions at any size. Size it by giving it a width.
 *
 * It is decoration only: the children are the real content, and the frame is hidden from
 * assistive technology.
 */
export function PhoneFrame({ children, className }: PhoneFrameProps) {
  return (
    <div className={cn('[container-type:inline-size]', className)}>
      <div className="relative rounded-[15cqw] bg-[#0b0b0b] p-[3.4cqw] ring-1 ring-white/25">
        {/* side buttons: silent switch and volume on the left, power on the right */}
        <span aria-hidden="true" className="absolute -left-[1cqw] top-[15%] h-[5cqw] w-[1cqw] rounded-l-[0.6cqw] bg-[#1b1b1b] ring-1 ring-white/10" />
        <span aria-hidden="true" className="absolute -left-[1cqw] top-[23%] h-[9cqw] w-[1cqw] rounded-l-[0.6cqw] bg-[#1b1b1b] ring-1 ring-white/10" />
        <span aria-hidden="true" className="absolute -left-[1cqw] top-[33%] h-[9cqw] w-[1cqw] rounded-l-[0.6cqw] bg-[#1b1b1b] ring-1 ring-white/10" />
        <span aria-hidden="true" className="absolute -right-[1cqw] top-[27%] h-[14cqw] w-[1cqw] rounded-r-[0.6cqw] bg-[#1b1b1b] ring-1 ring-white/10" />

        <div className="relative overflow-hidden rounded-[11.6cqw] bg-black">
          {children}

          {/* the strip under the picture, with the home bar */}
          <div aria-hidden="true" className="grid h-[11cqw] place-items-center bg-black">
            <span className="h-[1.2cqw] w-[32cqw] rounded-full bg-paper/70" />
          </div>

          {/* camera island, over the top of the picture */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-[2.6cqw] z-10 h-[4.6cqw] w-[24cqw] -translate-x-1/2 rounded-full bg-black"
          />
        </div>
      </div>
    </div>
  )
}
