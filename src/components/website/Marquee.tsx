import { type CSSProperties, type ReactNode, useLayoutEffect, useRef, useState } from 'react'

import { cn } from '@/lib/utils'

/** Endless row adapted from Incidental AI Design Academy's MIT Marquee. */
export default function Marquee({
  children,
  reverse,
  seconds,
  delaySeconds,
  paused = false,
  pauseOnHover = true
}: {
  children: (hidden: boolean) => ReactNode
  reverse?: boolean
  seconds?: number
  delaySeconds?: number
  paused?: boolean
  pauseOnHover?: boolean
}) {
  const viewportRef = useRef<HTMLDivElement>(null)
  const groupRef = useRef<HTMLDivElement>(null)
  const [copies, setCopies] = useState(2)

  useLayoutEffect(() => {
    const viewport = viewportRef.current
    const group = groupRef.current
    if (!viewport || !group) return

    const measure = () => {
      const width = group.getBoundingClientRect().width
      if (width > 0) setCopies(Math.ceil(viewport.clientWidth / width) + 1)
    }
    const observer = new ResizeObserver(measure)
    observer.observe(viewport)
    observer.observe(group)
    measure()
    return () => observer.disconnect()
  }, [])

  return (
    <div
      ref={viewportRef}
      onFocus={(event) => {
        if (event.target.matches(':focus-visible')) {
          event.target.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'instant' })
        }
      }}
      className="group/marquee flex min-w-0 overflow-clip motion-safe:has-[:focus-visible]:overflow-hidden motion-reduce:overflow-x-auto motion-reduce:[scrollbar-width:none]">
      <div
        className={cn(
          'flex w-max shrink-0 motion-safe:animate-marquee has-[:focus-visible]:[animation-play-state:paused] has-[:focus-visible]:transform-none!',
          pauseOnHover && 'group-hover/marquee:[animation-play-state:paused]',
          reverse && 'motion-safe:[animation-direction:reverse]'
        )}
        style={
          {
            '--marquee-copies': copies,
            animationPlayState: paused ? 'paused' : undefined,
            animationDuration: seconds ? `${seconds}s` : undefined,
            animationDelay: delaySeconds ? `${delaySeconds}s` : undefined
          } as CSSProperties
        }>
        <div ref={groupRef} className="flex shrink-0">
          {children(false)}
        </div>
        {Array.from({ length: copies - 1 }, (_, index) => (
          <div key={index} aria-hidden="true" className="flex shrink-0 motion-reduce:hidden">
            {children(true)}
          </div>
        ))}
      </div>
    </div>
  )
}
