import { type CSSProperties, type ReactNode, useId } from 'react'

import { FONT_DISPLAY, FONT_HAN, FONT_MONO, GREEN } from '../lib/tokens'
import { Lockup } from './logos'

/** CS-01 device finish: the aluminium (light) or anodised (dark) plate and the colours engraved on it. */
export interface Theme {
  /** The light colour (LEDs, badge legends). */
  accent: string
  dark: boolean
  plate: string
  ink: string
  sub: string
  faint: string
  rule: string
}

/** Fine anisotropic brushed aluminium: two horizontal line periods + a soft top-down light falloff + a faint specular band. */
export const ALU_PLATE = [
  'linear-gradient(104deg, transparent 18%, rgb(255 255 255 / 0.28) 34%, transparent 52%)',
  'repeating-linear-gradient(0deg, rgb(255 255 255 / 0.16) 0 1px, transparent 1px 3px)',
  'repeating-linear-gradient(0deg, rgb(0 0 0 / 0.028) 0 1px, transparent 1px 7px)',
  'repeating-linear-gradient(0deg, rgb(0 0 0 / 0.02) 0 2px, transparent 2px 13px)',
  'linear-gradient(180deg, #f3f3ef 0%, #e7e7e2 38%, #dcdcd6 100%)'
].join(', ')

const DARK_PLATE = [
  'linear-gradient(104deg, transparent 18%, rgb(255 255 255 / 0.05) 34%, transparent 52%)',
  'repeating-linear-gradient(0deg, rgb(255 255 255 / 0.03) 0 1px, transparent 1px 3px)',
  'repeating-linear-gradient(0deg, rgb(0 0 0 / 0.08) 0 1px, transparent 1px 7px)',
  'linear-gradient(180deg, #262625 0%, #1b1b1a 55%, #131312 100%)'
].join(', ')

export const lightTheme = (accent: string): Theme => ({
  accent,
  dark: false,
  plate: ALU_PLATE,
  ink: '#151515',
  sub: '#4a4a46',
  faint: '#8a8a84',
  rule: 'rgb(0 0 0 / 0.14)'
})

export const darkTheme = (accent: string): Theme => ({
  accent,
  dark: true,
  plate: DARK_PLATE,
  ink: '#f2f2f0',
  sub: '#b9b9b4',
  faint: '#7c7c78',
  rule: 'rgb(255 255 255 / 0.14)'
})

/** Engraved-on-aluminium text shadow (a light lip under dark ink); a faint drop on the dark plate. */
export const engraved = (dark: boolean): CSSProperties =>
  dark
    ? { textShadow: '0 -1px 0 rgb(0 0 0 / 0.6)' }
    : { textShadow: '0 1px 0 rgb(255 255 255 / 0.85), 0 -1px 0 rgb(0 0 0 / 0.08)' }

/** Laser-etched mono label that works on both plate finishes. */
export function Etch({
  dark = false,
  children,
  size = 18,
  style
}: {
  dark?: boolean
  children: ReactNode
  size?: number
  style?: CSSProperties
}) {
  return (
    <span
      style={{
        fontFamily: FONT_MONO,
        fontSize: size,
        fontWeight: 600,
        letterSpacing: '0.18em',
        textTransform: 'uppercase',
        color: dark ? '#9a9a95' : '#4a4a46',
        whiteSpace: 'nowrap',
        ...engraved(dark),
        ...style
      }}>
      {children}
    </span>
  )
}

/** Phillips-head screw: domed radial head, cross recess with shadowed slots, seated in a countersink. */
export function Screw({ size, rotate = 20, style }: { size: number; rotate?: number; style?: CSSProperties }) {
  return (
    <span
      aria-hidden="true"
      className="absolute grid place-items-center rounded-full"
      style={{
        width: size,
        height: size,
        background: 'radial-gradient(circle at 34% 30%, #ffffff 0%, #d9d9d3 30%, #9d9d96 72%, #7b7b74 100%)',
        boxShadow:
          '0 0 0 2px rgb(0 0 0 / 0.12), 0 1px 1px 2px rgb(255 255 255 / 0.55), inset 0 -2px 2px rgb(0 0 0 / 0.28)',
        ...style
      }}>
      <svg width={size * 0.62} height={size * 0.62} viewBox="0 0 10 10" style={{ transform: `rotate(${rotate}deg)` }}>
        <path d="M4.1 0.6h1.8v3.5h3.5v1.8H5.9v3.5H4.1V5.9H0.6V4.1h3.5z" fill="#55554f" />
        <path d="M4.1 0.6h1.8v0.7H4.1zM0.6 4.1h3.5v0.7H0.6z" fill="#2f2f2b" />
      </svg>
    </span>
  )
}

/** The faceplate: brushed grain, light falloff, bevelled edge, four seated screws. */
export function Plate({ theme, w, h, children }: { theme: Theme; w: number; h: number; children: ReactNode }) {
  const screw = Math.round(Math.min(w, h) * 0.018) + 8
  const inset = Math.round(screw * 0.95)
  return (
    <div
      className="relative overflow-hidden"
      style={{
        width: w,
        height: h,
        background: theme.plate,
        color: theme.ink,
        fontFamily: FONT_HAN,
        boxShadow: theme.dark
          ? 'inset 1px 1px 0 rgb(255 255 255 / 0.12), inset -1px -1px 0 rgb(0 0 0 / 0.6), inset 0 0 0 3px rgb(0 0 0 / 0.25)'
          : 'inset 1px 1px 0 rgb(255 255 255 / 0.95), inset -1px -1px 0 rgb(0 0 0 / 0.22), inset 0 0 0 3px rgb(0 0 0 / 0.04)'
      }}>
      <Screw size={screw} rotate={18} style={{ left: inset, top: inset }} />
      <Screw size={screw} rotate={-27} style={{ right: inset, top: inset }} />
      <Screw size={screw} rotate={61} style={{ left: inset, bottom: inset }} />
      <Screw size={screw} rotate={5} style={{ right: inset, bottom: inset }} />
      {children}
    </div>
  )
}

/** Darken a #rrggbb colour. */
const shade = (hex: string, f: number) => {
  const n = parseInt(hex.slice(1), 16)
  const c = (v: number) =>
    Math.min(255, Math.round(v * f))
      .toString(16)
      .padStart(2, '0')
  return `#${c((n >> 16) & 255)}${c((n >> 8) & 255)}${c(n & 255)}`
}

/** Domed indicator LED: radial body, specular pip, tight same-colour halo when lit; ghosted dark when off. */
export function Led({ on, color, size = 14 }: { on: boolean; color: string; size?: number }) {
  const id = `led-${useId().replace(/\W/g, '')}`
  const stops: [number, string][] = on
    ? [
        [0, '#ffffff'],
        [0.38, color],
        [0.62, color],
        [1, shade(color, 0.65)]
      ]
    : [
        [0, '#8c8c86'],
        [0.55, '#4a4a46'],
        [1, '#2a2a28']
      ]
  return (
    <span
      aria-hidden="true"
      className="relative inline-block shrink-0 rounded-full"
      style={{
        width: size,
        height: size,
        boxShadow: on
          ? `0 0 0 1.5px rgb(0 0 0 / 0.55), 0 0 2px 1px ${color}`
          : '0 0 0 1.5px rgb(0 0 0 / 0.5), inset 0 1px 2px rgb(0 0 0 / 0.6)'
      }}>
      <svg width={size} height={size} viewBox="0 0 1 1" style={{ display: 'block' }}>
        <defs>
          {/* CSS "circle at 38% 34%" sizes to the farthest corner: √(0.62² + 0.66²) ≈ 0.9055 of the box. */}
          <radialGradient id={id} cx="0.38" cy="0.34" r="0.9055" gradientUnits="userSpaceOnUse">
            {stops.map(([o, c]) => (
              <stop key={o} offset={o} stopColor={c} />
            ))}
          </radialGradient>
        </defs>
        <circle cx="0.5" cy="0.5" r="0.5" fill={`url(#${id})`} />
      </svg>
    </span>
  )
}

/** Model line + LEDs + the edition badge. */
export function TopBar({ theme, edition, sub }: { theme: Theme; edition: string; sub: string }) {
  return (
    <div className="flex items-center justify-between" style={{ height: 64 }}>
      <div className="flex flex-col" style={{ gap: 6 }}>
        <span
          style={{
            fontFamily: FONT_DISPLAY,
            fontWeight: 700,
            fontSize: 30,
            letterSpacing: '0.02em',
            color: theme.ink,
            ...engraved(theme.dark)
          }}>
          CS-01
        </span>
        <Etch dark={theme.dark} size={15}>
          {sub}
        </Etch>
      </div>
      <div className="flex items-center" style={{ gap: 20 }}>
        <div className="flex items-center" style={{ gap: 12 }}>
          <Led on color={theme.accent} size={16} />
          <Led on color={GREEN} size={16} />
          <Led on={false} color="#000" size={16} />
        </div>
        <Badge theme={theme} size={20}>
          {edition}
        </Badge>
      </div>
    </div>
  )
}

/** Black enamel badge with the accent as its legend (the accent is a light, only ever lit on black). */
export function Badge({ theme, size, children }: { theme: Theme; size: number; children: ReactNode }) {
  return (
    <span
      style={{
        background: 'linear-gradient(180deg, #2a2a28 0%, #121211 100%)',
        color: theme.accent,
        fontFamily: FONT_MONO,
        fontWeight: 700,
        fontSize: size,
        letterSpacing: '0.16em',
        padding: `${size * 0.6}px ${size * 0.9}px`,
        borderRadius: 7,
        boxShadow:
          'inset 0 1px 0 rgb(255 255 255 / 0.16), inset 0 -2px 0 rgb(0 0 0 / 0.18), 0 0 0 1px #000, 0 2px 3px rgb(0 0 0 / 0.18)',
        whiteSpace: 'nowrap'
      }}>
      {children}
    </span>
  )
}

/** Black recessed display glass. */
export function Screen({ children, style, theme }: { children: ReactNode; style?: CSSProperties; theme: Theme }) {
  return (
    <div
      className="relative overflow-hidden"
      style={{
        background: 'linear-gradient(180deg, #101010 0%, #070707 100%)',
        borderRadius: 26,
        boxShadow: theme.dark
          ? '0 0 0 2px #050505, 0 0 0 5px #2a2a28, 0 0 0 6px rgb(255 255 255 / 0.08), inset 0 6px 16px rgb(0 0 0 / 0.8)'
          : '0 0 0 2px #050505, 0 0 0 6px #c9c9c3, 0 0 0 7px rgb(0 0 0 / 0.18), 0 10px 22px -10px rgb(0 0 0 / 0.45), inset 0 6px 16px rgb(0 0 0 / 0.8)',
        ...style
      }}>
      {children}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          borderRadius: 26,
          background:
            'linear-gradient(160deg, rgb(255 255 255 / 0.07) 0%, rgb(255 255 255 / 0.02) 28%, transparent 29%)'
        }}
      />
    </div>
  )
}

/** Mono status line on the black screen: red dot + left text, optional right text. */
export function ScreenHeader({ left, right, size = 20 }: { left: string; right?: string; size?: number }) {
  return (
    <div
      className="flex items-center justify-between"
      style={{ fontFamily: FONT_MONO, fontSize: size, lineHeight: 1.4, letterSpacing: '0.12em', color: '#8d8d88' }}>
      <span className="flex items-center" style={{ gap: 12, whiteSpace: 'nowrap' }}>
        <span
          style={{
            width: size * 0.55,
            height: size * 0.55,
            borderRadius: 99,
            background: '#ff4a1c',
            display: 'inline-block'
          }}
        />
        {left}
      </span>
      {right && <span style={{ whiteSpace: 'nowrap' }}>{right}</span>}
    </div>
  )
}

const SEGMENTS: Record<string, string> = {
  '0': 'abcdef',
  '1': 'bc',
  '2': 'abged',
  '3': 'abgcd',
  '4': 'fgbc',
  '5': 'afgcd',
  '6': 'afgedc',
  '7': 'abc',
  '8': 'abcdefg',
  '9': 'abcfgd'
}
const SEG_PATHS: Record<string, string> = {
  a: 'M12 4 L50 4 L44 12 L18 12 Z',
  b: 'M52 6 L52 48 L46 44 L46 14 Z',
  c: 'M52 52 L52 94 L46 86 L46 56 Z',
  d: 'M12 96 L50 96 L44 88 L18 88 Z',
  e: 'M8 52 L8 94 L14 86 L14 56 Z',
  f: 'M8 6 L8 48 L14 44 L14 14 Z',
  g: 'M10 50 L16 45 L44 45 L50 50 L44 55 L16 55 Z'
}

/**
 * Seven-segment digits, '.' and ':' (blinking with `blinkColon`, via EventKeyframes' `ev-blink`): unlit segments
 * ghosted, lit segments with a hairline same-colour halo.
 */
export function Seg7({
  text,
  height,
  color,
  blinkColon
}: {
  text: string
  height: number
  color: string
  blinkColon?: boolean
}) {
  return (
    <span role="img" className="inline-flex items-center" style={{ gap: height * 0.08 }} aria-label={text}>
      {[...text].map((ch, i) =>
        ch === ':' ? (
          <svg
            key={i}
            width={height * 0.2}
            height={height}
            viewBox="0 0 20 100"
            className={blinkColon ? 'ev-blink' : undefined}>
            <circle cx="10" cy="32" r="5" fill={color} stroke={color} strokeOpacity="0.35" strokeWidth="3" />
            <circle cx="10" cy="68" r="5" fill={color} stroke={color} strokeOpacity="0.35" strokeWidth="3" />
          </svg>
        ) : ch === '.' ? (
          <svg key={i} width={height * 0.14} height={height} viewBox="0 0 14 100">
            <circle cx="7" cy="92" r="6" fill={color} stroke={color} strokeOpacity="0.35" strokeWidth="3" />
          </svg>
        ) : (
          <svg
            key={i}
            width={height * 0.6}
            height={height}
            viewBox="0 0 60 100"
            style={{ transform: 'skewX(-6deg)', overflow: 'visible' }}>
            {Object.entries(SEG_PATHS).map(([seg, d]) => {
              const lit = (SEGMENTS[ch] ?? '').includes(seg)
              return (
                <path
                  key={seg}
                  d={d}
                  fill={lit ? color : 'rgb(255 255 255 / 0.07)'}
                  stroke={lit ? color : 'none'}
                  strokeOpacity={0.35}
                  strokeWidth={3}
                  strokeLinejoin="round"
                />
              )
            })}
          </svg>
        )
      )}
    </span>
  )
}

/** Deterministic barcode from a string — decorative serial strip. */
function Barcode({ value, height, color }: { value: string; height: number; color: string }) {
  let seed = 0
  for (const ch of value) seed = (seed * 31 + ch.charCodeAt(0)) >>> 0
  const bars: number[] = []
  for (let i = 0; i < 40; i++) {
    seed = (seed * 1103515245 + 12345) >>> 0
    bars.push(1 + (seed % 4))
  }
  let x = 0
  return (
    <svg height={height} width={bars.reduce((a, b) => a + b * 2, 0)} aria-hidden="true">
      {bars.map((b, i) => {
        const rect = i % 2 === 0 ? <rect key={i} x={x} y={0} width={b} height={height} fill={color} /> : null
        x += b * 2
        return rect
      })}
    </svg>
  )
}

/** Serial strip + barcode on the left, the Cherry Studio × AMD lockup on the right. */
export function Footer({ theme, serial }: { theme: Theme; serial: string }) {
  return (
    <div
      className="flex items-center justify-between"
      style={{
        borderTop: `2px solid ${theme.rule}`,
        boxShadow: theme.dark ? undefined : '0 -1px 0 rgb(255 255 255 / 0.8)',
        padding: '22px 30px 0'
      }}>
      <div className="flex items-end" style={{ gap: 18 }}>
        <Barcode value={`cs01-${serial}`} height={38} color={theme.ink} />
        <Etch dark={theme.dark} size={15}>
          S/N 2026-1227-{serial}
        </Etch>
      </div>
      {/* The inline wrapper's line box sets the footer height the layout was tuned for. */}
      <span>
        <Lockup height={35} dark={theme.dark} />
      </span>
    </div>
  )
}
