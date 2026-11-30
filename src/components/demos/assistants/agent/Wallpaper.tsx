import { useId } from 'react'

import { cn } from '@/lib/utils'

type Palette = { sky: [string, string]; waves: [string, string][] }

// Original artwork in the manner of recent macOS wallpapers: layered ribbons of colour sweeping up to the right.
const PALETTES: Record<'light' | 'dark', Palette> = {
  light: {
    sky: ['#9fb4ff', '#e7d6ff'],
    waves: [
      ['#6f7dff', '#a98bff'],
      ['#9b6bff', '#ff7fc0'],
      ['#ff6fa8', '#ff9d6b'],
      ['#ff9a5c', '#ffd27a'],
      ['#3f7bff', '#62c6ff']
    ]
  },
  dark: {
    sky: ['#120c33', '#2a1663'],
    waves: [
      ['#2b2f9e', '#4b2fa8'],
      ['#4a22a3', '#a3277a'],
      ['#a3276a', '#c2503a'],
      ['#b4531a', '#c98a2a'],
      ['#123f9e', '#1f7ac4']
    ]
  }
}

// Each ribbon's top edge, from the back of the stack to the front; the shape below it is filled to the bottom.
const EDGES = [
  'M0 520 C 280 430, 520 300, 820 330 S 1340 250, 1600 120',
  'M0 640 C 300 560, 560 420, 860 450 S 1360 380, 1600 260',
  'M0 760 C 320 690, 600 560, 900 580 S 1380 520, 1600 420',
  'M0 870 C 340 810, 640 700, 940 720 S 1400 670, 1600 590',
  'M0 960 C 360 930, 680 840, 980 860 S 1420 820, 1600 760'
]

function Art({ palette, className }: { palette: Palette; className?: string }) {
  const id = useId()
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1600 1000"
      preserveAspectRatio="xMidYMid slice"
      className={cn('absolute inset-0 size-full', className)}>
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={palette.sky[0]} />
          <stop offset="1" stopColor={palette.sky[1]} />
        </linearGradient>
        {palette.waves.map(([from, to], index) => (
          <linearGradient key={from} id={`${id}-w${index}`} x1="0" y1="1" x2="1" y2="0">
            <stop offset="0" stopColor={from} />
            <stop offset="1" stopColor={to} />
          </linearGradient>
        ))}
        <filter id={`${id}-lift`} x="-5%" y="-20%" width="110%" height="140%">
          <feDropShadow dx="0" dy="-14" stdDeviation="22" floodColor="#000" floodOpacity="0.22" />
        </filter>
      </defs>
      <rect width="1600" height="1000" fill={`url(#${id}-sky)`} />
      {EDGES.map((edge, index) => (
        <path
          key={edge}
          d={`${edge} L1600 1000 L0 1000 Z`}
          fill={`url(#${id}-w${index})`}
          filter={`url(#${id}-lift)`}
        />
      ))}
    </svg>
  )
}

/** The mock desktop's wallpaper, with a darker take for the dark theme. */
export function Wallpaper() {
  return (
    <>
      <Art palette={PALETTES.light} className="dark:hidden" />
      <Art palette={PALETTES.dark} className="hidden dark:block" />
    </>
  )
}
