import { m, useInView, useReducedMotion } from 'framer-motion'
import { ArrowRight, ArrowUpRight, ChevronDown, CirclePlay, Download } from 'lucide-react'
import { useRef } from 'react'

import { chineseModelFamilies } from '@/content/demos/modelFamilies'
import { cn } from '@/lib/utils'
import { art, type Copy } from './assets'
import { ProductArt } from './ProductArt'

const internationalProviders = {
  OpenAI: art('7-icon1.svg'),
  Anthropic: art('7-icon2.svg'),
  DeepSeek: art('7-icon4.svg'),
  'Mistral AI': art('7-icon3.svg'),
  Perplexity: art('7-icon6.svg')
}

function GlassMark() {
  const ref = useRef<HTMLDivElement>(null)
  const visible = useInView(ref)
  const reduced = useReducedMotion()
  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="relative mx-auto aspect-square w-[min(84%,360px)] md:mr-[2%] md:w-[90%]">
      <div className="absolute bottom-0 left-[18%] h-[6%] w-[60%] rounded-[100%] bg-[radial-gradient(ellipse,rgba(36,15,19,0.14),transparent_68%)] blur-[6px] group-data-[dark=true]/site:bg-black/60" />
      <m.img
        alt=""
        fetchPriority="high"
        className="relative size-full object-contain"
        animate={visible && !reduced ? { y: ['0%', '-1.6%', '0%'], rotate: [0, 1.8, 0] } : { y: '0%', rotate: 0 }}
        transition={visible && !reduced ? { duration: 8, ease: 'easeInOut', repeat: Infinity } : { duration: 0 }}
        src={art('cherry-glass.webp')}
      />
    </div>
  )
}

export function StudioHero({
  c,
  zh,
  play,
  showModels
}: {
  c: Copy
  zh: boolean
  play: () => void
  showModels?: () => void
}) {
  return (
    <>
      <section className="grid items-center gap-8 pt-12 pb-10 md:min-h-[clamp(560px,45.83vw,880px)] md:grid-cols-[51%_49%] md:gap-0 md:py-[min(4.16vw,80px)]">
        <div className="flex flex-col items-start">
          <a
            href="/mobile"
            className="group/news flex items-center gap-2.5 text-[clamp(13px,.89vw,17px)] text-[var(--sub)] hover:text-[var(--ink)]">
            <span className="mx-1 size-2 rounded-full bg-[#ff505a] ring-4 ring-[#ff505a]/10" />
            {c.studio.news}
            <ArrowUpRight className="size-[1.1em] transition-transform motion-safe:group-hover/news:translate-x-0.5" />
          </a>
          <h1
            className={cn(
              'mt-[clamp(24px,1.9vw,36px)] whitespace-pre-line font-medium',
              zh
                ? 'text-[clamp(40px,12.6vw,78px)] leading-[1.13] tracking-[-.04em] md:text-[min(5.72vw,110px)]'
                : 'text-[clamp(32px,10.55vw,70px)] leading-[1.035] tracking-[-.066em] md:text-[min(4.92vw,94px)]'
            )}>
            {c.studio.title}
            <span
              aria-hidden="true"
              className="ml-[.065em] inline-block size-[.128em] rounded-full bg-[#ff505a] align-baseline"
            />
          </h1>
          <p
            className={cn(
              'mt-[clamp(22px,1.88vw,36px)] text-[clamp(16px,1.24vw,24px)] leading-[1.62] text-[var(--sub)]',
              zh ? 'max-w-[21em] text-pretty' : 'max-w-[27em] tracking-[-.022em]'
            )}>
            {c.studio.subtitle}
          </p>
          <div className="mt-[clamp(28px,2.5vw,48px)] flex flex-wrap items-center gap-x-[clamp(18px,1.9vw,36px)] gap-y-4 font-medium text-[clamp(13px,1.04vw,20px)] tracking-[-.018em] max-[365px]:gap-x-3">
            <a
              className="inline-flex h-[clamp(48px,3.34vw,64px)] items-center gap-2.5 rounded-[.78em] bg-[var(--ink)] px-[1.32em] text-[var(--paper)] transition-opacity hover:opacity-80 max-[365px]:px-3"
              href="/download">
              <Download className="size-[1.1em]" strokeWidth={1.8} />
              {c.desktop}
            </a>
            <button
              type="button"
              onClick={play}
              aria-label={c.play}
              className="inline-flex min-h-11 cursor-pointer items-center gap-[.55em] whitespace-nowrap hover:opacity-70">
              <CirclePlay className="size-[1.4em]" strokeWidth={1.5} />
              {c.studio.watch}
            </button>
          </div>
          <p className="mt-4 text-[clamp(12px,.84vw,16px)] text-[var(--sub)] opacity-85">{c.studio.platforms}</p>
        </div>
        <GlassMark />
      </section>
      <div className="flex flex-col items-center justify-between gap-6 border-y border-[var(--edge)] py-7 lg:min-h-[min(7.82vw,150px)] lg:flex-row lg:py-5">
        <a
          href={showModels ? '#workspace' : '#feature-1'}
          onClick={showModels}
          className="flex items-center gap-2 text-[clamp(14px,1vw,19px)] text-[var(--sub)] hover:text-[var(--ink)]">
          {c.studio.catalog}
          <ArrowRight className="size-[1.1em]" />
        </a>
        <div className="flex flex-wrap justify-center gap-x-[clamp(20px,3.45vw,66px)] gap-y-4 text-[clamp(15px,1.28vw,24.5px)] text-[var(--ink)] opacity-75">
          {Object.entries(zh ? chineseModelFamilies : internationalProviders).map(([name, logo]) => (
            <div className="flex items-center gap-[.36em] font-medium tracking-[-.038em]" key={name}>
              <img
                className={cn(
                  'size-[1.42em] object-contain',
                  zh ? 'brightness-0 group-data-[dark=true]/site:invert' : 'invert group-data-[dark=true]/site:invert-0'
                )}
                src={logo}
                alt=""
              />
              {name}
            </div>
          ))}
        </div>
      </div>
    </>
  )
}

export function Workspace({
  c,
  docs,
  dark,
  features,
  active,
  select
}: {
  c: Copy
  docs: string
  dark: boolean
  features: string[]
  active: number
  select: (i: number) => void
}) {
  return (
    <section
      id="workspace"
      aria-label={c.studio.workspace}
      className="grid scroll-mt-16 items-center gap-8 pt-[clamp(64px,7.3vw,140px)] pb-[clamp(20px,3.65vw,70px)] md:grid-cols-[38%_55%] md:justify-between md:gap-0">
      <div>
        {c.tour.map(([title, description, label], i) => {
          const open = active === i
          return (
            <div key={title} className="border-[var(--edge)] border-b first:border-t">
              <h2>
                <button
                  type="button"
                  onClick={() => select(i)}
                  aria-controls={`explain-${i}`}
                  aria-expanded={open}
                  aria-disabled={open}
                  className={cn(
                    'flex w-full cursor-pointer items-center gap-[.52em] py-[clamp(16px,1.55vw,30px)] text-left text-[clamp(21px,2.1vw,40px)] leading-[1.25] tracking-[-.045em] transition-colors hover:text-[var(--ink)] group-data-[zh=true]/site:tracking-normal',
                    open ? 'cursor-default text-[var(--ink)]' : 'text-[var(--sub)]'
                  )}>
                  <span
                    className={cn(
                      'w-[2em] font-mono text-[.46em] tracking-normal',
                      open ? 'text-[var(--accent-ink)]' : 'text-[var(--sub)]'
                    )}>
                    0{i + 1}
                  </span>
                  {title}
                  <ChevronDown
                    aria-hidden="true"
                    className={cn('ml-auto size-[.7em] motion-safe:transition-transform', open && 'rotate-180')}
                    strokeWidth={1.6}
                  />
                </button>
              </h2>
              <div
                id={`explain-${i}`}
                aria-hidden={!open}
                className={cn(
                  'grid motion-safe:transition-[grid-template-rows,opacity] motion-safe:duration-350',
                  open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr] opacity-0'
                )}>
                <div className="overflow-hidden">
                  <div className="max-w-[28em] pb-[clamp(24px,1.9vw,36px)] pl-[clamp(30px,3vw,58px)] text-[clamp(15px,1.1vw,21px)] leading-[1.6]">
                    <p className="text-[var(--sub)]">{description}</p>
                    <a
                      tabIndex={open ? 0 : -1}
                      className="mt-5 inline-flex items-center gap-2 font-medium text-[.92em] hover:underline"
                      href={`${docs}advanced-basic/${features[i]}/`}>
                      {label}
                      <ArrowUpRight className="size-[1.1em]" />
                    </a>
                  </div>
                </div>
              </div>
            </div>
          )
        })}
      </div>
      <div
        key={active}
        className="motion-safe:fade-in motion-safe:slide-in-from-bottom-2 motion-safe:animate-in motion-safe:duration-500">
        <ProductArt c={c} index={active} dark={dark} />
      </div>
    </section>
  )
}
