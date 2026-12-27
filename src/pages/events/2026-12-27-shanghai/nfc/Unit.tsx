// The CS-01 unit of the event key visual, filling the phone: brushed metal, screws, one black glass, and the channel keys.
import type { ReactNode } from 'react'

import { Etch, Screw, Seg7 } from '../components/hardware'
import { Lockup } from '../components/logos'
import { FONT_HAN, YELLOW } from '../lib/tokens'

export const METAL = [
  'linear-gradient(100deg, transparent 30%, rgb(255 255 255 / 0.45) 52%, transparent 74%)',
  'repeating-linear-gradient(0deg, rgb(255 255 255 / 0.28) 0 1px, rgb(0 0 0 / 0.018) 1px 2px, transparent 2px 4px)',
  'linear-gradient(180deg, #f1f2ec 0%, #dcddd7 100%)'
].join(', ')
/** Black window seated in the metal: a dark lip, the bezel, and a light edge below it. */
export const SEAT =
  '0 0 0 2px #050505, 0 0 0 6px #c6c7c0, 0 0 0 7px rgb(0 0 0 / 0.14), 0 2px 0 7px rgb(255 255 255 / 0.8)'

export interface Channel {
  id: string
  label: string
  /** A small light on the key: something is waiting there. */
  light?: boolean
}

export function Unit({
  clock,
  channels,
  current,
  onSwitch,
  children
}: {
  clock: string
  channels: Channel[]
  current: string
  onSwitch: (id: string) => void
  children: ReactNode
}) {
  return (
    <div
      className="mx-auto flex min-h-[100dvh] max-w-[430px] flex-col text-[#151514]"
      style={{ background: METAL, fontFamily: FONT_HAN }}>
      <header className="relative flex h-[60px] shrink-0 items-center justify-between px-[33px] pt-1">
        <Screw size={11} rotate={22} style={{ left: 9, top: 9 }} />
        <Screw size={11} rotate={-35} style={{ right: 9, top: 9 }} />
        <Lockup height={14} />
        <span
          className="grid place-items-center rounded-[9px] px-2.5 py-1.5"
          style={{ background: 'linear-gradient(180deg, #131312, #0a0a09)', boxShadow: SEAT }}>
          <Seg7 text={clock} height={20} color={YELLOW} />
        </span>
      </header>

      <main
        className="relative mx-[15px] mt-2 mb-4 flex flex-1 flex-col overflow-hidden rounded-[26px] bg-[#090909] px-[18px] pt-3 pb-6 text-white"
        style={{ boxShadow: SEAT }}>
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[420px]"
          style={{
            background:
              'linear-gradient(157deg, rgb(255 255 255 / 0.1) 0%, rgb(255 255 255 / 0.04) 34%, transparent 34.3%)'
          }}
        />
        <div className="relative flex flex-1 flex-col">{children}</div>
      </main>

      <nav
        aria-label="切换"
        className="sticky bottom-0 z-10 shrink-0 px-[15px] pt-2.5"
        style={{ background: METAL, paddingBottom: 'max(8px, env(safe-area-inset-bottom))' }}>
        <div className="flex rounded-[17px] bg-[#0b0b0a] p-[5px]" style={{ boxShadow: SEAT }}>
          {channels.map((c) => {
            const on = c.id === current
            return (
              <button
                key={c.id}
                type="button"
                aria-current={on ? 'page' : undefined}
                onClick={() => onSwitch(c.id)}
                className={`relative h-[46px] min-w-0 flex-1 cursor-pointer rounded-[12px] border-0 p-0 text-[15px] whitespace-nowrap transition-colors duration-150 [-webkit-tap-highlight-color:transparent] ${
                  on ? 'bg-[#ffd400] font-bold text-[#151514]' : 'bg-transparent font-medium text-[#d6d6d0]'
                }`}>
                {c.label}
                {c.light && !on && (
                  <span className="ev-blink absolute top-2 right-2 block size-[6px] rounded-full bg-[#ffd400]" />
                )}
              </button>
            )
          })}
        </div>
        <div className="relative mt-3 flex h-[14px] items-center justify-center">
          <Screw size={11} rotate={-28} style={{ left: -6, top: 1 }} />
          <Etch size={9}>CS-01 · Local AI Unit · Developer Day</Etch>
          <Screw size={11} rotate={8} style={{ right: -6, top: 1 }} />
        </div>
      </nav>
    </div>
  )
}
