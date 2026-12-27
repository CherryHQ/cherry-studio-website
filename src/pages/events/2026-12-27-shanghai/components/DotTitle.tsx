import { type ReactNode, useEffect, useState } from 'react'

import { DIM, SNOW, YELLOW } from '../lib/tokens'
import { Dots, type Pt } from './PixelHan'

const TITLE = 'LOCAL AI, RUN WILD.'
const TITLE_ROWS = ['LOCAL AI,', 'RUN WILD.']

// Classic 5×7 dot-matrix glyphs ("1" = lit), only the characters the event pages use.
const GLYPHS: Record<string, string[]> = {
  A: ['01110', '10001', '10001', '11111', '10001', '10001', '10001'],
  C: ['01110', '10001', '10000', '10000', '10000', '10001', '01110'],
  D: ['11110', '10001', '10001', '10001', '10001', '10001', '11110'],
  E: ['11111', '10000', '10000', '11110', '10000', '10000', '11111'],
  H: ['10001', '10001', '10001', '11111', '10001', '10001', '10001'],
  I: ['01110', '00100', '00100', '00100', '00100', '00100', '01110'],
  L: ['10000', '10000', '10000', '10000', '10000', '10000', '11111'],
  M: ['10001', '11011', '10101', '10101', '10001', '10001', '10001'],
  N: ['10001', '10001', '11001', '10101', '10011', '10001', '10001'],
  O: ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
  R: ['11110', '10001', '10001', '11110', '10100', '10010', '10001'],
  U: ['10001', '10001', '10001', '10001', '10001', '10001', '01110'],
  W: ['10001', '10001', '10001', '10101', '10101', '10101', '01010'],
  ',': ['00000', '00000', '00000', '00000', '01100', '00100', '01000'],
  '.': ['00000', '00000', '00000', '00000', '00000', '01100', '01100'],
  ' ': ['00000', '00000', '00000', '00000', '00000', '00000', '00000']
}

const columns = (text: string) => [...text].length * 6 - 1
const litColor = (char: string) => (char === '.' || char === ',' ? YELLOW : SNOW)

/**
 * 「LOCAL AI, RUN WILD.」 on the 5×7 matrix, spanning exactly `width`; punctuation lit yellow.
 * `split` breaks it after the comma into two rows. `still` draws the settled frame (exported images).
 */
export function DotTitle({ width, still, split }: { width: number; still?: boolean; split?: boolean }) {
  const rows = split ? TITLE_ROWS : [TITLE]
  const pitch = width / Math.max(...rows.map(columns))
  return (
    <div className="flex flex-col" style={{ gap: pitch * 1.6 }}>
      {rows.map((row) => (
        <DotText key={row} text={row} pitch={pitch} still={still} />
      ))}
    </div>
  )
}

/** One row of dot-matrix text (only the glyphs above); otherwise the dots switch on column by column. */
export function DotText({ text, pitch, still }: { text: string; pitch: number; still?: boolean }) {
  return still ? <StaticDots text={text} pitch={pitch} /> : <SweepDots text={text} pitch={pitch} />
}

function SweepDots({ text, pitch }: { text: string; pitch: number }) {
  const chars = [...text]
  const [on, setOn] = useState(false)
  const [settled, setSettled] = useState(false)
  useEffect(() => {
    const start = setTimeout(() => setOn(true), 0)
    const settle = setTimeout(() => setSettled(true), chars.length * 6 * 14 + 400)
    return () => {
      clearTimeout(start)
      clearTimeout(settle)
    }
  }, [])

  const dots: ReactNode[] = []
  chars.forEach((char, ci) => {
    const glyph = GLYPHS[char]
    for (let row = 0; row < 7; row++)
      for (let col = 0; col < 5; col++) {
        const shown = glyph[row][col] === '1' && on
        dots.push(
          <circle
            key={`${ci}-${row}-${col}`}
            cx={(ci * 6 + col) * pitch + pitch / 2}
            cy={row * pitch + pitch / 2}
            r={pitch * 0.4}
            fill={shown ? litColor(char) : DIM}
            style={{
              transitionProperty: 'fill',
              transitionDuration: settled ? '90ms' : '60ms',
              transitionTimingFunction: 'linear',
              transitionDelay: settled ? '0ms' : `${(ci * 6 + col) * 14 + row * 4}ms`
            }}
          />
        )
      }
  })
  return (
    <svg
      width={columns(text) * pitch}
      height={7 * pitch}
      viewBox={`0 0 ${columns(text) * pitch} ${7 * pitch}`}
      className="block overflow-visible"
      role="img"
      aria-label={text}>
      {dots}
    </svg>
  )
}

/** The sweep's end frame, drawn as one path per colour. */
function StaticDots({ text, pitch }: { text: string; pitch: number }) {
  const groups = new Map<string, Pt[]>()
  const unlit: Pt[] = []
  ;[...text].forEach((char, ci) => {
    const glyph = GLYPHS[char]
    const lit = litColor(char)
    for (let row = 0; row < 7; row++)
      for (let col = 0; col < 5; col++) {
        const p: Pt = [(ci * 6 + col) * pitch + pitch / 2, row * pitch + pitch / 2]
        if (glyph[row][col] === '1') groups.set(lit, [...(groups.get(lit) ?? []), p])
        else unlit.push(p)
      }
  })
  return (
    <svg
      width={columns(text) * pitch}
      height={7 * pitch}
      viewBox={`0 0 ${columns(text) * pitch} ${7 * pitch}`}
      className="block overflow-visible"
      role="img"
      aria-label={text}>
      <Dots points={unlit} r={pitch * 0.4} color={DIM} />
      {[...groups].map(([c, pts]) => (
        <Dots key={c} points={pts} r={pitch * 0.4} color={c} />
      ))}
    </svg>
  )
}
