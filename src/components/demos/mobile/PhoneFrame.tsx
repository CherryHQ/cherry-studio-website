import { type ReactNode, useLayoutEffect, useRef, useState } from 'react'

import { cn } from '@/lib/utils'
import { tone } from './tokens'

export const SCREEN_WIDTH = 393
export const SCREEN_HEIGHT = 852
export const STATUS_BAR_HEIGHT = 54
export const HOME_INSET = 34

/** Decorative 393 × 852 pt viewport. Scale the entire bezel, including radii and safe areas. */
export default function PhoneFrame({ children, className }: { children: ReactNode; className: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(1)
  const bezel = 13
  const width = SCREEN_WIDTH + 2 * bezel
  const height = SCREEN_HEIGHT + 2 * bezel
  useLayoutEffect(() => {
    const node = ref.current
    if (!node) return
    const resize = new ResizeObserver(([entry]) => setScale(entry.contentRect.width / width))
    setScale(node.getBoundingClientRect().width / width)
    resize.observe(node)
    return () => resize.disconnect()
  }, [])
  return (
    <div
      ref={ref}
      aria-hidden="true"
      style={{ aspectRatio: width / height }}
      className={cn('relative shrink-0 select-none', className)}>
      <div
        style={{ width, height, padding: bezel - 3, transform: `scale(${scale})` }}
        className="absolute left-0 top-0 origin-top-left rounded-[67px] border-[3px] border-[#929194] bg-[#111113] text-left shadow-[0_18px_46px_#1c172b2b]">
        <div
          className={cn(
            'relative size-full overflow-hidden rounded-[54px] text-[16px] leading-6 antialiased [font-family:var(--site-font-zh),system-ui,sans-serif]',
            tone.background,
            tone.foreground
          )}>
          {children}
          <div
            style={{ height: STATUS_BAR_HEIGHT }}
            className="pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between">
            <span className="w-[133px] pt-1 text-center text-[17px] font-semibold tabular-nums">9:41</span>
            <span className="absolute top-[11px] left-1/2 h-[37px] w-[126px] -translate-x-1/2 rounded-full bg-black" />
            <PhoneStatusIcons />
          </div>
          <span className="pointer-events-none absolute bottom-2 left-1/2 h-[5px] w-[139px] -translate-x-1/2 rounded-full bg-current" />
        </div>
      </div>
    </div>
  )
}

function PhoneStatusIcons() {
  return (
    <span className="flex w-[133px] items-center justify-center gap-[6px] pt-1">
      <svg viewBox="0 0 18 12" className="h-[11px] w-[17px]" fill="currentColor">
        <rect x="0" y="8" width="3" height="4" rx="1" />
        <rect x="5" y="5.5" width="3" height="6.5" rx="1" />
        <rect x="10" y="3" width="3" height="9" rx="1" />
        <rect x="15" y="0" width="3" height="12" rx="1" />
      </svg>
      <svg viewBox="0 0 16 12" className="h-[11px] w-[15px]" fill="currentColor">
        <path d="M8 2.3c2.2 0 4.2.8 5.8 2.2l1.2-1.2A10 10 0 0 0 8 .6 10 10 0 0 0 1 3.3l1.2 1.2A8.3 8.3 0 0 1 8 2.3Zm0 3.4c1.3 0 2.5.5 3.4 1.3l1.2-1.2A6.6 6.6 0 0 0 8 4a6.6 6.6 0 0 0-4.6 1.8L4.6 7c.9-.8 2.1-1.3 3.4-1.3ZM8 9.1c-.5 0-1 .2-1.3.5L8 10.9l1.3-1.3c-.3-.3-.8-.5-1.3-.5Z" />
      </svg>
      <span className="relative flex h-[13px] w-[27px] items-center rounded-[4px] border border-current/40 p-[2px]">
        <span className="h-full w-full rounded-[2px] bg-current" />
        <span className="absolute top-1/2 -right-[3px] h-[4px] w-[1.5px] -translate-y-1/2 rounded-r-sm bg-current/40" />
      </span>
    </span>
  )
}
