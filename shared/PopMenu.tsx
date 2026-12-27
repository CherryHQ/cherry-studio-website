'use client'

import * as Dropdown from '@radix-ui/react-dropdown-menu'
import { type ReactNode, useRef } from 'react'

import { cn } from '../src/lib/utils'

export const siteMenuTheme =
  '[--paper:#fff] [--ink:#15161a] [--edge:#e8e9ec] [--tint:#f5f6f8] [--nav-hover:#f1f2f6] dark:[--paper:#0b0c0e] dark:[--ink:#f6f7f8] dark:[--edge:#303239] dark:[--tint:#1c1e23] dark:[--nav-hover:#24262d]'

export function PopMenu({
  title,
  children,
  aria,
  current,
  side,
  className
}: {
  title: ReactNode
  children: ReactNode
  aria?: string
  current?: boolean
  side?: 'top' | 'bottom'
  className?: string
}) {
  const pointerSelection = useRef(false)

  return (
    <Dropdown.Root modal={false}>
      <Dropdown.Trigger
        aria-label={aria}
        aria-current={current || undefined}
        className={cn(
          'flex cursor-pointer items-center gap-[.42em] rounded-full py-2 hover:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current/60',
          className
        )}>
        {title}
      </Dropdown.Trigger>
      <Dropdown.Content
        side={side}
        sideOffset={10}
        collisionPadding={16}
        onPointerUpCapture={(event) => {
          pointerSelection.current = event.button === 0 && !!(event.target as Element).closest('[role="menuitem"]')
        }}
        onKeyDownCapture={() => {
          pointerSelection.current = false
        }}
        onCloseAutoFocus={(event) => {
          // Radix can transfer :focus-visible from a clicked item back to its trigger.
          // Keep its normal focus restoration for keyboard selection and Escape.
          if (pointerSelection.current) event.preventDefault()
          pointerSelection.current = false
        }}
        className="z-50 grid max-h-[75vh] min-w-40 overflow-auto rounded-2xl border border-[var(--edge)] bg-[var(--paper)] p-2 text-[15px] text-[var(--ink)] shadow-xl [&>*]:cursor-pointer [&>*]:rounded-xl [&>*]:px-4 [&>*]:py-2.5 [&>*]:outline-none [&>*:focus]:bg-[var(--tint)] [&>[aria-current]]:bg-[var(--nav-hover)]">
        {children}
      </Dropdown.Content>
    </Dropdown.Root>
  )
}
