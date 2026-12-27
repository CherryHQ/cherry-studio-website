import type { ReactNode } from 'react'

import { cn } from '@/lib/utils'
import { HOME_INSET, STATUS_BAR_HEIGHT } from './PhoneFrame'
import { tone } from './tokens'

type Props = {
  panel?: boolean
  header?: ReactNode
  children: ReactNode
  bottom?: ReactNode
  tabBar?: ReactNode
  sheetHeight?: number
  className?: string
}

/** Keep app content between the two system insets, including when presented as a sheet. */
export function MobileScreenShell({ panel, header, children, bottom, tabBar, sheetHeight, className }: Props) {
  // The two enlarged tool panels keep native-size buttons for pointer and keyboard input.
  if (panel)
    return (
      <div
        data-demo-panel=""
        className={cn(
          'flex w-[min(92%,31.56em)] flex-col gap-3 rounded-[1.125em] border px-[1.375em] py-[1.25em] text-[clamp(13px,2.548cqw,16px)] shadow-[0_0.56em_1.69em_#1c172b1a]',
          tone.foreground,
          tone.border,
          tone.card
        )}>
        <div className="flex items-center gap-2.5 text-[1.125em] font-medium">{header}</div>
        <div className="space-y-1">{children}</div>
        {bottom}
      </div>
    )
  return (
    <div
      className={cn('flex h-full flex-col justify-end', sheetHeight && 'bg-black/35')}
      style={{ paddingTop: STATUS_BAR_HEIGHT }}>
      <div
        className={cn(
          'flex min-h-0 flex-col px-4',
          sheetHeight ? cn('rounded-t-[32px]', tone.sheet) : cn('flex-1', tone.background),
          className
        )}
        style={{ height: sheetHeight, paddingBottom: tabBar ? 0 : HOME_INSET }}>
        {sheetHeight && (
          <div className="mx-auto mt-3 mb-1.5 h-1 w-9 shrink-0 rounded-full bg-black/20 group-data-[dark=true]/site:bg-white/20" />
        )}
        {header && <div className="flex h-14 shrink-0 items-center gap-2">{header}</div>}
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden">{children}</div>
        {bottom && <div className={cn('shrink-0', !sheetHeight && 'pt-3')}>{bottom}</div>}
        {tabBar}
      </div>
    </div>
  )
}
