import { lazy, Suspense, useEffect, useRef } from 'react'

const AgentDelegationDemo = lazy(() => import('@/components/demos/agents/AgentDelegationDemo'))

export default function HeroShowcase() {
  const stageRef = useRef<HTMLDivElement>(null)
  const frameRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const stage = stageRef.current
    const frame = frameRef.current
    if (!stage || !frame) return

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
      cancelAnimationFrame(pending)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      stage.removeEventListener('pointermove', move)
      stage.removeEventListener('pointerleave', leave)
      motion.removeEventListener('change', leave)
    }
  }, [])

  return (
    <div ref={stageRef} className="mx-auto mt-[58px] w-full max-w-[1100px] [perspective:1800px]">
      <div
        ref={frameRef}
        className="home-hero-frame relative origin-top rounded-[14px] bg-[linear-gradient(180deg,#3a3a3a,#1c1c1c_40%)] p-px text-left shadow-[0_50px_120px_-30px_rgb(0_0_0/0.85),0_0_0_1px_rgb(0_0_0/0.5)] [transform-style:preserve-3d]">
        <div className="overflow-hidden rounded-[13px]">
          <Suspense
            fallback={
              <div aria-hidden="true" className="h-[558px] bg-[#141414] light:bg-card min-[601px]:h-[658px]" />
            }>
            <AgentDelegationDemo showcase />
          </Suspense>
        </div>
      </div>
    </div>
  )
}
