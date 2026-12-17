import { useEffect, useRef } from 'react'

import fallback from '@/assets/images/home/hero-particles.webp'
import { cn } from '@/lib/utils'

const defaultColors = [
  [255, 255, 255],
  [255, 255, 255],
  [255, 92, 102],
  [255, 179, 173]
]
const hoverSteps = 32
// Cache both transitions so the animation can reuse the same fill colors.
function hoverRamp(rgb: number[]) {
  return Array.from({ length: hoverSteps }, (_, i) =>
    rgb.map((channel) => Math.round(255 + ((channel - 255) * (i + 1)) / hoverSteps))
  )
}
const paperColors = [[255, 255, 255], ...hoverRamp([58, 152, 255]), ...hoverRamp([175, 122, 255])]
const paperFills = paperColors.map((color) => `rgb(${color.join(',')})`)
const focal = 1 / Math.tan((7.5 * Math.PI) / 180)
const burstDuration = 1.5

function randomSequence() {
  let seed = 1
  return () => {
    seed = (seed + 0x6d2b79f5) >>> 0
    let value = Math.imul(seed ^ (seed >>> 15), seed | 1)
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61)
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296
  }
}

function smoothstep(start: number, end: number, value: number) {
  const fraction = Math.max(0, Math.min(1, (value - start) / (end - start)))
  return fraction * fraction * (3 - 2 * fraction)
}

function createCloud(colorCount: number, particleCount: number) {
  const random = randomSequence()
  return Array.from({ length: particleCount }, (_, index) => {
    let x: number
    let y: number
    let z: number
    let length: number
    do {
      x = random() * 2 - 1
      y = random() * 2 - 1
      z = random() * 2 - 1
      length = x * x + y * y + z * z
    } while (length > 1 || length === 0)
    const radius = Math.cbrt(random())
    const size = random()
    const flicker = random()
    const delay = random()
    const phase = random()
    const tint = Math.floor(random() * colorCount)
    const side = index % 2 === 0 ? -1 : 1
    return {
      id: index,
      x: x * radius * 12,
      y: y * radius * 12,
      z: z * radius * 120,
      size,
      flicker,
      delay,
      phase,
      tint,
      side,
      hover: 0
    }
  })
}

function makeSprite(color: number[]) {
  const canvas = document.createElement('canvas')
  canvas.width = 64
  canvas.height = 64
  const context = canvas.getContext('2d')
  if (!context) return canvas

  const glow = context.createRadialGradient(32, 32, 0, 32, 32, 32)
  const rgb = color.join(',')
  glow.addColorStop(0, `rgba(${rgb},0.95)`)
  glow.addColorStop(0.24, `rgba(${rgb},0.88)`)
  glow.addColorStop(0.34, `rgba(${rgb},0.42)`)
  glow.addColorStop(0.55, `rgba(${rgb},0.10)`)
  glow.addColorStop(1, `rgba(${rgb},0)`)
  context.fillStyle = glow
  context.fillRect(0, 0, 64, 64)
  return canvas
}

interface ProjectedParticle {
  id: number
  x: number
  y: number
  depth: number
  radius: number
  opacity: number
  lineOpacity: number
  hover: number
  pointerDistance: number
  strongestLink: number
  tint: number
}

interface LinkTrace {
  reverse: boolean
  startTime: number
  duration: number
}

function drawTrace(
  context: CanvasRenderingContext2D,
  from: ProjectedParticle,
  to: ProjectedParticle,
  progress: number,
  opacity: number
) {
  if (progress <= 0 || opacity < 0.01) return
  const x = from.x + (to.x - from.x) * progress
  const y = from.y + (to.y - from.y) * progress
  const color = paperFills[Math.ceil(from.tint / hoverSteps) * hoverSteps]
  context.save()
  context.globalAlpha = opacity
  context.strokeStyle = color
  context.lineWidth = 1.4
  context.beginPath()
  context.moveTo(from.x, from.y)
  context.lineTo(x, y)
  context.stroke()
  if (progress < 1) {
    context.fillStyle = color
    context.beginPath()
    context.arc(x, y, 1.7 * Math.sin(Math.PI * progress), 0, Math.PI * 2)
    context.fill()
  }
  context.restore()
}

function gapSquared(a: ProjectedParticle, b: ProjectedParticle) {
  return (a.x - b.x) ** 2 + (a.y - b.y) ** 2
}

// Keep connections local in dense clusters without breaking up sparse ones.
function connectionRange(point: ProjectedParticle, nodes: ProjectedParticle[], range: number) {
  let density = 0
  for (const neighbor of nodes) {
    if (neighbor === point) continue
    const proximity = 1 - gapSquared(point, neighbor) / (range * range)
    if (proximity > 0) density += proximity * neighbor.lineOpacity
  }
  return range * Math.sqrt(3.5 / Math.max(3.5, density))
}

export default function HeroParticles({ paper = false, className }: { paper?: boolean; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const container = canvas?.parentElement
    const context = canvas?.getContext('2d', { alpha: true })
    if (!canvas || !container || !context) return

    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const colors = paper ? paperColors : defaultColors
    const particles = createCloud(paper ? 2 : colors.length, paper ? 480 : 240)
    const sprites = paper ? null : colors.map(makeSprite)
    let traces = new Map<number, LinkTrace>()
    const bursts: { x: number; y: number; age: number }[] = []
    let width = 1
    let height = 1
    let dpr = 1
    let frameId = 0
    let previous = 0
    let seconds = 0
    let visible = true
    let offsetX = 0
    let offsetY = 0
    let targetX = 0
    let targetY = 0
    let pointer: { x: number; y: number } | null = null

    const render = (delta = 0) => {
      context.clearRect(0, 0, width, height)
      const hoverRadius = Math.min(158, Math.max(86, width * 0.11))
      const lineDistance = paper ? Math.min(135, Math.max(70, width * 0.095)) : 95
      const fadeIn = motion.matches ? 1 : 1 - Math.exp(-delta / 0.14)
      const fadeOut = motion.matches ? 1 : 1 - Math.exp(-delta / 0.28)
      const time = motion.matches ? 0 : seconds * 0.06
      const progress = motion.matches ? 1 : Math.min(1, seconds / 1.8)
      const introZ = -70 * (1 - progress) ** 3
      const rotationX = Math.sin(time * 0.2) * 0.1
      const rotationY = Math.cos(time * 0.5) * 0.15
      const rotationZ = time * 0.6
      const sx = Math.sin(rotationX)
      const cx = Math.cos(rotationX)
      const sy = Math.sin(rotationY)
      const cy = Math.cos(rotationY)
      const sz = Math.sin(rotationZ)
      const cz = Math.cos(rotationZ)
      const projected: ProjectedParticle[] = []

      for (const particle of particles) {
        const { x, y, z, size, flicker, delay, phase, tint, side } = particle
        const worldX = (cy * cz + sy * sx * sz) * x + (-cy * sz + sy * sx * cz) * y + sy * cx * z
        const worldY = cx * sz * x + cx * cz * y - sx * z
        const worldZ = (-sy * cz + cy * sx * sz) * x + (sy * sz + cy * sx * cz) * y + cy * cx * z
        const viewX = worldX + offsetX + Math.sin(time * delay + 6.28 * phase) * (0.1 + 1.4 * size)
        const viewY = worldY + offsetY + Math.sin(time * flicker + 6.28 * size) * (0.1 + 1.4 * phase)
        const depth = 22 - worldZ - introZ - Math.sin(time * phase + 6.28 * flicker) * (0.1 + 1.4 * delay)
        if (depth < 1 || depth > 100) {
          particle.hover = 0
          continue
        }

        const scale = (focal * height) / (2 * depth)
        // Anchor the two clouds before applying pointer bursts, so clicks stay in screen coordinates.
        let screenX = paper
          ? width * (0.5 + side * (0.36 + (viewX * scale * 0.24) / height))
          : width / 2 + viewX * scale
        let screenY = height / 2 - viewY * scale
        let flash = 0
        for (const burst of bursts) {
          const progress = burst.age / burstDuration
          const deltaX = screenX - burst.x
          const deltaY = screenY - burst.y
          const distance = Math.hypot(deltaX, deltaY)
          if (distance < 0.001) continue
          const pulse = Math.exp(-(((distance - progress * 520) / 46) ** 2)) * (1 - progress) ** 2
          const push = (pulse * 56 * smoothstep(0, 30, distance)) / distance
          screenX += deltaX * push
          screenY += deltaY * push
          flash += pulse
        }

        const pointerDistance = pointer ? Math.hypot(screenX - pointer.x, screenY - pointer.y) : Infinity
        const target = 1 - smoothstep(hoverRadius * 0.35, hoverRadius, pointerDistance)
        particle.hover += (target - particle.hover) * (target > particle.hover ? fadeIn : fadeOut)
        const hover = particle.hover
        const step = Math.round(hover * hoverSteps)
        const distance = Math.hypot(viewX, viewY, depth)
        const scaleUp = motion.matches ? 1 : 1 + Math.min(flash, 1) * 0.6 + hover * 0.65
        const diameter = (80 * (0.5 + size)) / distance
        const radius = paper
          ? Math.min(2.4, 0.68 + diameter * 0.36) * scaleUp
          : Math.max(diameter * scaleUp, 1 / dpr) / 2
        if (screenX < -100 || screenX > width + 100 || screenY < -100 || screenY > height + 100) continue
        const visible = Math.max(0, Math.min(1, progress * 1.6 - delay * 0.6))
        const edge = smoothstep(1, 4, depth) * (1 - smoothstep(90, 100, depth)) * visible ** 2
        let opacity = 0.82 + hover * 0.18
        if (!paper) {
          const twinkle = 1 - 0.21 * (0.5 + 0.5 * Math.sin(time * (6 + flicker * 14) + phase * 40))
          opacity = Math.min(1, (diameter * scaleUp * dpr) ** 2 * twinkle * (1 + flash * 1.4)) * 0.56
        }
        projected.push({
          id: particle.id,
          x: screenX,
          y: screenY,
          depth,
          radius,
          opacity: edge * opacity,
          lineOpacity: edge,
          hover,
          pointerDistance,
          strongestLink: 0,
          tint: paper ? (step ? tint * hoverSteps + step : 0) : tint
        })
      }

      const ranges = paper ? projected.map((point) => connectionRange(point, projected, lineDistance)) : null
      const nextTraces = new Map<number, LinkTrace>()
      context.lineWidth = 1
      for (let i = 0; i < projected.length; i++) {
        const start = projected[i]
        for (let j = i + 1; j < projected.length; j++) {
          const end = projected[j]
          const distanceSquared = gapSquared(start, end)
          let strength: number
          if (ranges) {
            const hover = Math.min(start.hover, end.hover)
            const restingRange = (ranges[i] + ranges[j]) / 2
            const range = restingRange * (1 + hover * 0.3)
            if (distanceSquared >= range ** 2) continue
            const gap = Math.sqrt(distanceSquared)
            const link = 1 - smoothstep(0, range, gap)
            start.strongestLink = Math.max(start.strongestLink, link * end.lineOpacity)
            end.strongestLink = Math.max(end.strongestLink, link * start.lineOpacity)
            strength = (1 - smoothstep(0, restingRange, gap)) * 0.31
            if (hover > 0.02) {
              // Lock direction when a pair activates, but follow both moving endpoints.
              const key = start.id * particles.length + end.id
              let trace = traces.get(key)
              if (!trace && Math.max(start.pointerDistance, end.pointerDistance) < hoverRadius) {
                trace = {
                  reverse: end.pointerDistance < start.pointerDistance,
                  startTime: seconds + (Math.min(start.pointerDistance, end.pointerDistance) / hoverRadius) * 0.22,
                  duration: 0.55 + Math.min(gap / 240, 0.4)
                }
              }
              if (trace) {
                nextTraces.set(key, trace)
                const progress = motion.matches ? 1 : smoothstep(0, trace.duration, seconds - trace.startTime)
                const opacity = Math.min(start.lineOpacity, end.lineOpacity) * hover * Math.sqrt(link)
                drawTrace(context, trace.reverse ? end : start, trace.reverse ? start : end, progress, opacity)
                strength *= 1 - hover * progress
              }
            }
          } else {
            const layer = 1 - Math.abs(start.depth - end.depth) / 18
            if (layer <= 0 || distanceSquared >= lineDistance ** 2) continue
            strength = (1 - Math.sqrt(distanceSquared) / lineDistance) ** 2 * layer * 0.49
          }
          const opacity = strength * Math.min(start.lineOpacity, end.lineOpacity)
          if (opacity < 0.004) continue
          const color = paper
            ? colors[0]
            : colors[start.tint].map((channel, index) => (channel + colors[end.tint][index]) / 2)
          context.strokeStyle = `rgba(${color.join(',')},${opacity})`
          context.beginPath()
          context.moveTo(start.x, start.y)
          context.lineTo(end.x, end.y)
          context.stroke()
        }
      }
      traces = nextTraces

      for (const particle of projected) {
        // Fade isolated dots along with their last link.
        if (paper) particle.opacity *= smoothstep(0.04, 0.38, particle.strongestLink)
        if (particle.opacity < 0.002) continue
        context.globalAlpha = particle.opacity
        if (sprites) {
          const extent = particle.radius * 3.5 + 1.5
          context.drawImage(sprites[particle.tint], particle.x - extent, particle.y - extent, extent * 2, extent * 2)
        } else {
          context.fillStyle = paperFills[particle.tint]
          context.beginPath()
          context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2)
          context.fill()
        }
      }
      context.globalAlpha = 1
    }

    const tick = (now: number) => {
      frameId = 0
      if (!visible || document.hidden || motion.matches) return
      const delta = previous ? Math.min((now - previous) / 1000, 0.05) : 1 / 60
      previous = now
      seconds += delta
      const follow = 1 - Math.exp(-delta / 0.35)
      offsetX += (targetX - offsetX) * follow
      offsetY += (targetY - offsetY) * follow
      for (const burst of bursts) burst.age += delta
      while (bursts.length && bursts[0].age >= burstDuration) bursts.shift()
      render(delta)
      frameId = requestAnimationFrame(tick)
    }
    const sync = () => {
      cancelAnimationFrame(frameId)
      frameId = 0
      previous = 0
      if (!visible || document.hidden) return
      if (motion.matches) {
        offsetX = 0
        offsetY = 0
        bursts.length = 0
        render()
        return
      }
      frameId = requestAnimationFrame(tick)
    }
    const resize = () => {
      width = Math.max(1, container.clientWidth)
      height = Math.max(1, container.clientHeight)
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      context.setTransform(dpr, 0, 0, dpr, 0, 0)
      render()
      sync()
    }
    const clearPointer = () => {
      targetX = 0
      targetY = 0
      if (!pointer) return
      pointer = null
      if (motion.matches) render()
    }
    const locatePointer = (event: PointerEvent) => {
      const rect = container.getBoundingClientRect()
      const x = event.clientX - rect.left
      const y = event.clientY - rect.top
      if (x >= 0 && y >= 0 && x <= width && y <= height) return { x, y }
      return null
    }
    const move = (event: PointerEvent) => {
      if (!visible || !event.isPrimary || (!paper && event.pointerType !== 'mouse')) return
      const point = locatePointer(event)
      if (!point) return clearPointer()
      if (paper) pointer = point
      if (motion.matches) {
        if (paper) render()
        return
      }
      targetX = -((point.x / width) * 2 - 1) * 0.8
      targetY = ((point.y / height) * 2 - 1) * 0.8
    }
    const endTouch = (event: PointerEvent) => {
      if (paper && event.isPrimary && event.pointerType !== 'mouse') clearPointer()
    }
    const click = (event: PointerEvent) => {
      if (paper && event.pointerType !== 'mouse') move(event)
      if (!visible || motion.matches) return
      const point = locatePointer(event)
      if (!point) return
      bursts.push({ ...point, age: 0 })
      if (bursts.length > 4) bursts.shift()
    }
    const observer = new ResizeObserver(resize)
    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      sync()
    })
    resize()
    container.dataset.rendered = ''
    observer.observe(container)
    visibility.observe(container)
    motion.addEventListener('change', sync)
    window.addEventListener('pointermove', move, { passive: true })
    window.addEventListener('pointerdown', click, { passive: true })
    window.addEventListener('pointerup', endTouch)
    window.addEventListener('pointercancel', endTouch)
    window.addEventListener('blur', clearPointer)
    window.addEventListener('scroll', clearPointer, { passive: true })
    document.documentElement.addEventListener('pointerleave', clearPointer)
    document.addEventListener('visibilitychange', sync)

    return () => {
      cancelAnimationFrame(frameId)
      delete container.dataset.rendered
      observer.disconnect()
      visibility.disconnect()
      motion.removeEventListener('change', sync)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerdown', click)
      window.removeEventListener('pointerup', endTouch)
      window.removeEventListener('pointercancel', endTouch)
      window.removeEventListener('blur', clearPointer)
      window.removeEventListener('scroll', clearPointer)
      document.documentElement.removeEventListener('pointerleave', clearPointer)
      document.removeEventListener('visibilitychange', sync)
    }
  }, [paper])

  return (
    <div
      aria-hidden="true"
      className={cn(
        'group pointer-events-none absolute inset-x-0 top-0 h-[min(1000px,100vh)] min-h-[760px] overflow-hidden [mask-image:linear-gradient(#000_60%,transparent)]',
        paper &&
          '-z-10 h-full min-h-0 [&>*]:[mask-image:radial-gradient(ellipse_55%_48%,#0001_65%,#000_105%)] md:[&>*]:[mask-image:linear-gradient(to_right,#000_10%,#0001_30%,#0001_70%,#000_90%)]',
        className
      )}>
      <div
        className={cn(
          'absolute inset-0 bg-cover bg-center group-data-rendered:hidden',
          paper ? 'grayscale' : 'light:invert light:mix-blend-multiply'
        )}
        style={{ backgroundImage: `url("${fallback}")` }}
      />
      <canvas ref={ref} className="absolute inset-0 block size-full" />
    </div>
  )
}
