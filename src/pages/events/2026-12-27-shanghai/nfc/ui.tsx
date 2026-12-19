import type { CSSProperties, ReactNode } from 'react'

import { CORAL, FONT_HAN, FONT_MONO, INK, YELLOW } from '../lib/tokens'

/** Light inset bay (the agenda / info module surface). */
export function Bay({ children, style, id }: { children: ReactNode; style?: CSSProperties; id?: string }) {
  return (
    <section
      id={id}
      style={{
        borderRadius: 18,
        padding: '18px 16px',
        background: 'linear-gradient(180deg, rgb(0 0 0 / 0.06), rgb(0 0 0 / 0.025))',
        boxShadow: 'inset 0 2px 6px rgb(0 0 0 / 0.16), 0 1px 0 rgb(255 255 255 / 0.9)',
        ...style
      }}>
      {children}
    </section>
  )
}

/** Engraved mono label with an optional index, e.g. 「02 · AGENDA · 议程」. */
export function Label({
  index,
  children,
  dark,
  right
}: {
  index?: string
  children: ReactNode
  dark?: boolean
  right?: ReactNode
}) {
  return (
    <div
      className="flex items-center justify-between"
      style={{
        fontFamily: FONT_MONO,
        fontSize: 11,
        fontWeight: 600,
        letterSpacing: '0.16em',
        textTransform: 'uppercase',
        color: dark ? '#8d8d88' : '#4a4a46',
        textShadow: dark ? undefined : '0 1px 0 rgb(255 255 255 / 0.85)',
        marginBottom: 12
      }}>
      <span className="flex items-center" style={{ gap: 8 }}>
        {index && <span style={{ color: dark ? YELLOW : CORAL }}>{index}</span>}
        {children}
      </span>
      {right}
    </div>
  )
}

export function H2({ children, dark }: { children: ReactNode; dark?: boolean }) {
  return (
    <h2
      style={{
        fontFamily: FONT_HAN,
        fontSize: 21,
        fontWeight: 800,
        lineHeight: 1.3,
        color: dark ? '#f2f2f0' : INK,
        margin: '0 0 10px'
      }}>
      {children}
    </h2>
  )
}

/** Text input / textarea surface. */
export const FIELD = {
  width: '100%',
  borderRadius: 12,
  border: '1px solid rgb(0 0 0 / 0.16)',
  background: 'rgb(255 255 255 / 0.78)',
  boxShadow: 'inset 0 1px 3px rgb(0 0 0 / 0.1)',
  padding: '11px 12px',
  fontFamily: FONT_HAN,
  fontSize: 15,
  color: INK,
  outline: 'none'
} as const

/** The voucher's scan sweep and redeem stamp (EventKeyframes covers rise, blink and shake). */
export function NfcKeyframes() {
  return (
    <style>{`
      @keyframes nfc-sweep { from { transform: translateX(-60%); } to { transform: translateX(160%); } }
      @keyframes nfc-stamp {
        0% { opacity: 0; transform: translate(-50%, -50%) scale(2.6) rotate(-4deg); }
        55% { opacity: 1; transform: translate(-50%, -50%) scale(0.92) rotate(-14deg); }
        75% { transform: translate(-50%, -50%) scale(1.04) rotate(-12deg); }
        100% { opacity: 1; transform: translate(-50%, -50%) scale(1) rotate(-12deg); }
      }
      @keyframes nfc-thud { 0%,100% { transform: none; } 30% { transform: translateY(3px) scale(0.995); } }
    `}</style>
  )
}
