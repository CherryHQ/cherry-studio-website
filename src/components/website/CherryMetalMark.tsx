import { useInView, useReducedMotion } from 'framer-motion'
import { useEffect, useRef } from 'react'

import mark from '@/assets/images/cherry-mark.svg'
import texture from '@/assets/images/cherry-metal-texture.webp'

export default function CherryMetalMark({ size = 190, playing = true }: { size?: number | string; playing?: boolean }) {
  const host = useRef<HTMLDivElement>(null)
  const nearby = useInView(host, { once: true, margin: '300px 0px' })
  const reduced = useReducedMotion()

  useEffect(() => {
    const element = host.current
    if (!element || !nearby || reduced || !playing || !window.WebGL2RenderingContext) return

    let active = true
    let dispose: (() => void) | undefined
    const image = new Image()
    image.src = texture
    Promise.all([import('./mountCherryMetal'), image.decode()])
      .then(([{ mountCherryMetal }]) => {
        if (active) dispose = mountCherryMetal(element, image).dispose
      })
      .catch(() => {
        // Keep the static mark when the texture or WebGL context is unavailable.
        if (active) element.replaceChildren()
      })
    return () => {
      active = false
      dispose?.()
      element.removeAttribute('data-paper-shader')
    }
  }, [nearby, playing, reduced])

  return (
    <div aria-hidden="true" className="relative shrink-0" style={{ width: size, height: size }}>
      <div ref={host} className="peer absolute inset-0" />
      <span
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(125deg,#744650_12%,#ffe8df_32%,#9d656e_49%,#fff7f0_70%,#89535e_92%)] peer-data-[paper-shader]:hidden"
        style={{ mask: `url(${mark}) center / 86% 86% no-repeat` }}
      />
    </div>
  )
}
