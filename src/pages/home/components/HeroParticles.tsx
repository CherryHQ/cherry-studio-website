import { useEffect, useRef } from 'react'

import fallback from '@/assets/images/home/hero-particles.webp'
import { useTheme } from '@/hooks/useTheme'

const darkColors = [
  [255, 255, 255],
  [255, 255, 255],
  [255, 92, 102],
  [255, 179, 173]
]
const lightColors = [
  [92, 72, 89],
  [148, 101, 126],
  [187, 58, 81],
  [197, 121, 105]
]
const focal = 1 / Math.tan((7.5 * Math.PI) / 180)
const lineDistance = 95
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

function createCloud(colorCount: number) {
  const random = randomSequence()
  return Array.from({ length: 240 }, () => {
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
    return { x: x * radius * 12, y: y * radius * 12, z: z * radius * 120, size, flicker, delay, phase, tint }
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
  x: number
  y: number
  depth: number
  radius: number
  opacity: number
  lineOpacity: number
  tint: number
}

export default function HeroParticles() {
  const { isLight } = useTheme()
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const container = canvas?.parentElement
    const context = canvas?.getContext('2d', { alpha: true })
    if (!canvas || !container || !context) return

    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const colors = isLight ? lightColors : darkColors
    const particles = createCloud(colors.length)
    const sprites = colors.map(makeSprite)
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

    const render = () => {
      context.clearRect(0, 0, width, height)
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

      for (const { x, y, z, size, flicker, delay, phase, tint } of particles) {
        const worldX = (cy * cz + sy * sx * sz) * x + (-cy * sz + sy * sx * cz) * y + sy * cx * z
        const worldY = cx * sz * x + cx * cz * y - sx * z
        const worldZ = (-sy * cz + cy * sx * sz) * x + (sy * sz + cy * sx * cz) * y + cy * cx * z
        const viewX = worldX + offsetX + Math.sin(time * delay + 6.28 * phase) * (0.1 + 1.4 * size)
        const viewY = worldY + offsetY + Math.sin(time * flicker + 6.28 * size) * (0.1 + 1.4 * phase)
        const depth = 22 - worldZ - introZ - Math.sin(time * phase + 6.28 * flicker) * (0.1 + 1.4 * delay)
        if (depth < 1 || depth > 100) continue

        const scale = (focal * height) / (2 * depth)
        let screenX = width / 2 + viewX * scale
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

        const distance = Math.hypot(viewX, viewY, depth)
        const diameter = (80 * (0.5 + size) * (1 + Math.min(flash, 1) * 0.6)) / distance
        const radius = Math.max(diameter, 1 / dpr) / 2
        if (screenX < -100 || screenX > width + 100 || screenY < -100 || screenY > height + 100) continue
        const visible = Math.max(0, Math.min(1, progress * 1.6 - delay * 0.6))
        const edge = smoothstep(1, 4, depth) * (1 - smoothstep(90, 100, depth)) * visible ** 2
        const twinkle = 1 - 0.21 * (0.5 + 0.5 * Math.sin(time * (6 + flicker * 14) + phase * 40))
        projected.push({
          x: screenX,
          y: screenY,
          depth,
          radius,
          opacity: edge * Math.min(1, (diameter * dpr) ** 2 * twinkle * (1 + flash * 1.4)) * 0.56,
          lineOpacity: edge,
          tint
        })
      }

      context.lineWidth = 1
      for (let i = 0; i < projected.length; i++) {
        const start = projected[i]
        for (let j = i + 1; j < projected.length; j++) {
          const end = projected[j]
          const gap = Math.hypot(start.x - end.x, start.y - end.y)
          const layer = 1 - Math.abs(start.depth - end.depth) / 18
          if (gap >= lineDistance || layer <= 0) continue
          const opacity = (1 - gap / lineDistance) ** 2 * layer * 0.49 * Math.min(start.lineOpacity, end.lineOpacity)
          if (opacity < 0.004) continue
          const color = colors[start.tint].map((channel, index) => (channel + colors[end.tint][index]) / 2)
          context.strokeStyle = `rgba(${color.join(',')},${opacity})`
          context.beginPath()
          context.moveTo(start.x, start.y)
          context.lineTo(end.x, end.y)
          context.stroke()
        }
      }

      for (const particle of projected) {
        if (particle.opacity < 0.002) continue
        const extent = particle.radius * 3.5 + 1.5
        context.globalAlpha = particle.opacity
        context.drawImage(sprites[particle.tint], particle.x - extent, particle.y - extent, extent * 2, extent * 2)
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
      render()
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
    }
    const locatePointer = (event: PointerEvent) => {
      const rect = container.getBoundingClientRect()
      const x = event.clientX - rect.left
      const y = event.clientY - rect.top
      if (x >= 0 && y >= 0 && x <= width && y <= height) return { x, y }
      return null
    }
    const move = (event: PointerEvent) => {
      if (!visible || motion.matches || event.pointerType !== 'mouse') return
      const pointer = locatePointer(event)
      if (!pointer) return clearPointer()
      targetX = -((pointer.x / width) * 2 - 1) * 0.8
      targetY = ((pointer.y / height) * 2 - 1) * 0.8
    }
    const click = (event: PointerEvent) => {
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
      document.documentElement.removeEventListener('pointerleave', clearPointer)
      document.removeEventListener('visibilitychange', sync)
    }
  }, [isLight])

  return (
    <div
      aria-hidden="true"
      className="group pointer-events-none absolute inset-x-0 top-0 h-[min(1000px,100vh)] min-h-[760px] overflow-hidden [mask-image:linear-gradient(#000_60%,transparent)]">
      <div
        className="absolute inset-0 bg-cover bg-center light:invert light:mix-blend-multiply group-data-rendered:hidden"
        style={{ backgroundImage: `url("${fallback}")` }}
      />
      <canvas ref={ref} className="absolute inset-0 block size-full" />
    </div>
  )
}
