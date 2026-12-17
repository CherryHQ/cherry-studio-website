import { useInView, useReducedMotion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'

import { cn } from '@/lib/utils'
import { type Copy, paperArt } from './assets'
import type { PaperCopy } from './PaperHome'

const panel =
  'min-w-0 flex flex-col rounded-[1.125em] border border-[#e1e3e7] bg-white text-[#191a1c] shadow-[0_0.56em_1.69em_#1c172b1a]'
const muted = 'text-[.875em] text-[#67696f]'
const divider = 'h-px bg-[#e6e7e9]'

function usePanelPlayback(trigger: 'edge' | 'center' = 'edge') {
  const ref = useRef<HTMLDivElement>(null)
  const enteringFromTop = useRef(false)
  const visible = useInView(ref)
  const reduced = useReducedMotion()
  const [played, setPlayed] = useState(false)

  useEffect(() => {
    if (!visible) {
      enteringFromTop.current = (ref.current?.getBoundingClientRect().bottom ?? 0) <= 0
      setPlayed(false)
      return
    }
    if (reduced || played) return

    function checkPosition() {
      const bounds = ref.current?.getBoundingClientRect()
      if (!bounds) return
      const height = window.innerHeight
      // Check the threshold in the direction of travel so a fast scroll cannot skip it.
      const fromTop = enteringFromTop.current
      const edge = fromTop ? bounds.bottom : bounds.top
      const position = trigger === 'center' ? bounds.top + bounds.height / 2 : edge
      if (fromTop ? position >= height * 0.45 : position <= height * 0.55) {
        setPlayed(true)
      }
    }

    checkPosition()
    window.addEventListener('scroll', checkPosition, { passive: true })
    window.addEventListener('resize', checkPosition)
    return () => {
      window.removeEventListener('scroll', checkPosition)
      window.removeEventListener('resize', checkPosition)
    }
  }, [visible, played, reduced, trigger])

  return { ref, ready: reduced || played }
}

function Icon({ file, className }: { file: string; className: string }) {
  return <img src={paperArt(file)} alt="" loading="lazy" className={cn('shrink-0', className)} />
}

export function Research({ demo }: { demo: PaperCopy['demo'] }) {
  const { ref, ready } = usePanelPlayback('center')
  const stepDuration = 620
  return (
    <div ref={ref} className={cn(panel, 'w-[min(92%,31.56em)] gap-[.9375em] px-[1.375em] pt-[1.25em] pb-[1.375em]')}>
      <div className="flex items-center gap-[.625em] font-medium leading-[1.625]">
        <Icon file="bot.svg" className="size-[1.3125em]" />
        {demo.request}
      </div>
      <div className={divider} />
      {demo.steps.map(([step, value], i) => {
        const start = i * stepDuration
        const finish = ready ? `${start + stepDuration}ms` : undefined
        return (
          <div
            key={step}
            className={cn(
              'flex min-h-[1.67em] items-center gap-[.73em] text-[.9375em] text-[#303336]',
              ready ? 'motion-safe:transition-opacity motion-safe:duration-300' : 'motion-safe:opacity-40'
            )}
            style={{ transitionDelay: ready ? `${start}ms` : undefined }}>
            <span className="relative size-[1.13em] shrink-0" aria-hidden>
              <span
                className={cn(
                  'absolute inset-[6%] rounded-full border-[1.3px] border-[#adb4bc] motion-reduce:hidden',
                  ready && 'border-t-[#168562] motion-safe:animate-spin opacity-0 transition-opacity duration-150'
                )}
                style={{
                  animationDelay: `${start}ms`,
                  animationDuration: `${stepDuration}ms`,
                  animationIterationCount: 1,
                  transitionDelay: finish
                }}
              />
              <img
                alt=""
                src={paperArt('check.svg')}
                className={cn(
                  'size-full',
                  ready
                    ? 'motion-safe:transition motion-safe:duration-200'
                    : 'motion-safe:scale-50 motion-safe:opacity-0'
                )}
                style={{ transitionDelay: finish }}
              />
            </span>
            {step}
            <span
              className={cn(
                'ml-auto shrink-0 text-[.867em] text-[#67696f]',
                ready
                  ? 'motion-safe:transition motion-safe:duration-300'
                  : 'motion-safe:translate-x-2 motion-safe:opacity-0'
              )}
              style={{ transitionDelay: finish }}>
              {value}
            </span>
          </div>
        )
      })}
      <div
        className={cn(
          'flex min-h-[3.875em] items-center gap-[.75em] rounded-[.75em] border border-[#e9eaed] bg-[#f6f7f8] px-[1em] font-medium',
          ready
            ? 'motion-safe:transition motion-safe:duration-500 motion-safe:ease-out'
            : 'motion-safe:translate-y-3 motion-safe:opacity-0'
        )}
        style={{ transitionDelay: ready ? `${demo.steps.length * stepDuration + 220}ms` : undefined }}>
        <Icon file="presentation.svg" className="size-[1.5em]" />
        {demo.report}
        <Icon file="save.svg" className="ml-auto size-[1.125em]" />
      </div>
    </div>
  )
}

export function Briefing({ demo }: { demo: PaperCopy['demo'] }) {
  const { ref, ready } = usePanelPlayback('center')
  return (
    <div ref={ref} className={cn(panel, 'w-[min(92%,31.56em)] gap-[1em] px-[1.375em] py-[2.06em]')}>
      <div className="flex items-center gap-[.875em]">
        <Icon file="briefing.webp" className="size-[3em] opacity-90" />
        <div className="min-w-0 w-[18.625em]">
          <p className="font-semibold text-[1.125em]">{demo.briefing[0]}</p>
          <p className={cn(muted, 'mt-[.14em] leading-[1.57]')}>{demo.briefing[1]}</p>
        </div>
        <span
          className={cn(
            'shrink-0 text-[.875em] font-medium text-[#168562]',
            ready ? 'motion-safe:transition motion-safe:duration-400' : 'motion-safe:scale-90 motion-safe:opacity-0'
          )}>
          {demo.briefing[2]}
        </span>
      </div>
      <div className={divider} />
      {demo.runs.map(([day, summary], i) => {
        const start = 250 + (demo.runs.length - 1 - i) * 600
        return (
          <div
            key={day}
            className={cn(
              'flex min-h-[2.2em] items-center justify-between text-[.9375em] text-[#303336]',
              ready ? 'motion-safe:transition-opacity motion-safe:duration-300' : 'motion-safe:opacity-40'
            )}
            style={{ transitionDelay: ready ? `${start}ms` : undefined }}>
            <span className="flex items-center gap-[.667em] text-[#67696f]">
              <img
                alt=""
                src={paperArt('clock.svg')}
                className={cn(
                  'size-[1.067em] shrink-0',
                  ready &&
                    'motion-safe:rotate-360 motion-safe:transition-transform motion-safe:duration-500 motion-safe:ease-out'
                )}
                style={{ transitionDelay: ready ? `${start}ms` : undefined }}
              />
              {day} <time>08:30</time>
            </span>
            <span
              className={cn(
                ready
                  ? 'motion-safe:transition motion-safe:duration-400 motion-safe:ease-out'
                  : 'motion-safe:translate-y-2 motion-safe:opacity-0'
              )}
              style={{ transitionDelay: ready ? `${start + 300}ms` : undefined }}>
              {summary}
            </span>
            <Icon file="next.svg" className="size-[1.067em]" />
          </div>
        )
      })}
    </div>
  )
}

export function Knowledge({ c, demo }: { c: Copy; demo: PaperCopy['demo'] }) {
  const { ref, ready } = usePanelPlayback()
  const words = demo.answer.match(/[a-zA-Z0-9]+|./gu) ?? []
  return (
    <div ref={ref} className={cn(panel, 'w-[min(92%,33.125em)] gap-[1.125em] p-[1.625em]')}>
      <div className="flex items-center gap-[.65em] text-[1.0625em] font-medium leading-[1.65]">
        <Icon file="book.svg" className="size-[1.235em]" />
        {c.guidelines}
      </div>
      <div className={divider} />
      <p className="font-semibold text-[1.3125em] leading-[1.52]">{c.question}</p>
      <p className="relative text-[1.0625em] leading-[1.65] text-[#45484c]">
        <span className="sr-only">{demo.answer}</span>
        <span aria-hidden>
          {!ready && <span className="absolute top-0 left-0 tracking-widest motion-reduce:hidden">•••</span>}
          {words.map((word, i) => (
            <span
              key={i}
              className={ready ? 'motion-safe:transition-opacity motion-safe:duration-200' : 'motion-safe:opacity-0'}
              style={{ transitionDelay: ready ? `${(i / words.length) * 1100}ms` : undefined }}>
              {word}
            </span>
          ))}
        </span>
      </p>
      <div
        className={cn(
          'flex min-h-[4em] items-center gap-[.8em] rounded-[.8em] border border-[#dfe9f8] bg-[#eff4fd] px-[1.067em] text-[.9375em] text-[#2858b0]',
          ready
            ? 'motion-safe:transition motion-safe:delay-[1150ms] motion-safe:duration-400 motion-safe:ease-out'
            : 'motion-safe:translate-y-2 motion-safe:opacity-0'
        )}>
        <Icon file="source.svg" className="size-[1.33em]" />
        <span className="whitespace-pre-wrap">{c.source}</span>
        <Icon file="source-link.svg" className="size-[1em]" />
      </div>
    </div>
  )
}

export function Tools({ c, demo }: { c: Copy; demo: PaperCopy['demo'] }) {
  const { ref, ready } = usePanelPlayback()
  return (
    <div ref={ref} className={cn(panel, 'w-[min(92%,31.875em)] gap-[1.125em] p-[1.5625em]')}>
      <div className="flex min-h-[3em] items-center gap-[.75em] rounded-[.75em] border border-[#e9eaed] bg-[#f6f7f8] px-[.875em] text-[#6c6e74]">
        <Icon file="search.svg" className="size-[1.1875em]" />
        {c.search}
      </div>
      {c.tools.map(([name, description, status], i) => (
        <div
          key={name}
          className={cn(
            'flex min-h-[3.5em] items-center gap-[.875em]',
            ready
              ? 'motion-safe:transition motion-safe:duration-500 motion-safe:ease-out'
              : 'motion-safe:translate-y-3 motion-safe:opacity-0'
          )}
          style={{ transitionDelay: ready ? `${i * 230}ms` : undefined }}>
          <Icon file={['folder.webp', 'web.webp', 'github.webp'][i]} className="size-[2.625em]" />
          <div className="min-w-0 w-[19.75em]">
            <p className="font-medium leading-[1.56]">{name}</p>
            <p className={muted}>{i ? description : demo.filesystem}</p>
          </div>
          <span
            className={cn(
              'shrink-0 font-medium text-[.875em]',
              i < 2 && 'text-[#168562]',
              ready
                ? 'motion-safe:transition motion-safe:duration-300 motion-safe:ease-out'
                : 'motion-safe:scale-90 motion-safe:opacity-0'
            )}
            style={{ transitionDelay: ready ? `${i * 230 + 320}ms` : undefined }}>
            {status}
          </span>
        </div>
      ))}
    </div>
  )
}
