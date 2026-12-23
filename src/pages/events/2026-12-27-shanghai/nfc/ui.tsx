import type { CSSProperties, ReactNode } from 'react'

import { PRESSABLE } from '../components/ui'
import { CORAL, FONT_HAN, FONT_MONO, INK, YELLOW } from '../lib/tokens'

/** Light inset bay (the agenda / info module surface). */
export function Bay({
  children,
  style,
  id,
  className
}: {
  children: ReactNode
  style?: CSSProperties
  id?: string
  className?: string
}) {
  return (
    <section
      id={id}
      className={className}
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

/** Option button: aluminium, black with a yellow legend when picked. `big` fills its grid cell. */
export function Chip({
  on,
  onClick,
  children,
  big
}: {
  on: boolean
  onClick: () => void
  children: ReactNode
  big?: boolean
}) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={PRESSABLE}
      style={{
        minHeight: big ? 50 : 40,
        padding: big ? '0 6px' : '0 14px',
        borderRadius: big ? 12 : 10,
        border: 0,
        fontFamily: FONT_HAN,
        fontSize: big ? 16 : 14,
        fontWeight: on ? 700 : 500,
        color: on ? YELLOW : INK,
        background: on ? 'linear-gradient(180deg, #2c2c2a, #141413)' : 'linear-gradient(180deg, #fbfbf8, #e2e2dc)',
        boxShadow: on ? '0 0 0 1px #000, 0 2px 0 #000' : '0 0 0 1px rgb(0 0 0 / 0.2), 0 2px 0 #b5b5ae',
        cursor: 'pointer'
      }}>
      {children}
    </button>
  )
}
