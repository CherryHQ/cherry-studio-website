import { useLayoutEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { useTheme } from '@/hooks/useTheme'

const features = ['agents', 'tasks', 'knowledge', 'creation'] as const
type Feature = (typeof features)[number]

export default function CapabilitiesSection() {
  const { resolvedTheme } = useTheme()
  const { t, i18n } = useTranslation()
  const language = i18n.resolvedLanguage?.startsWith('zh') ? 'zh' : 'en'
  const [active, setActive] = useState<Feature | null>(null)
  const sectionRef = useRef<HTMLElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const viewportRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLUListElement>(null)

  useLayoutEffect(() => {
    const section = sectionRef.current
    const panel = panelRef.current
    const viewport = viewportRef.current
    const track = trackRef.current
    if (!section || !panel || !viewport || !track) return

    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const previews = Array.from(track.querySelectorAll<HTMLElement>('[data-preview]'))
    let frame = 0
    let travel = 0
    let top = 0
    const update = () => {
      frame = 0
      if (travel) {
        const offset = Math.min(travel, Math.max(0, top - section.getBoundingClientRect().top))
        viewport.toggleAttribute('data-content-left', offset > 1)
        viewport.toggleAttribute('data-content-right', travel - offset > 1)
        track.style.transform = `translate3d(${-offset}px, 0, 0)`
      }
      if (motion.matches || document.hidden) {
        setActive(null)
        return
      }

      const center = viewport.getBoundingClientRect().left + viewport.clientWidth / 2
      const height = window.innerHeight
      const index = previews.findIndex((preview) => {
        const box = preview.getBoundingClientRect()
        return box.left <= center && box.right >= center && box.top < height * 0.68 && box.bottom > height * 0.32
      })
      setActive(features[index] ?? null)
    }
    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(update)
    }
    const measure = () => {
      // On short screens, let the heading scroll out until the bottom of the panel is in view.
      top = Math.min(72, window.innerHeight - panel.offsetHeight)
      travel = motion.matches ? 0 : Math.max(0, track.offsetWidth - viewport.clientWidth)
      section.toggleAttribute('data-pinned', travel > 0)
      section.style.height = travel ? `${panel.offsetHeight + travel}px` : ''
      panel.style.top = travel ? `${top}px` : ''
      if (travel) {
        viewport.scrollLeft = 0
      } else {
        track.style.removeProperty('transform')
      }
      update()
    }
    const observer = new ResizeObserver(measure)
    observer.observe(panel)
    observer.observe(track)
    observer.observe(viewport)
    measure()
    window.addEventListener('resize', measure)
    window.addEventListener('scroll', schedule, { passive: true })
    viewport.addEventListener('scroll', schedule, { passive: true })
    document.addEventListener('visibilitychange', update)
    motion.addEventListener('change', measure)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', measure)
      window.removeEventListener('scroll', schedule)
      viewport.removeEventListener('scroll', schedule)
      document.removeEventListener('visibilitychange', update)
      motion.removeEventListener('change', measure)
      window.cancelAnimationFrame(frame)
      section.removeAttribute('data-pinned')
      section.style.removeProperty('height')
      panel.style.removeProperty('top')
      track.style.removeProperty('transform')
    }
  }, [])

  return (
    <section
      ref={sectionRef}
      id="home-capabilities"
      aria-labelledby="home-capabilities-title"
      className="group/how relative">
      <div
        ref={panelRef}
        className="top-[72px] flex min-h-[calc(100svh-72px)] flex-col justify-center py-[clamp(20px,4svh,48px)] group-data-[pinned]/how:sticky motion-reduce:min-h-0">
        <header className="home-container text-center">
          <h2 id="home-capabilities-title" className="home-heading">
            {t('home_page.design.how_title')}
          </h2>
          <p className="home-subtitle mt-4">{t('home_page.design.how_subtitle')}</p>
        </header>
        <div
          ref={viewportRef}
          className="home-capability-viewport home-section-content @container relative isolate w-full overflow-x-auto group-data-[pinned]/how:overflow-x-clip motion-reduce:overflow-visible">
          <ul
            ref={trackRef}
            className="flex w-max items-start gap-7 [--card-width:min(680px,calc(100vw-64px),max(300px,80svh))] px-[calc((100cqw-var(--card-width))/2)] [@media(max-height:520px)_and_(min-width:600px)]:[--card-width:min(720px,calc(100vw-64px),160svh)] motion-reduce:px-8 group-data-[pinned]/how:will-change-transform motion-reduce:w-full motion-reduce:flex-col motion-reduce:items-center motion-reduce:gap-12">
            {features.map((feature, index) => {
              const variant = `${feature}-${language}-${resolvedTheme}`
              const poster = new URL(`../../../assets/images/home/capability-previews/${variant}.webp`, import.meta.url)
                .href
              const clip = new URL(`../../../assets/images/home/capability-previews/${variant}.mp4`, import.meta.url)
                .href
              return (
                <li key={feature} className="w-(--card-width) shrink-0">
                  <article id={`capability-${feature}`}>
                    <p className="flex items-center gap-2.5 font-mono text-sm leading-none font-medium tracking-[0.04em] text-[#ff9099] light:text-[#a43651] light:after:bg-[#a43651]/40 after:h-px after:w-8 after:bg-[#ff9099]/35">
                      0{index + 1}
                    </p>
                    <h3 className="mt-2 mb-4 [font-family:var(--home-display)] text-[clamp(18px,2.1vw,25px)] leading-tight font-medium text-white light:text-foreground">
                      {t(`home_page.design.features.${feature}.title`)}
                    </h3>
                    <div
                      data-preview
                      className="relative aspect-video w-full self-center overflow-hidden rounded-[13px] bg-[#141414] ring-1 ring-white/[0.12] [grid-area:1/2/span_3] light:bg-card light:ring-border light:shadow-[0_8px_24px_-18px_#795461]">
                      <img
                        src={poster}
                        alt={t(`home_page.design.features.${feature}.image_alt`)}
                        loading="lazy"
                        decoding="async"
                        width="1024"
                        height="576"
                        className="block size-full"
                      />
                      {active === feature && (
                        <video
                          key={variant}
                          src={clip}
                          poster={poster}
                          autoPlay
                          muted
                          playsInline
                          loop
                          tabIndex={-1}
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 size-full"
                        />
                      )}
                    </div>
                    <p className="mt-4 max-w-[62ch] text-pretty text-[15px] leading-[1.65] text-muted-foreground">
                      {t(`home_page.design.features.${feature}.description`)}
                    </p>
                  </article>
                </li>
              )
            })}
          </ul>
        </div>
      </div>
    </section>
  )
}
