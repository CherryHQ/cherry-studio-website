import { useMotionValueEvent, useReducedMotion, useSpring } from 'framer-motion'
import { type PointerEvent, useRef, useState } from 'react'

import { spring } from '@/lib/motion'

export function FooterWordmark({ paper }: { paper: boolean }) {
  const reducedMotion = useReducedMotion()
  const highlight = useRef<HTMLDivElement>(null)
  const highlightX = useSpring(0, spring.settle)
  const [active, setActive] = useState(false)

  useMotionValueEvent(highlightX, 'change', (x) => {
    highlight.current?.style.setProperty('--highlight-x', `${x}px`)
  })

  function followPointer(event: PointerEvent<HTMLDivElement>) {
    if (reducedMotion || !event.isPrimary) return
    const x = event.clientX - event.currentTarget.getBoundingClientRect().left
    if (active) {
      highlightX.set(x)
    } else {
      highlightX.jump(x)
      setActive(true)
    }
  }

  const letters = (
    <svg viewBox={paper ? '0 0 1632 303' : '0 0 1632 308'} className="w-full overflow-visible fill-none stroke-current">
      <text
        x="-5"
        dx="0 0 0 0 0 13"
        y="228"
        fontSize={271}
        letterSpacing="-15"
        textLength="1624"
        lengthAdjust="spacingAndGlyphs">
        Cherry Studio
      </text>
    </svg>
  )

  return (
    <div
      aria-hidden="true"
      onPointerEnter={followPointer}
      onPointerMove={followPointer}
      onPointerLeave={() => setActive(false)}
      onPointerCancel={() => setActive(false)}
      onPointerUp={(event) => {
        if (event.pointerType !== 'mouse') setActive(false)
      }}
      className="relative w-full select-none font-medium [mask-image:linear-gradient(black_20%,transparent_125%)] [--line:4] sm:[--line:2.5] lg:[--line:1.65] xl:[--line:1.35] 2xl:[--line:1.1]">
      <div className="opacity-50 [stroke-width:var(--line)]">{letters}</div>
      <div
        ref={highlight}
        data-active={active}
        className="pointer-events-none absolute inset-0 text-[var(--ink)] opacity-0 [stroke-width:calc(var(--line)*1.25)] [mask-image:radial-gradient(ellipse_clamp(80px,15vw,260px)_135%_at_var(--highlight-x,50%)_40%,black_10%,transparent_100%)] transition-opacity duration-300 data-[active=true]:opacity-100 motion-reduce:hidden">
        {letters}
      </div>
    </div>
  )
}
