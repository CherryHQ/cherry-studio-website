import { useReducedMotion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'

import { useDemoPlayback } from '../primitives/useDemoScript'

/** Play once in view. A manual selection stays pinned until playback is explicitly resumed. */
export function useMobileDemoTimeline<T extends { duration: number }>(frames: readonly T[]) {
  const ref = useRef<HTMLDivElement>(null)
  const visible = useDemoPlayback(ref)
  const reduced = useReducedMotion() ?? false
  const [index, setIndex] = useState(0)
  const [mode, setMode] = useState<'auto' | 'paused' | 'done'>('auto')
  const clock = useRef({ elapsed: 0 })
  const playing = mode === 'auto' && visible && !reduced
  const frame = frames[index]

  useEffect(() => {
    if (!playing) return
    const current = clock.current
    const start = performance.now()
    let completed = false
    const timer = window.setTimeout(
      () => {
        completed = true
        current.elapsed = 0
        if (index === frames.length - 1) setMode('done')
        else setIndex(index + 1)
      },
      Math.max(0, frame.duration - current.elapsed)
    )
    return () => {
      window.clearTimeout(timer)
      if (!completed) current.elapsed += performance.now() - start
    }
  }, [playing, index, frame.duration, frames.length])

  function seek(next: number) {
    setMode('paused')
    setIndex(next)
    clock.current = { elapsed: 0 }
  }
  function toggle() {
    if (reduced) {
      seek((index + 1) % frames.length)
      return
    }
    if (mode === 'done') seek(0)
    setMode(mode === 'auto' ? 'paused' : 'auto')
  }
  return { ref, frame, index, playing, reduced, seek, toggle }
}
