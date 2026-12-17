import { lazy, Suspense, useLayoutEffect, useRef } from 'react'

import { useHomeDesign } from './useHomeDesign'

const AgentDelegationDemo = lazy(() => import('@/components/demos/agents/AgentDelegationDemo'))

export default function HeroShowcase() {
  const { art } = useHomeDesign()
  const stageRef = useRef<HTMLDivElement>(null)
  const frameRef = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const stage = stageRef.current
    const frame = frameRef.current
    if (!stage || !frame) return

    // Fit the full desktop demo inside the original artwork, independently of the tilt animation.
    const fit = () => {
      frame.style.scale = String(stage.getBoundingClientRect().width / frame.offsetWidth)
    }
    const observer = new ResizeObserver(fit)
    fit()
    observer.observe(stage)

    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    let pending = 0
    let pointerX = 0
    let pointerY = 0
    const update = () => {
      pending = 0
      if (motion.matches) {
        frame.style.removeProperty('transform')
        return
      }

      const progress = Math.max(
        0,
        Math.min(1, (innerHeight - stage.getBoundingClientRect().top) / (innerHeight * 0.75))
      )
      const remaining = (1 - progress) ** 3
      frame.style.transform = `rotateX(${18 * remaining - pointerY * 2}deg) rotateY(${pointerX * 3}deg) scale(${1 - 0.08 * remaining}) translateY(${30 * remaining}px)`
    }
    const schedule = () => {
      if (!pending) pending = requestAnimationFrame(update)
    }
    const move = (event: PointerEvent) => {
      if (motion.matches || event.pointerType !== 'mouse') return
      const rect = stage.getBoundingClientRect()
      pointerX = (event.clientX - rect.left) / rect.width - 0.5
      pointerY = (event.clientY - rect.top) / rect.height - 0.5
      schedule()
    }
    const leave = () => {
      pointerX = 0
      pointerY = 0
      schedule()
    }
    schedule()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    stage.addEventListener('pointermove', move, { passive: true })
    stage.addEventListener('pointerleave', leave)
    motion.addEventListener('change', leave)

    return () => {
      observer.disconnect()
      cancelAnimationFrame(pending)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      stage.removeEventListener('pointermove', move)
      stage.removeEventListener('pointerleave', leave)
      motion.removeEventListener('change', leave)
    }
  }, [])

  return (
    <div className="relative z-[4] mx-auto mt-10 flex w-[calc(100%-20px)] max-w-[1220px] items-center justify-center overflow-clip rounded-[min(2vw,26px)] py-[clamp(10px,5vw-10px,56px)] text-left shadow-[0_28px_70px_#ffffff08] [mask-image:linear-gradient(#000_80%,#000e_88%,#0008_94%,transparent)] sm:mt-12">
      <img
        src={art.arcs}
        alt=""
        fetchPriority="high"
        className="absolute inset-0 size-full object-cover brightness-85 saturate-80"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[inherit] bg-[radial-gradient(ellipse_75%_95%_at_50%_0%,#fff2f06b,#ff9ca64d_35%,#ffffff24_70%,#ffffff08)] p-px opacity-80 [mask-image:linear-gradient(#000_0_0),linear-gradient(#000_0_0)] [mask-clip:content-box,border-box] [mask-composite:exclude]"
      />
      <div
        ref={stageRef}
        className="relative flex aspect-[1440/869] w-[calc(100%-20px)] max-w-[1020px] items-center justify-center [perspective:1800px] sm:w-[92%]">
        <div
          ref={frameRef}
          className="home-hero-frame absolute w-[1440px] rounded-[18px] bg-[linear-gradient(180deg,#3a3a3a,#1c1c1c_40%)] p-px shadow-[0_32px_80px_#00000073] [transform-style:preserve-3d]">
          <div className="overflow-hidden rounded-[17px]">
            <Suspense fallback={<div aria-hidden="true" className="h-[867px] bg-[#141414] light:bg-card" />}>
              <AgentDelegationDemo showcase />
            </Suspense>
          </div>
        </div>
      </div>
    </div>
  )
}
