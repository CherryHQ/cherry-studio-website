import { useReducedMotion } from 'framer-motion'
import { type PointerEvent, useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { cn } from '@/lib/utils'

const models = [
  ['GPT-5', '◎', '#10a37f', 'reasoning'],
  ['Claude Opus', 'A', '#d97757', 'writing'],
  ['Gemini 3 Pro', '✦', '#4285f4', 'vision'],
  ['DeepSeek V4', 'D', '#4d6bfe', 'coding']
] as const
const steps = [
  ['plan', 'plan()'],
  ['search', 'mcp.search'],
  ['read', 'kb.query'],
  ['write', 'notion.create']
] as const
const documents = ['📄 Product_Spec_v3.pdf', '🌐 docs.cherry-ai.com', '📁 /research/papers']
const smallCards = [
  [
    'market',
    'M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.8-3.8a6 6 0 0 1-7.9 7.9l-6.9 6.9a2.1 2.1 0 0 1-3-3l6.9-6.9a6 6 0 0 1 7.9-7.9z'
  ],
  ['translate', 'm5 8 6 6M4 14l6-6 2-3M2 5h12M7 2h1M22 22l-5-10-5 10M14 18h6'],
  ['quick', 'm13 2-9 12h8l-1 8 9-12h-8z'],
  ['sync', 'M21 12a9 9 0 0 1-15 6.7L3 16M3 12a9 9 0 0 1 15-6.7L21 8M21 3v5h-5M3 21v-5h5']
] as const

function ModelPreview() {
  const { t } = useTranslation()
  const [active, setActive] = useState(0)
  const reducedMotion = useReducedMotion()

  useEffect(() => {
    if (reducedMotion) return
    const timer = window.setInterval(() => setActive((row) => (row + 1) % models.length), 1800)
    return () => window.clearInterval(timer)
  }, [reducedMotion])

  return (
    <div className="relative flex w-[72%] flex-col gap-1.5">
      <span
        className="absolute inset-x-0 top-0 h-9 rounded-[10px] border border-[#2e2e2e] bg-[#222] light:bg-white light:border-[#e2d9db] transition-transform duration-550 ease-[cubic-bezier(.22,.8,.2,1)] motion-reduce:transition-none"
        style={{ transform: `translateY(${active * 42}px)` }}
      />
      {models.map(([name, symbol, color, role], index) => (
        <div
          key={name}
          className={cn(
            'relative flex h-9 items-center gap-2.5 rounded-[10px] px-3 text-[13px] text-[#9a9a9a] light:text-[#625963] transition-colors duration-400',
            index === active && 'text-white light:text-[#28242a]'
          )}>
          <span
            style={{ backgroundColor: color }}
            className="grid size-[18px] shrink-0 place-items-center rounded-[5px] text-[9px] font-bold text-white">
            {symbol}
          </span>
          {name}
          <small
            className={cn(
              'ml-auto text-[11px] text-[#929299] light:text-[#6a616a]',
              index === active && 'text-[#ff8a91] light:text-[#a13450]'
            )}>
            {t(`home_page.design.preview.${role}`)}
          </small>
        </div>
      ))}
    </div>
  )
}

function AgentPreview() {
  const { t } = useTranslation()
  const [step, setStep] = useState(0)
  const reducedMotion = useReducedMotion()
  const current = reducedMotion ? steps.length : step

  useEffect(() => {
    if (reducedMotion) return
    const timer = window.setTimeout(() => setStep((step + 1) % (steps.length + 1)), step === steps.length ? 1600 : 1100)
    return () => window.clearTimeout(timer)
  }, [step, reducedMotion])

  return (
    <div className="flex w-[78%] flex-col gap-2.5">
      {steps.map(([key, command], index) => (
        <div
          key={key}
          className={cn(
            'flex items-center gap-2.5 text-[12.5px] text-[#929299] light:text-[#766c74] transition-colors duration-400',
            index < current && 'text-[#ddd] light:text-[#332c34]'
          )}>
          <span
            className={cn(
              'grid size-[18px] shrink-0 place-items-center rounded-full border-[1.5px] border-[#333] light:border-[#9e9299] transition-colors duration-400',
              index < current && 'border-[#ff5c66] bg-[#ff5c66] light:border-[#af3e59] light:bg-[#af3e59]',
              index === current &&
                'animate-[spin_.8s_linear_infinite] border-[#ff5c66] border-t-transparent light:border-[#af3e59] light:border-t-transparent'
            )}>
            <svg
              width="10"
              height="10"
              viewBox="0 0 24 24"
              fill="none"
              stroke="white"
              strokeWidth="3.5"
              aria-hidden="true"
              className={cn(
                'scale-[.4] opacity-0 transition duration-400',
                index < current && 'scale-100 opacity-100'
              )}>
              <path d="M20 6 9 17l-5-5" />
            </svg>
          </span>
          {t(`home_page.design.preview.${key}`)}
          <code className="ml-auto text-[10.5px] text-[#919198] light:text-[#766c74]">{command}</code>
        </div>
      ))}
    </div>
  )
}

function KnowledgePreview() {
  const { t } = useTranslation()
  const list = useRef<HTMLDivElement>(null)
  const reducedMotion = useReducedMotion()
  useEffect(() => {
    if (!list.current || reducedMotion) return
    const bars = Array.from(list.current.querySelectorAll<HTMLElement>('[data-index-progress]'))
    const animations = bars.map((bar, index) => {
      const start = 400 + index * 900
      return bar.animate(
        [
          { transform: 'scaleX(0)', offset: 0 },
          { transform: 'scaleX(0)', offset: start / 6000, easing: 'cubic-bezier(.22,.8,.2,1)' },
          { transform: 'scaleX(1)', offset: (start + 1600) / 6000 },
          { transform: 'scaleX(1)', offset: 1 }
        ],
        { duration: 6000, iterations: Infinity }
      )
    })
    return () => {
      for (const animation of animations) animation.cancel()
    }
  }, [reducedMotion])
  return (
    <div ref={list} className="flex w-4/5 flex-col gap-2">
      {documents.map((name) => (
        <div
          key={name}
          className="flex h-[38px] items-center gap-2.5 rounded-[10px] border border-[#222] bg-[#1a1a1a] px-3 text-xs leading-normal text-[#bbb] light:text-[#564b55] light:bg-white light:border-[#e4dcdf]">
          {name}
          <span className="ml-auto h-[3px] w-[70px] overflow-hidden rounded-xs bg-[#262626] light:bg-[#e8dfe1]">
            <span data-index-progress="" className="block h-full origin-left rounded-xs bg-[#ff5c66]" />
          </span>
        </div>
      ))}
      <div className="mt-1.5 flex items-center justify-center gap-1.5 text-[11px] text-[#6a6a6a] light:text-[#6b6069]">
        <svg
          aria-hidden="true"
          width="11"
          height="11"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2">
          <rect x="5" y="11" width="14" height="10" rx="2" />
          <path d="M8 11V7a4 4 0 0 1 8 0v4" />
        </svg>
        {t('home_page.design.preview.indexed')}
      </div>
    </div>
  )
}

const largeCards = [
  ['models', ModelPreview],
  ['agents', AgentPreview],
  ['knowledge', KnowledgePreview]
] as const

function moveHighlight(event: PointerEvent<HTMLLIElement>) {
  const card = event.currentTarget
  const bounds = card.getBoundingClientRect()
  card.style.setProperty('--mx', `${event.clientX - bounds.left}px`)
  card.style.setProperty('--my', `${event.clientY - bounds.top}px`)
}

export default function WhySection() {
  const { t } = useTranslation()
  const section = useRef<HTMLElement>(null)
  useEffect(() => {
    if (!section.current || !('IntersectionObserver' in window)) return
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.removeAttribute('data-pending')
            observer.unobserve(entry.target)
          }
        }
      },
      { threshold: 0.18, rootMargin: '0px 0px -40px 0px' }
    )
    for (const element of section.current.querySelectorAll('.home-feature-reveal')) {
      element.setAttribute('data-pending', '')
      observer.observe(element)
    }
    return () => observer.disconnect()
  }, [])

  return (
    <section
      ref={section}
      id="features"
      aria-labelledby="home-workspace-heading"
      className="py-[104px] leading-normal text-white light:text-foreground">
      <div className="home-container">
        <header className="home-feature-reveal mx-auto max-w-[680px] text-center">
          <h2 id="home-workspace-heading" className="home-heading [text-wrap:wrap]">
            {t('home_page.design.workspace_title')}
          </h2>
          <p className="home-subtitle mt-4">{t('home_page.design.workspace_subtitle')}</p>
        </header>
        <ul className="home-section-content grid gap-[18px] min-[1001px]:grid-cols-3">
          {largeCards.map(([id, Preview], index) => (
            <li
              key={id}
              onPointerMove={moveHighlight}
              className="home-feature-reveal home-feature-card home-card-surface relative overflow-hidden rounded-[20px] px-[26px] pt-[26px] pb-7 hover:border-white/[0.17]"
              style={{ animationDelay: `${index * 90}ms` }}>
              <div
                aria-hidden="true"
                className="relative mb-6 flex h-[200px] items-center justify-center overflow-hidden rounded-[14px] border border-[#1f1f1f] bg-[#141414] light:bg-[#f7f4f3] light:border-[#ebe5e5]">
                <Preview />
              </div>
              <h3 className="[font-family:var(--home-display)] text-[19px] font-medium tracking-[-.015em]">
                {t(`home_page.design.cards.${id}.title`)}
              </h3>
              <p className="mt-2 text-[14.5px] leading-[1.6] text-muted-foreground">
                {t(`home_page.design.cards.${id}.body`)}
              </p>
            </li>
          ))}
        </ul>
        <ul className="mt-[18px] grid gap-[18px] min-[601px]:grid-cols-2 min-[1001px]:grid-cols-4">
          {smallCards.map(([id, path], index) => (
            <li
              key={id}
              className="home-feature-reveal group home-card-surface rounded-[18px] p-[22px] transition-colors duration-400 hover:border-white/[0.17] hover:bg-[#1b1b1b]"
              style={{ animationDelay: `${index * 90}ms` }}>
              <span className="mb-4 grid size-9 place-items-center rounded-[10px] bg-[#242426] text-[#e4e4e8] light:bg-[#f8e9e8] light:text-[#943a51] ring-1 ring-inset ring-white/[0.07] transition duration-500 ease-[cubic-bezier(.22,.8,.2,1)] group-hover:bg-[#ff5c66]/14 group-hover:ring-[#ff5c66]/20 group-hover:text-[#ff5c66] motion-safe:group-hover:-rotate-[8deg]">
                <svg
                  aria-hidden="true"
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8">
                  <path d={path} />
                </svg>
              </span>
              <h3 className="text-[15px] font-semibold">{t(`home_page.design.cards.${id}.title`)}</h3>
              <p className="mt-1.5 text-[13.5px] leading-[1.55] text-muted-foreground">
                {t(`home_page.design.cards.${id}.body`)}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
