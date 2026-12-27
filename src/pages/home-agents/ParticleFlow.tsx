import { useLayoutEffect, useRef } from 'react'

import { cn } from '@/lib/utils'

type Point = { x: number; y: number }
const tau = Math.PI * 2

function smooth(low: number, high: number, n: number) {
  const t = Math.max(0, Math.min(1, (n - low) / (high - low)))
  return t * t * (3 - 2 * t)
}

// Sample by arc length so the dots don't bunch up or accelerate around bends.
function makePath(width: number, height: number, lane: number, right: boolean, time: number) {
  const compact = 1 - smooth(480, 1000, width)
  const phase = (right ? 1.7 : 0) + lane * 1.3
  const drift = Math.sin(time * 0.21 + phase)
  const samples: (Point & { distance: number })[] = []
  let length = 0
  for (let i = 0; i <= 96; i++) {
    const t = i / 96
    const x = width * (t * 0.4 - 0.025)
    const wave = t * 5.9 - 0.4 + 0.13 * drift + lane * 0.14
    const spread = 0.166 + 0.075 * Math.cos(t * 7.6 - 0.65 + 0.25 * drift)
    const y =
      0.51 -
      t * (0.19 + compact * 0.12) +
      (0.19 + compact * 0.045) * Math.cos(wave) +
      lane * spread +
      0.025 * Math.sin(t * 9 + phase + time * 0.27)
    const point = { x: right ? width - x : x, y: (right ? 1 - y : y) * height }
    const last = samples[i - 1]
    if (last) length += Math.hypot(point.x - last.x, point.y - last.y)
    samples.push({ ...point, distance: length })
  }

  function at(distance: number) {
    let low = 0
    let high = samples.length - 1
    while (high - low > 1) {
      const mid = (low + high) >> 1
      if (samples[mid].distance < distance) low = mid
      else high = mid
    }
    const a = samples[low]
    const b = samples[high]
    const t = (distance - a.distance) / (b.distance - a.distance)
    return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t }
  }
  return { length, samples, at }
}

export default function ParticleFlow({ dark, className }: { dark: boolean; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null)

  useLayoutEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    const colors = dark
      ? ['#67bcff', '#849aff', '#c48aff', '#ff839b', '#ffb651']
      : ['#2186fa', '#4058ee', '#8541d6', '#f04461', '#ff9519']
    let width = 0
    let height = 0
    let visible = false
    let frame = 0

    const dot = (point: Point, radius: number) => {
      ctx.beginPath()
      ctx.arc(point.x, point.y, radius, 0, tau)
      ctx.fill()
    }

    const render = () => {
      if (!width || !height) return
      // Keep the particles in phase across client-side navigation.
      const time = reduced.matches ? 0 : performance.now() / 1000
      ctx.clearRect(0, 0, width, height)
      const compact = width < 768
      const count = compact ? 7 : 11
      const scale = Math.min(1.1, Math.max(0.76, width / 1300))
      ctx.lineCap = 'round'

      for (let i = 0; i < count * 2; i++) {
        const right = i >= count
        const lane = ((i % count) / (count - 1)) * 2 - 1
        const main = (i % count) % 2 === 0
        const path = makePath(width, height, lane, right, time)
        const spacing = (main ? 39 : 28) * scale * (1 + 0.14 * Math.sin(i * 7))
        const shift = time * (8 + 3 * Math.cos(i * 5)) + i * 43
        const start = Math.ceil(-shift / spacing)
        const end = Math.floor((path.length - shift) / spacing)
        ctx.lineWidth = main ? 0.8 : 0.6
        ctx.globalAlpha = main ? 0.27 : 0.13
        ctx.beginPath()
        for (const p of path.samples) ctx.lineTo(p.x, p.y)
        ctx.stroke()

        for (let j = start; j <= end; j++) {
          const point = path.at(shift + j * spacing)
          const size = 0.5 + 0.5 * Math.sin(i * 32.6 + j * 14.72)
          const r = main ? 1.2 + size * 1.15 : 0.7 + size * 0.65
          ctx.globalAlpha = main ? 0.62 + size * 0.36 : 0.38 + size * 0.32
          dot(point, r * scale)
        }
      }
    }

    const tick = () => {
      render()
      frame = requestAnimationFrame(tick)
    }
    const sync = () => {
      cancelAnimationFrame(frame)
      if (!visible || document.hidden) return
      if (reduced.matches) render()
      else frame = requestAnimationFrame(tick)
    }
    const resize = new ResizeObserver(() => {
      const dpr = Math.min(2, window.devicePixelRatio || 1)
      width = canvas.clientWidth
      height = canvas.clientHeight
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      // One continuous color field keeps neighboring strands and their dots in sync.
      const gradient = ctx.createLinearGradient(0, height * 0.12, 0, height * 0.88)
      for (const [index, color] of colors.entries()) {
        gradient.addColorStop(index / (colors.length - 1), color)
      }
      ctx.fillStyle = gradient
      ctx.strokeStyle = gradient
      render()
    })
    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      sync()
    })
    resize.observe(canvas)
    visibility.observe(canvas)
    reduced.addEventListener('change', sync)
    document.addEventListener('visibilitychange', sync)
    return () => {
      cancelAnimationFrame(frame)
      resize.disconnect()
      visibility.disconnect()
      reduced.removeEventListener('change', sync)
      document.removeEventListener('visibilitychange', sync)
    }
  }, [dark])

  return (
    <div
      aria-hidden="true"
      className={cn(
        'pointer-events-none absolute inset-0 -z-10 overflow-hidden [mask-image:linear-gradient(transparent,#000_12%,#000_80%,transparent)]',
        className
      )}>
      <canvas
        ref={ref}
        className="block size-full [mask-image:radial-gradient(ellipse_56%_48%,transparent_68%,#000_100%)] md:[mask-image:linear-gradient(to_right,#000_9%,transparent_31%,transparent_69%,#000_91%)]"
      />
    </div>
  )
}
