import { useReducedMotion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'

import { useDemoPlayback } from './useDemoScript'

export const featureHoldMs = 5000

// Keep the original illustration visible until its midpoint reaches the middle of the viewport.
// Once started, finish the sequence even if the user scrolls a little further.
export function useCenteredPlayback() {
  const ref = useRef<HTMLDivElement>(null)
  const visible = useDemoPlayback(ref)
  const reduced = useReducedMotion()
  const [started, setStarted] = useState(false)
  const enabled = visible && !reduced

  useEffect(() => {
    if (!enabled) {
      setStarted(false)
      return
    }
    if (started) return
    const checkCenter = () => {
      const rect = ref.current?.getBoundingClientRect()
      if (!rect) return
      const midpoint = rect.top + rect.height / 2
      // A short hero at the very top can't be scrolled down into the center on tall screens.
      const center = window.innerHeight / 2
      const centeredAtLoad = window.scrollY === 0 && rect.top === 0 && rect.bottom >= center
      if (centeredAtLoad || Math.abs(midpoint - center) <= window.innerHeight * 0.09) setStarted(true)
    }
    checkCenter()
    window.addEventListener('scroll', checkCenter, { passive: true })
    window.addEventListener('resize', checkCenter)
    return () => {
      window.removeEventListener('scroll', checkCenter)
      window.removeEventListener('resize', checkCenter)
    }
  }, [enabled, started])

  return { ref, playing: enabled && started }
}

export function useFeatureSteps(durations: readonly (number | null)[], paused = false) {
  const { ref, playing } = useCenteredPlayback()
  const running = playing && !paused
  const [step, setStep] = useState(0)
  const duration = durations[step]
  useEffect(() => {
    if (!running) {
      setStep(0)
      return
    }
    if (duration == null) return
    const timer = window.setTimeout(() => setStep((step + 1) % durations.length), duration)
    return () => window.clearTimeout(timer)
  }, [running, step, duration, durations.length])

  return { ref, step: running ? step : -1, setStep }
}
