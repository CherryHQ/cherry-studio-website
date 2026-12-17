import { m, useReducedMotion } from 'framer-motion'
import { ArrowDown, ArrowUpRight, CalendarClock, FileText, Sun } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'

import orchard from '@/assets/images/home/cherry-orchard.webp'
import deepseek from '@/assets/images/home/orchard/deepseek.svg'
import grok from '@/assets/images/home/orchard/grok.svg'
import kimi from '@/assets/images/home/orchard/kimi.svg'
import mistral from '@/assets/images/home/orchard/mistral.svg'
import ollama from '@/assets/images/home/orchard/ollama.svg'
import qwen from '@/assets/images/home/orchard/qwen.svg'
import sheet from '@/assets/images/home/orchard/sheet.svg'
import StreamingText from '@/components/demos/primitives/StreamingText'
import { useDemoPlayback } from '@/components/demos/primitives/useDemoScript'
import { cn } from '@/lib/utils'
import HomeDownloadButton from '@/pages/home/components/HomeDownloadButton'
import ProvidersSection from '@/pages/home/components/ProvidersSection'
import { useHomeDesign } from '@/pages/home/components/useHomeDesign'
import { detectPlatform, isMobileDevice } from '@/utils/systemDetection'

const glass = 'border border-white/15 bg-[#161818]/65 backdrop-blur-xl'
const models = [
  [deepseek, 'left-[18.75%] top-[5%] size-[4.06%]'],
  [qwen, 'left-[7%] top-[37%] size-[3%]'],
  [mistral, 'left-[22.55%] top-[78%] size-[3.55%]'],
  [ollama, 'left-[76%] top-[1%] size-[3.23%]'],
  [kimi, 'left-[91%] top-[51%] size-[3.75%]'],
  [grok, 'left-[72.7%] top-[82%] size-[2.8%]']
]
const columns = [13, 21, 14, 26, 23, 27, 37, 33, 46, 43, 50, 59]

function TaskFiles({ index }: { index: number }) {
  const { t } = useTranslation()
  const info = `flora_home.tasks.${index}`
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 hidden min-[1000px]:block">
      {models.map(([icon, position], i) => (
        <m.div
          key={icon}
          className={cn(glass, 'absolute grid aspect-square h-auto! place-items-center rounded-full', position)}
          animate={{ y: [0, i % 2 ? 8 : -8, 0] }}
          transition={{ duration: 6 + i * 0.5, ease: 'easeInOut', repeat: Infinity }}>
          <img alt="" src={icon} className="w-[44%]" />
        </m.div>
      ))}
      <div key={info} className="motion-safe:animate-in motion-safe:fade-in motion-safe:duration-700">
        <div
          className={cn(
            glass,
            'absolute top-[46%] left-[12.45%] flex w-[13%] items-center justify-center gap-[.75cqw] rounded-[1.2cqw] py-[.95cqw]'
          )}>
          {index === 0 ? (
            <img alt="" src={sheet} className="w-[1.6cqw]" />
          ) : index === 1 ? (
            <FileText className="size-[1.6cqw] text-blue-300" />
          ) : (
            <CalendarClock className="size-[1.6cqw] text-orange-200" />
          )}
          <div className="text-left">
            <p className="text-[1cqw] font-medium">{t(`${info}.3`)}</p>
            <p className="text-[.82cqw] text-white/70">{t(`${info}.4`)}</p>
          </div>
        </div>
        <div
          className={cn(
            glass,
            'absolute top-[27%] right-[12%] grid h-[8.55cqw] w-[12.5%] content-center justify-items-center gap-[.8cqw] rounded-[1.2cqw]'
          )}>
          <div className="flex h-[3.2cqw] w-[10cqw] items-end justify-between">
            {index === 0 ? (
              columns.map((h, i) => (
                <m.span
                  key={h}
                  initial={{ scaleY: 0 }}
                  animate={{ scaleY: 1 }}
                  transition={{ delay: i * 0.07 }}
                  style={{ height: `${(h / 60) * 100}%` }}
                  className={cn(
                    'w-[6.3%] origin-bottom rounded-[.08cqw] bg-linear-to-b',
                    i < 8 ? 'from-[#8792ae] to-[#23252c]' : 'from-[#ff8490] to-[#54232c]'
                  )}
                />
              ))
            ) : index === 1 ? (
              <FileText className="mx-auto size-full text-blue-200" />
            ) : (
              <Sun className="mx-auto size-full text-amber-200" />
            )}
          </div>
          <p className="text-[.9cqw] font-medium">{t(`${info}.5`)}</p>
        </div>
      </div>
    </div>
  )
}

export const scenarios = ['agent', 'library', 'automation'] as const

export default function Hero() {
  const {
    art,
    copy: { hero },
    zh
  } = useHomeDesign()
  const { t, i18n } = useTranslation()
  const ref = useRef<HTMLDivElement>(null)
  const visible = useDemoPlayback(ref)
  const reduced = useReducedMotion()
  const [index, select] = useState(0)
  const [paused, pause] = useState(false)
  const play = visible && !paused && !reduced
  const platform = detectPlatform()
  const mobile = isMobileDevice()
  const query = t(`flora_home.tasks.${index}.2`)
  useEffect(() => {
    if (!play) return
    const timer = window.setTimeout(() => select((i) => (i + 1) % scenarios.length), 7400)
    return () => window.clearTimeout(timer)
  }, [play, index])
  return (
    <section id="hero" className="relative isolate text-center">
      <div className="absolute inset-x-0 top-0 -z-10 h-[calc(100%-115px)] overflow-hidden">
        <m.img
          alt=""
          src={orchard}
          fetchPriority="high"
          className="size-full object-cover"
          animate={play ? { scale: 1.06, x: ['-1.5%', '1.5%', '-1.5%'] } : { scale: 1.06 }}
          transition={{ duration: 32, repeat: Infinity, ease: 'easeInOut' }}
        />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,#08090a73,#08090a47_36%,#08090a57_59%,#08090ac7_86%,#08090a)] max-md:bg-black/20" />
      </div>
      <div className="mx-auto flex max-w-[1920px] flex-col items-center px-4 pt-[clamp(9.5rem,11.85vw,14.25rem)]">
        <h1
          className={cn(
            'font-[family-name:var(--orchard-serif)] text-[clamp(2.55rem,5vw,5.25rem)] leading-[1.18] font-semibold tracking-[-.035em] text-balance text-white drop-shadow-md',
            zh && 'text-[clamp(1.82rem,8.75vw,5.25rem)] sm:text-[clamp(3rem,4.38vw,5.25rem)]'
          )}>
          {t('flora_home.title')}
        </h1>
        <p className="mt-5 max-w-[38em] text-[clamp(15px,1.2vw,23px)] leading-[1.6] text-balance text-[#efeee9] drop-shadow sm:mt-6 sm:whitespace-pre-line">
          {hero.intro}
        </p>
        <div className="mt-7 flex items-center justify-center gap-3 sm:mt-8">
          <HomeDownloadButton
            className="px-5 sm:px-7 min-[1680px]:h-[62px] min-[1680px]:text-lg"
            to={mobile ? '/mobile' : platform ? `/download?platform=${platform}` : '/download'}>
            {mobile ? t('nav.download') : hero.download}
          </HomeDownloadButton>
          <a
            href="#scenarios"
            className={cn(
              glass,
              'inline-flex h-12 items-center gap-2 rounded-full px-4 text-sm font-medium transition-colors hover:bg-black/80 sm:h-[54px] sm:px-7 sm:text-base min-[1680px]:h-[62px] min-[1680px]:text-lg'
            )}>
            {t('flora_home.explore')} <ArrowDown size={18} />
          </a>
        </div>
        <p className="mt-5 text-[13px] text-white/85 min-[1680px]:mt-7 min-[1680px]:text-[15px]">{hero.support}</p>
      </div>
      <div
        ref={ref}
        className="relative mx-auto mt-14 flex max-w-[1920px] flex-col items-center px-4 [container-type:inline-size] min-[1000px]:-mt-[clamp(1rem,2vw,2.4rem)] min-[1000px]:h-[clamp(260px,19vw,365px)] min-[1000px]:justify-center">
        {!reduced && <TaskFiles index={index} />}
        <div
          onMouseEnter={() => pause(true)}
          onMouseLeave={() => pause(false)}
          onFocus={() => pause(true)}
          onBlur={() => pause(false)}
          className="relative w-full max-w-[660px] min-[1000px]:w-[46%] min-[1500px]:max-w-[800px] min-[1500px]:w-[42%]">
          <a
            aria-label={`${query} · ${t('flora_home.show')}`}
            href={`#${scenarios[index]}`}
            className={cn(
              glass,
              'group flex min-h-[76px] items-center gap-3 rounded-[32px] py-3 pr-3 pl-4 text-left text-sm font-medium shadow-xl transition-colors hover:border-white/40 sm:gap-4 sm:rounded-full sm:pl-6 sm:text-[clamp(16px,1.2vw,23px)] min-[1680px]:min-h-[94px] min-[1680px]:pr-5'
            )}>
            <img className="size-7 shrink-0 rounded-[26%] sm:size-8 min-[1680px]:size-[38px]" alt="" src={art.logo} />
            <span className="min-w-0 flex-1">
              <StreamingText
                key={query}
                text={query}
                active={visible}
                locale={i18n.language}
                rate={zh ? 8 : 10}
                className="after:ml-0.5 after:inline-block after:h-[1em] after:w-px after:translate-y-0.5 after:bg-white motion-safe:after:animate-caret"
              />
            </span>
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-[#faf9f6] text-black transition-transform group-hover:scale-105 sm:size-12 min-[1680px]:size-14">
              <ArrowUpRight className="size-5 sm:size-6" />
            </span>
          </a>
          <div
            className="absolute inset-x-0 top-full mt-1 flex justify-center"
            role="group"
            aria-label={t('flora_home.examples')}>
            {scenarios.map((s, i) => (
              <button
                key={s}
                type="button"
                onClick={() => select(i)}
                aria-pressed={i === index}
                aria-label={t(`flora_home.tasks.${i}.0`)}
                className="flex h-11 min-w-7 cursor-pointer items-center justify-center px-1">
                <span
                  className={cn(
                    'h-1.5 rounded-full transition-all',
                    i === index ? 'w-7 bg-white' : 'w-1.5 bg-white/50'
                  )}
                />
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="mx-auto mt-24 max-w-[1720px] opacity-90 min-[1000px]:mt-[3vw]">
        <ProvidersSection />
      </div>
    </section>
  )
}
