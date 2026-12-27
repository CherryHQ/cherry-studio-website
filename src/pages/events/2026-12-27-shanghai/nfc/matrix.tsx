// The dot-matrix screen of the event key visual: pictures are lists of dots on a grid, so they can morph and ripple.
import { useEffect, useReducer, useRef } from 'react'

import { YELLOW } from '../lib/tokens'

const WHITE = '#ffffff'

export interface Dot {
  x: number
  y: number
  c?: string
  /** Opacity, 1 when absent. */
  a?: number
}

const SS = 6 // supersampling per dot
const cache = new Map<string, Dot[]>()

/** Paints in dot units and keeps every cell that is at least 45 % covered; yellow paint stays yellow. */
export function picture(key: string, cols: number, rows: number, paint: (g: CanvasRenderingContext2D) => void): Dot[] {
  const hit = cache.get(key)
  if (hit) return hit
  const canvas = document.createElement('canvas')
  canvas.width = cols * SS
  canvas.height = rows * SS
  const g = canvas.getContext('2d', { willReadFrequently: true })
  if (!g) return []
  g.scale(SS, SS)
  g.fillStyle = g.strokeStyle = WHITE
  g.lineCap = g.lineJoin = 'round'
  paint(g)
  const px = g.getImageData(0, 0, canvas.width, canvas.height).data
  const dots: Dot[] = []
  for (let y = 0; y < rows; y++)
    for (let x = 0; x < cols; x++) {
      let a = 0
      let b = 0
      for (let j = 0; j < SS; j++)
        for (let i = 0; i < SS; i++) {
          const o = ((y * SS + j) * canvas.width + x * SS + i) * 4
          a += px[o + 3]
          b += px[o + 2] * (px[o + 3] / 255)
        }
      if (a > 0.45 * 255 * SS * SS) dots.push({ x, y, c: b < a / 2 ? YELLOW : undefined })
    }
  cache.set(key, dots)
  return dots
}

export const move = (dots: Dot[], dx: number, dy: number): Dot[] =>
  dots.map((d) => ({ ...d, x: d.x + dx, y: d.y + dy }))
export const paint = (dots: Dot[], c: string | undefined, a?: number): Dot[] => dots.map((d) => ({ ...d, c, a }))

/** Stable pseudo-random 0…1 for an integer. */
export const rnd = (i: number) => {
  const s = Math.sin(i * 127.1 + 11.7) * 43758.5453
  return s - Math.floor(s)
}

/** Every dot of `a` flies to a dot of `b`, each leaving at its own moment. */
export function morph(a: Dot[], b: Dot[], p: number): Dot[] {
  if (p <= 0) return a
  if (p >= 1) return b
  const byX = (dots: Dot[]) =>
    dots
      .map((d, i) => ({ d, k: d.x + rnd(i) * 9 }))
      .sort((m, n) => m.k - n.k)
      .map((m) => m.d)
  const from = byX(a)
  const to = byX(b)
  const n = Math.max(from.length, to.length)
  return Array.from({ length: n }, (_, i) => {
    const s = from[Math.floor((i / n) * from.length)]
    const e = to[Math.floor((i / n) * to.length)]
    const t = Math.min(1, Math.max(0, (p - rnd(i) * 0.45) / 0.55))
    const q = t * t * (3 - 2 * t)
    return {
      x: Math.round(s.x + (e.x - s.x) * q),
      y: Math.round(s.y + (e.y - s.y) * q),
      c: q > 0.5 ? e.c : s.c
    }
  })
}

/** A ring spreading over the grid from (x, y), like a fingertip's tap. `p` runs 0→1 over `reach` dots. */
export function ripple(x: number, y: number, p: number, reach: number, cols: number, rows: number): Dot[] {
  if (p <= 0 || p >= 1) return []
  const r = p * reach
  const dots: Dot[] = []
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++)
      if (Math.abs(Math.hypot(i - x, j - y) - r) < 1) dots.push({ x: i, y: j, c: YELLOW, a: 1 - p })
  return dots
}

const P = 12 // canvas pixels per dot; CSS scales the canvas to its box

/** Dot colours; `accent` replaces the pictures' yellow. */
export interface Inks {
  unlit: string
  ink: string
  accent: string
}
const ON_BLACK: Inks = { unlit: '#1e1e1d', ink: '#ffffff', accent: YELLOW }

/** The display: an unlit grid with `dots` on top (later ones win), as wide as its box. */
export function Matrix({
  cols,
  rows,
  dots,
  inks = ON_BLACK,
  className
}: {
  cols: number
  rows: number
  dots: Dot[]
  inks?: Inks
  className?: string
}) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const g = ref.current?.getContext('2d')
    if (!g) return
    g.clearRect(0, 0, cols * P, rows * P)
    const dot = (x: number, y: number) => {
      g.moveTo((x + 0.9) * P, (y + 0.5) * P)
      g.arc((x + 0.5) * P, (y + 0.5) * P, P * 0.4, 0, Math.PI * 2)
    }
    g.fillStyle = inks.unlit
    g.beginPath()
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) dot(x, y)
    g.fill()
    for (const d of dots) {
      if (d.x < 0 || d.y < 0 || d.x >= cols || d.y >= rows) continue
      g.globalAlpha = d.a ?? 1
      g.fillStyle = d.c ? inks.accent : inks.ink
      g.beginPath()
      dot(d.x, d.y)
      g.fill()
    }
    g.globalAlpha = 1
  }, [cols, rows, dots, inks])
  return <canvas ref={ref} width={cols * P} height={rows * P} className={`block h-auto ${className ?? 'w-full'}`} />
}

const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches

/** Milliseconds since mount, about 25 times a second. Holds at `rest` for visitors who prefer less motion. */
export function useClock(rest: number) {
  const [, tick] = useReducer((n: number) => n + 1, 0)
  const start = useRef(performance.now())
  useEffect(() => {
    if (still()) return
    const timer = setInterval(tick, 40)
    return () => clearInterval(timer)
  }, [])
  return still() ? rest : performance.now() - start.current
}
