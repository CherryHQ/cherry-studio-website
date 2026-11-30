import { MeshGradient } from '@paper-design/shaders-react'
import { useReducedMotion } from 'framer-motion'

import { useTheme } from '@/hooks/useTheme'

// Soft, glowing colour fields in the manner of recent macOS wallpapers (original artwork, Paper Shaders' mesh
// gradient): sky blue, lilac and peach by day; indigo, magenta and ember at night.
const COLORS = {
  light: ['#7aa8ff', '#b59cff', '#ffb3c7', '#ffd6a8', '#e8eeff'],
  dark: ['#0b1440', '#3a1a8a', '#b0246e', '#e0642a', '#1a2f8f']
}

/** The mock desktop's wallpaper; it drifts slowly, and the shader pauses itself when off screen. */
export function Wallpaper() {
  const { isDark } = useTheme()
  const reduced = useReducedMotion() ?? false
  return (
    <MeshGradient
      aria-hidden="true"
      style={{ position: 'absolute', inset: 0 }}
      width="100%"
      height="100%"
      minPixelRatio={1}
      maxPixelCount={1400 * 900}
      colors={isDark ? COLORS.dark : COLORS.light}
      distortion={0.9}
      swirl={0.55}
      grainOverlay={0.06}
      speed={reduced ? 0 : 0.12}
    />
  )
}
