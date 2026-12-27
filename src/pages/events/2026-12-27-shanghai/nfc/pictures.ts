// Dot pictures of the page, in the line weight of the event's warm-up film.
import { YELLOW } from '../lib/tokens'
import { type Dot, move, picture } from './matrix'

/** 「AI」 in the 5×7 matrix face, 11 × 7. */
const AI = ['01110001110', '10001000100', '10001000100', '11111000100', '10001000100', '10001000100', '10001001110']
const ai = (): Dot[] => AI.flatMap((row, y) => [...row].flatMap((bit, x) => (bit === '1' ? [{ x, y, c: YELLOW }] : [])))

/** 59 × 31. */
export const cloud = () =>
  picture('cloud', 59, 31, (g) => {
    g.scale(0.7, 0.68)
    g.beginPath()
    for (const [x, y, r] of [
      [20, 30, 13],
      [38, 19, 16],
      [58, 24, 13],
      [68, 32, 10]
    ]) {
      g.arc(x, y, r, 0, Math.PI * 2)
      g.closePath()
    }
    g.rect(20, 30, 48, 13)
    g.fill()
  })

/** A phone with AI on its screen, 23 × 38. */
export const phone = () => [
  ...picture('phone', 23, 38, (g) => {
    g.lineWidth = 2
    g.beginPath()
    g.roundRect(1, 1, 21, 36, 4)
    g.stroke()
    g.fillRect(9, 33, 5, 1)
  }),
  ...move(ai(), 6, 14)
]

/** Three arcs and a dot, 45 × 34; `level` of the arcs are lit. */
export const wifi = (level: number): Dot[] =>
  [0, 1, 2, 3].flatMap((i) => {
    const dots = picture(`wifi-${i}`, 45, 34, (g) => {
      g.lineWidth = 3.4
      g.beginPath()
      if (i === 0) {
        g.fillStyle = YELLOW
        g.arc(22.5, 29.5, 3, 0, Math.PI * 2)
        g.fill()
      } else {
        g.arc(22.5, 30, 2 + i * 8, Math.PI * 1.25, Math.PI * 1.75)
        g.stroke()
      }
    })
    return i <= level ? dots : dots.map((d) => ({ ...d, a: 0.18 }))
  })

/** A gift box with a yellow ribbon, 42 × 38 times `k`. */
export const gift = (k = 1) =>
  picture(`gift-${k}`, Math.ceil(42 * k), Math.ceil(38 * k), (g) => {
    g.scale(k, k)
    g.lineWidth = 2
    g.strokeRect(5, 19, 32, 18)
    g.strokeRect(2, 11, 38, 8)
    g.fillStyle = g.strokeStyle = YELLOW
    g.fillRect(19, 9, 4, 28)
    g.lineWidth = 2.2
    g.beginPath()
    g.ellipse(14.5, 6, 6.5, 3.6, 0.45, 0, Math.PI * 2)
    g.stroke()
    g.beginPath()
    g.ellipse(27.5, 6, 6.5, 3.6, -0.45, 0, Math.PI * 2)
    g.stroke()
  })

/** A memory stick, 62 × 18, with `full` of its eight chips lit. */
export function stick(full: number): Dot[] {
  const board = picture('stick', 62, 18, (g) => {
    g.lineWidth = 1
    g.strokeRect(0.5, 0.5, 61, 13)
    for (let x = 2; x < 60; x += 2) if (x < 26 || x > 31) g.fillRect(x, 15, 1, 3)
  })
  const chips: Dot[] = []
  for (let i = 0; i < 8; i++)
    for (let y = 0; y < 8; y++)
      for (let x = 0; x < 5; x++)
        chips.push({ x: 4 + i * 7 + x, y: 3 + y, c: i < full ? YELLOW : undefined, a: i < full ? 1 : 0.16 })
  return [...board, ...chips]
}

/** A face that answers the rating, 34 × 34: 1 star is glum, 5 is a wide grin, no rating yet is a straight mouth. */
export const face = (stars: number, blink: boolean): Dot[] => [
  ...picture('face', 34, 34, (g) => {
    g.lineWidth = 2
    g.beginPath()
    g.arc(17, 17, 15.5, 0, Math.PI * 2)
    g.stroke()
  }),
  ...picture(`eyes-${blink}`, 34, 34, (g) => {
    for (const x of [10, 21]) g.fillRect(x, blink ? 13 : 11, 3, blink ? 1 : 4)
  }),
  ...picture(`mouth-${stars}`, 34, 34, (g) => {
    g.fillStyle = g.strokeStyle = YELLOW
    g.lineWidth = 2
    const bend = stars ? (stars - 2.5) * 3.2 : 0
    g.beginPath()
    g.moveTo(10, 22 - bend / 4)
    g.quadraticCurveTo(17, 22 + bend, 24, 22 - bend / 4)
    if (stars === 5) g.closePath()
    g.stroke()
    if (stars === 5) g.fill()
  })
]

/* Menu icons, 24 × 24. */

export const chipIcon = () =>
  picture('i-chip', 24, 24, (g) => {
    g.lineWidth = 2
    g.strokeRect(5, 5, 14, 14)
    for (const n of [8, 12, 16]) {
      g.fillRect(n - 0.5, 0, 1, 4)
      g.fillRect(n - 0.5, 20, 1, 4)
      g.fillRect(0, n - 0.5, 4, 1)
      g.fillRect(20, n - 0.5, 4, 1)
    }
    g.fillStyle = YELLOW
    g.fillRect(9, 9, 6, 6)
  })

export const tapIcon = () =>
  picture('i-tap', 24, 24, (g) => {
    g.beginPath()
    g.roundRect(9, 7, 4, 13, 2)
    g.fill()
    g.beginPath()
    g.roundRect(9, 13, 11, 11, 3)
    g.fill()
    g.strokeStyle = YELLOW
    g.lineWidth = 1.6
    g.beginPath()
    g.arc(11, 8, 7, Math.PI * 0.95, Math.PI * 2.05)
    g.stroke()
  })

export const cardIcon = () =>
  picture('i-card', 24, 24, (g) => {
    g.lineWidth = 2
    g.strokeRect(3, 2, 18, 20)
    g.fillRect(7, 15, 10, 1)
    g.fillRect(7, 18, 6, 1)
    g.fillStyle = YELLOW
    g.beginPath()
    g.arc(12, 9, 3.4, 0, Math.PI * 2)
    g.fill()
  })
