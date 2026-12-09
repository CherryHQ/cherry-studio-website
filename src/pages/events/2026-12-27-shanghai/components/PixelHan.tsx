import { useEffect, useState } from 'react'

import unifontUrl from '../assets/unifont-16-gb2312.woff2?url'

/**
 * Chinese on the dot matrix: GNU Unifont 16×16 drawn at its native size, one dot per font pixel, with "smart" bold
 * (only where it can't close a 1-px gap). OFL: see assets/unifont-OFL.txt; the woff2 keeps its copyright and licence
 * name records.
 */
const FONT = { family: 'CS Unifont 16', url: unifontUrl, em: 16 }

let fontLoad: Promise<void> | null = null
function ensureFont() {
  fontLoad ??= new FontFace(FONT.family, `url(${FONT.url})`).load().then((f) => {
    document.fonts.add(f)
  })
  return fontLoad
}

interface Bitmap {
  cols: number
  rows: number
  /** Row-major, per pixel: 0 = off, else 1 + line index. */
  cells: Uint8Array
  /** Characters the pixel font doesn't have. */
  missing: string[]
}

/** Rasterise lines at the font's native size and threshold alpha > 50 %; also report glyphs missing from the font. */
function rasterise(lines: string[], lineGap: number): Bitmap {
  const em = FONT.em
  const measure = document.createElement('canvas').getContext('2d')!
  measure.font = `${em}px "${FONT.family}"`
  const widths = lines.map((l) => Math.ceil(measure.measureText(l).width))
  const cols = Math.max(1, ...widths) + 1
  const rows = lines.length * em + (lines.length - 1) * lineGap
  const canvas = document.createElement('canvas')
  canvas.width = cols
  canvas.height = rows
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!
  ctx.imageSmoothingEnabled = false
  ctx.font = `${em}px "${FONT.family}"`
  ctx.textBaseline = 'top'
  for (const [i, l] of lines.entries()) ctx.fillText(l, 0, i * (em + lineGap))
  const px = ctx.getImageData(0, 0, cols, rows).data
  const cells = new Uint8Array(cols * rows)
  for (let y = 0; y < rows; y++)
    for (let x = 0; x < cols; x++)
      if (px[(y * cols + x) * 4 + 3] > 127) cells[y * cols + x] = 1 + Math.floor(y / (em + lineGap))
  const src = cells.slice()
  const at = (x: number, y: number) => (x >= 0 && x < cols && y >= 0 && y < rows ? src[y * cols + x] : 0)
  for (let y = 0; y < rows; y++)
    for (let x = 1; x < cols; x++) {
      if (src[y * cols + x] || !src[y * cols + x - 1]) continue
      // Never fill a 1-px gap, and never touch a vertical neighbour's stroke that isn't already part of this one,
      // so dense glyphs like 端 keep their counters open.
      if (at(x + 1, y)) continue
      const joinsAbove = at(x, y - 1) && !at(x - 1, y - 1)
      const joinsBelow = at(x, y + 1) && !at(x - 1, y + 1)
      if (joinsAbove || joinsBelow) continue
      cells[y * cols + x] = src[y * cols + x - 1]
    }

  // A glyph is missing if it renders differently with two unlike fallbacks behind the pixel font.
  const probe = (ch: string, fallback: string) => {
    const c = document.createElement('canvas')
    c.width = em * 2
    c.height = em * 2
    const g = c.getContext('2d')!
    g.font = `${em}px "${FONT.family}", ${fallback}`
    g.textBaseline = 'top'
    g.fillText(ch, 0, 0)
    return Array.from(g.getImageData(0, 0, em * 2, em * 2).data.filter((_, i) => i % 4 === 3)).join(',')
  }
  const missing = [...new Set(lines.join(''))].filter(
    (ch) => ch.trim() && probe(ch, 'serif') !== probe(ch, 'monospace')
  )
  return { cols, rows, cells, missing }
}

function usePixelBitmap(lines: string[], lineGap = 2) {
  const key = `${lineGap}|${lines.join('\n')}`
  const [bitmap, setBitmap] = useState<{ key: string; bmp: Bitmap } | null>(null)
  useEffect(() => {
    let alive = true
    void ensureFont()
      .then(() => document.fonts.load(`${FONT.em}px "${FONT.family}"`, lines.join('')))
      .then(() => {
        if (alive) setBitmap({ key, bmp: rasterise(lines, lineGap) })
      })
    return () => {
      alive = false
    }
  }, [key])
  return bitmap?.key === key ? bitmap.bmp : null
}

/** Pixel-font em (rows per line). */
export const PIXEL_EM = FONT.em

/** Estimated pixel-grid columns for a line plus the bold column (monospaced: CJK = em, ASCII = em / 2). */
export const gridCols = (line: string) =>
  [...line].reduce((n, ch) => n + (/[\x20-\x7e]/.test(ch) ? 0.5 : 1), 0) * FONT.em + 1

/** Glyphs the pixel font lacks for these lines (callers fall back to vector type); null while loading. */
export function useMissingGlyphs(lines: string[]) {
  return usePixelBitmap(lines)?.missing ?? null
}

interface PixelHanProps {
  lines: string[]
  /** Dot pitch in px (one font pixel). */
  pitch: number
  color: string
  /** Unlit matrix dots. */
  dim: string
  /** Colour for specific characters, e.g. the closing 「。」 in the accent. */
  tint?: (char: string) => string | undefined
  lineGap?: number
  /** Total matrix columns; the text is centred on a panel this wide (defaults to the text's own width). */
  panelCols?: number
}

/** Pixel-font text rendered as round LED dots (lit centre, faint unlit matrix), one dot per font pixel. */
export function PixelHan({ lines, pitch, color, dim, tint, lineGap = 2, panelCols }: PixelHanProps) {
  const bmp = usePixelBitmap(lines, lineGap)
  if (!bmp) return <div style={{ height: (lines.length * FONT.em + (lines.length - 1) * lineGap) * pitch }} />

  // Per-character tint: find which columns each tinted character occupies (monospaced font: CJK = em, Latin = em / 2).
  const tinted: { line: number; from: number; to: number; color: string }[] = []
  if (tint) {
    const measure = document.createElement('canvas').getContext('2d')!
    measure.font = `${FONT.em}px "${FONT.family}"`
    lines.forEach((l, li) => {
      let x = 0
      for (const ch of l) {
        const w = measure.measureText(ch).width
        const c = tint(ch)
        if (c) tinted.push({ line: li, from: Math.floor(x), to: Math.ceil(x + w), color: c })
        x += w
      }
    })
  }
  const lineOf = (y: number) => Math.floor(y / (FONT.em + lineGap))
  const colourAt = (x: number, y: number) =>
    tinted.find((t) => t.line === lineOf(y) && x >= t.from && x < t.to)?.color ?? color

  // LED-sign proportions: dots ~88 % of the pitch so strokes read solid; one continuous unlit panel behind all lines.
  const r = pitch * 0.44
  const cols = Math.max(bmp.cols, panelCols ?? 0)
  const ox = Math.floor((cols - bmp.cols) / 2)
  const lit: Pt[] = []
  const unlit: Pt[] = []
  const byColour = new Map<string, Pt[]>()
  for (let y = 0; y < bmp.rows; y++) {
    for (let gx = 0; gx < cols; gx++) {
      const x = gx - ox
      const p: Pt = [(gx + 0.5) * pitch, (y + 0.5) * pitch]
      if (x >= 0 && x < bmp.cols && bmp.cells[y * bmp.cols + x]) {
        const c = colourAt(x, y)
        if (c === color) lit.push(p)
        else byColour.set(c, [...(byColour.get(c) ?? []), p])
      } else unlit.push(p)
    }
  }
  // Per-dot specular pip, up-left of each lit dot's centre.
  const pips = [...lit, ...[...byColour.values()].flat()].map(([x, y]): Pt => [x - pitch * 0.08, y - pitch * 0.12])
  return (
    <svg
      width={cols * pitch}
      height={bmp.rows * pitch}
      style={{ display: 'block', overflow: 'visible' }}
      role="img"
      aria-label={lines.join('')}>
      <Dots points={unlit} r={r} color={dim} />
      <Dots points={lit} r={r} color={color} />
      {[...byColour].map(([c, pts]) => (
        <Dots key={c} points={pts} r={r} color={c} />
      ))}
      <Dots points={pips} r={pitch * 0.14} color="#ffffff" opacity={0.32} />
    </svg>
  )
}

export type Pt = [number, number]

/** Dots as zero-length round-capped strokes: one path per colour, always vector. */
export function Dots({ points, r, color, opacity }: { points: Pt[]; r: number; color: string; opacity?: number }) {
  if (!points.length) return null
  return (
    <path
      d={points.map(([x, y]) => `M${+x.toFixed(2)} ${+y.toFixed(2)}h0`).join('')}
      fill="none"
      stroke={color}
      strokeOpacity={opacity}
      strokeWidth={r * 2}
      strokeLinecap="round"
    />
  )
}
