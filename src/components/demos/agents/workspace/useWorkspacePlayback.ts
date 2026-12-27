import { useInView, useReducedMotion } from 'framer-motion'
import { type RefObject, useEffect, useRef, useState } from 'react'

// The DOM at rest is the finished conversation. Canceling the timeline restores this
// poster exactly, including after switching languages or replaying from the end.
function createTimeline(stage: HTMLElement, reduced: boolean, onEnd: () => void) {
  const tracks: Animation[] = []
  const parts = (part: string) => Array.from(stage.querySelectorAll<HTMLElement>(`[data-part="${part}"]`))
  const animate = (node: Element, frames: Keyframe[], delay: number, duration: number, easing = 'linear') => {
    const animation = node.animate(frames, { delay, duration, easing, fill: 'both' })
    tracks.push(animation)
    return animation
  }
  const appear = (node: Element, at: number) =>
    animate(
      node,
      [
        { opacity: 0, transform: reduced ? 'none' : 'translateX(10px)' },
        { opacity: 1, transform: 'none' }
      ],
      at,
      300,
      'ease-out'
    )
  const show = (node: Element, start: number, end: number) =>
    animate(
      node,
      [{ opacity: 0 }, { opacity: 1, offset: 0.02 }, { opacity: 1, offset: 0.98 }, { opacity: 0 }],
      start,
      end - start
    )
  const [composer] = parts('composer')
  const [input] = parts('input')
  const [file] = parts('file')
  const [pages] = parts('pages')
  const [send] = parts('send')
  const [preview] = parts('preview')
  const frame = stage.getBoundingClientRect()
  const scale = frame.width / stage.offsetWidth
  const slideHeight = pages.children[1].getBoundingClientRect().top - pages.children[0].getBoundingClientRect().top
  const sendRect = send.getBoundingClientRect()
  const fileRect = file.getBoundingClientRect()
  const lift = reduced ? 0 : 245

  // Draft, submit, generate and export.
  animate(parts('intro')[0], [{ opacity: 1 }, { opacity: 0 }], 2440, 300)
  animate(composer, [{ transform: `translateY(-${lift}px)` }, { transform: 'none' }], 2460, 550, 'ease-in-out')
  // Advance the caret at real glyph boundaries in mixed Chinese and Latin text.
  const text = input.firstChild
  if (text && !reduced) {
    const range = document.createRange()
    range.setStart(text, 0)
    const typing = Array.from({ length: (text.textContent?.length ?? 0) + 1 }, (_, offset) => {
      range.setEnd(text, offset)
      return { width: `${range.getBoundingClientRect().width / scale + 1}px`, easing: 'step-end' }
    })
    animate(input, typing, 50, 1850)
  }
  animate(input, [{ opacity: 1 }, { opacity: 0 }], 2460, 120)
  animate(
    send,
    [{ opacity: 1 }, { opacity: 0, offset: 0.03 }, { opacity: 0, offset: 0.97 }, { opacity: 0.4 }],
    2460,
    3490
  )
  for (const node of parts('busy')) show(node, 2500, 5950)
  appear(parts('idle')[0], 5950)
  appear(parts('user')[0], 2700)
  appear(parts('reply')[0], 3020)
  const checks = parts('check')
  const spinners = parts('spinner')
  const thumbnails = parts('thumbnail')
  parts('step').forEach((node, index) => {
    const start = 3220 + index * 890
    appear(node, start)
    show(spinners[index], start, start + 780)
    if (!reduced) animate(spinners[index], [{ transform: 'rotate(0)' }, { transform: 'rotate(360deg)' }], start, 780)
    animate(checks[index], [{ opacity: 0 }, { opacity: 1 }], start + 780, 90)
    appear(thumbnails[index], 4150 + index * 380)
  })
  appear(parts('output')[0], 5950)

  // ReportArtifactFileCard opens on its body. The dropdown is a separate action.
  show(parts('hover')[0], 7150, 7890)
  animate(
    parts('format')[0],
    [{ opacity: 1 }, { opacity: 0, offset: 0.02 }, { opacity: 0, offset: 0.98 }, { opacity: 1 }],
    7150,
    740
  )
  animate(
    file,
    [{ backgroundColor: 'var(--accent)' }, { backgroundColor: 'var(--accent)' }],
    7150,
    740
  ).effect?.updateTiming({ fill: 'none' })
  if (!reduced) {
    const pointer = (x: number, y: number, at: number) => {
      const move = (dx: number, dy: number, scale = 1) => `translate(${x + dx}px,${y + dy}px) scale(${scale})`
      animate(
        parts('cursor')[0],
        [
          { opacity: 0, transform: move(-200, 40) },
          { opacity: 1, transform: move(-160, 8), offset: 0.2 },
          { opacity: 1, transform: move(0, 0), offset: 0.7 },
          { opacity: 1, transform: move(0, 0, 0.8), offset: 0.8 },
          { opacity: 0, transform: move(0, 0) }
        ],
        at - 1040,
        1300,
        'ease-in-out'
      ).effect?.updateTiming({ fill: 'none' })
    }
    pointer(
      (sendRect.left - frame.left + sendRect.width / 2) / scale,
      (sendRect.top - frame.top + sendRect.height / 2) / scale - lift,
      2330
    )
    pointer(
      (fileRect.left - frame.left + fileRect.width * 0.36) / scale,
      (fileRect.top - frame.top + fileRect.height / 2) / scale,
      7510
    )
  }

  // PowerPoint previews scroll vertically with a 20px gap between pages.
  const last = animate(
    preview,
    [
      { opacity: 0, transform: reduced ? 'none' : 'translateX(24px)' },
      { opacity: 1, transform: 'none', offset: 0.065 },
      { opacity: 1, transform: 'none', offset: 0.925 },
      { opacity: 0, transform: 'none' }
    ],
    7650,
    5500
  )
  const scroll = (i: number) => `translateY(${(-i * slideHeight) / scale}px)`
  const changes = [7650, 9630, 11280, 13150]
  const frames: Keyframe[] = []
  parts('number').forEach((node, index) => {
    const start = changes[index]
    const end = changes[index + 1]
    show(node, start, end)
    const offset = (time: number) => (time - changes[0]) / 5500
    const duration = reduced ? 0 : 220
    frames.push(
      { transform: scroll(index), offset: offset(index === 0 ? start : start + duration) },
      { transform: scroll(index), offset: offset(index === 2 ? end : end - duration), easing: 'ease-in-out' }
    )
  })
  animate(pages, frames, changes[0], 5500)
  last.onfinish = onEnd
  return tracks
}

export function useWorkspacePlayback(stage: RefObject<HTMLDivElement>) {
  const tracks = useRef<Animation[]>([])
  const [playing, setPlaying] = useState(false)
  const visible = useInView(stage)
  const reduced = useReducedMotion()
  useEffect(() => {
    if (!visible) setPlaying(false)
  }, [visible])
  useEffect(() => {
    if (!playing || !stage.current) return
    if (!tracks.current.length) {
      tracks.current = createTimeline(stage.current, !!reduced, () => {
        for (const track of tracks.current) track.cancel()
        tracks.current = []
        setPlaying(false)
      })
    } else {
      for (const track of tracks.current) if (track.playState === 'paused') track.play()
    }
    return () => {
      for (const track of tracks.current) if (track.playState === 'running') track.pause()
    }
  }, [playing, reduced, stage])
  useEffect(
    () => () => {
      for (const track of tracks.current) track.cancel()
      tracks.current = []
    },
    []
  )
  return { playing, toggle: () => setPlaying((value) => !value) }
}
