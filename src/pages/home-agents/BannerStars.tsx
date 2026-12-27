import { type RefObject, useEffect, useRef } from 'react'

import stars from '@/assets/images/home-agents/paper/stars.svg?raw'
import { paperArt } from './assets'

type Point = { x: number; y: number }
type Ripple = Point & { start: number }
const duration = 1200
const hoverRadius = 75

// The artwork groups short, round-ended line segments by colour. Keep their
// exact positions and match object-cover when switching to the moving layer.
function createParticles(width: number, height: number) {
  const svg = new DOMParser().parseFromString(stars, 'image/svg+xml')
  const viewBox = svg.querySelector('svg')?.viewBox.baseVal
  if (!viewBox) return []
  const scale = Math.max(width / viewBox.width, height / viewBox.height)
  return Array.from(svg.querySelectorAll('path')).flatMap((path) => {
    const color = path.getAttribute('stroke') ?? '#fff'
    const opacity = Number(path.getAttribute('stroke-opacity'))
    const weight = Number(path.getAttribute('stroke-width')) * scale
    const segments = path.getAttribute('d')?.split('M').slice(1) ?? []
    return segments.map((segment) => {
      const [x, y, x2, y2] = segment.split(/[L\s]+/).map(Number)
      return {
        x: width / 2 + (x - viewBox.width / 2) * scale,
        y: height / 2 + (y - viewBox.height / 2) * scale,
        dx: (x2 - x) * scale,
        dy: (y2 - y) * scale,
        color,
        opacity,
        weight,
        phase: x * 0.13 + y * 0.19,
        speed: 0.00032 + opacity * 0.00028,
        offsetX: 0,
        offsetY: 0,
        light: 0
      }
    })
  })
}

export default function BannerStars({ banner }: { banner: RefObject<HTMLElement> }) {
  const layer = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const host = banner.current
    const canvas = layer.current
    const ctx = canvas?.getContext('2d')
    if (!host || !canvas || !ctx) return

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    let particles: ReturnType<typeof createParticles> = []
    let pointer: Point | null = null
    let ripples: Ripple[] = []
    let lastRipple: Ripple | null = null
    let visible = false
    let frame = 0
    let lastTime = 0

    const reset = () => {
      cancelAnimationFrame(frame)
      frame = 0
      pointer = null
      ripples = []
      lastRipple = null
      particles = []
      delete canvas.dataset.active
    }

    const draw = (time: number) => {
      frame = requestAnimationFrame(draw)
      const elapsed = time - lastTime
      if (!pointer && !ripples.length && elapsed < 1000 / 32) return
      lastTime = time
      const ease = 1 - Math.exp(-Math.min(50, elapsed) / 165)
      ripples = ripples.filter((wave) => time - wave.start < duration)
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      for (const star of particles) {
        const phase = time * star.speed + star.phase
        const homeX = star.x + Math.sin(phase) * 4
        const homeY = star.y + Math.cos(phase * 0.83) * 6
        let pushX = 0
        let pushY = 0
        let light = 0
        if (pointer) {
          const dx = homeX - pointer.x
          const dy = homeY - pointer.y
          // Let the force fall to zero at the cursor so crossing a star never flips its direction abruptly.
          const proximity = Math.exp(-(dx * dx + dy * dy) / (2 * hoverRadius ** 2))
          const force = 0.4 * proximity
          pushX = dx * force
          pushY = dy * force
          light = proximity * 0.4
        }

        // Blend overlapping ripples so a fast sweep cannot stack their full displacement.
        let strength = 0
        let waveX = 0
        let waveY = 0
        for (const wave of ripples) {
          const dx = homeX - wave.x
          const dy = homeY - wave.y
          const distance = Math.hypot(dx, dy)
          const age = Math.max(0, (time - wave.start) / duration)
          const band = Math.max(0, 1 - Math.abs(distance - 225 * age) / 72)
          const crest = band * band * (3 - 2 * band) * (1 - age ** 2)
          strength += crest
          const force = crest / Math.max(32, distance)
          waveX += force * dx
          waveY += force * dy
        }

        const amplitude = 14 / Math.max(1, strength)
        star.offsetX += (pushX + waveX * amplitude - star.offsetX) * ease
        star.offsetY += (pushY + waveY * amplitude - star.offsetY) * ease
        star.light += (light + Math.min(1, strength) * 0.55 - star.light) * ease

        const x = homeX + star.offsetX
        const y = homeY + star.offsetY
        ctx.strokeStyle = star.color
        ctx.globalAlpha = Math.min(1, star.opacity + star.light * 0.52)
        ctx.lineWidth = star.weight + star.light * 0.9
        ctx.beginPath()
        ctx.moveTo(x, y)
        ctx.lineTo(x + star.dx, y + star.dy)
        ctx.stroke()
      }

      if (!canvas.hasAttribute('data-active')) canvas.dataset.active = ''
    }

    const sync = () => {
      reset()
      if (!visible || reduced.matches || document.hidden) return
      const { width, height } = host.getBoundingClientRect()
      if (!width || !height) return
      const ratio = Math.min(window.devicePixelRatio, 2)
      canvas.width = Math.round(width * ratio)
      canvas.height = Math.round(height * ratio)
      ctx.scale(ratio, ratio)
      ctx.lineCap = 'round'
      particles = createParticles(width, height)
      if (!particles.length) return
      lastTime = 0
      frame = requestAnimationFrame(draw)
    }

    const move = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' || !particles.length) return
      const bounds = host.getBoundingClientRect()
      pointer = { x: event.clientX - bounds.left, y: event.clientY - bounds.top }
      const now = performance.now()
      if (
        !lastRipple ||
        (now - lastRipple.start > 280 && Math.hypot(pointer.x - lastRipple.x, pointer.y - lastRipple.y) > 95)
      ) {
        lastRipple = { ...pointer, start: now }
        ripples.push(lastRipple)
      }
    }
    const leave = () => {
      pointer = null
      lastRipple = null
    }
    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      sync()
    })
    const resize = new ResizeObserver(sync)
    visibility.observe(host)
    resize.observe(host)
    document.addEventListener('visibilitychange', sync)
    reduced.addEventListener('change', sync)
    host.addEventListener('pointerenter', move)
    host.addEventListener('pointermove', move)
    host.addEventListener('pointerleave', leave)
    host.addEventListener('pointercancel', leave)
    return () => {
      reset()
      visibility.disconnect()
      resize.disconnect()
      document.removeEventListener('visibilitychange', sync)
      reduced.removeEventListener('change', sync)
      host.removeEventListener('pointerenter', move)
      host.removeEventListener('pointermove', move)
      host.removeEventListener('pointerleave', leave)
      host.removeEventListener('pointercancel', leave)
    }
  }, [banner])

  return (
    <>
      <canvas ref={layer} className="peer absolute inset-0 hidden size-full data-active:block" />
      <img
        alt=""
        loading="lazy"
        className="absolute inset-0 size-full object-cover peer-data-active:hidden"
        src={paperArt('stars.svg')}
      />
    </>
  )
}
