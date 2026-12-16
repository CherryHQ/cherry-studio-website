import { useInView } from 'framer-motion'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'

import logo from '@/assets/images/home/workspace/logo.png'
import { PlaybackButton } from '@/components/demos/primitives/PlaybackButton'
import { useFeatureSteps } from '@/components/demos/primitives/useCenteredPlayback'
import { useDemoPlayback } from '@/components/demos/primitives/useDemoScript'
import { useChinaModels } from '@/hooks/useChinaModels'
import { usePageMeta } from '@/hooks/usePageMeta'
import { cn } from '@/lib/utils'
import { PaperNavigation } from '@/pages/home-agents/PaperNavigation'
import {
  mobileDownload,
  ProductFooter,
  ProductHero,
  productTheme,
  useProductSettings
} from '@/pages/home-agents/ProductLayout'
import {
  cardTitle,
  Heading,
  invert,
  linkLabel,
  ProductCTA,
  ProductFAQ,
  ProviderLogos,
  productContent,
  section,
  small
} from '@/pages/home-agents/ProductSections'
import { getMobileDocsUrl } from '@/utils/urls'
import { Preview } from './components/Device'
import { apps, artwork, Phone } from './components/Phone'
import { useMobileCopy } from './useMobileCopy'

const sections = {
  models: 'Models & Agents',
  tools: 'Connected Tools',
  canvas: 'Image Creation',
  templates: 'Templates',
  sharing: 'Files & Sharing'
}

function MobileHeading({ name }: { name: keyof typeof sections }) {
  const { t, language } = useMobileCopy()
  return (
    <Heading
      tag={sections[name].toUpperCase()}
      lines={[t(name), t(`${name}Desc`), t('docs')]}
      href={name === 'sharing' ? getMobileDocsUrl(language) : undefined}
    />
  )
}

function PhoneGallery() {
  const strip = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const row = strip.current
    if (!row) return
    const center = () => {
      row.scrollLeft = (row.scrollWidth - row.clientWidth) / 2
    }
    const resize = new ResizeObserver(center)
    resize.observe(row)
    return () => resize.disconnect()
  }, [])
  return (
    <div className="relative isolate">
      <img
        src="/images/mobile/hero-bg.svg"
        alt=""
        className="absolute inset-0 -z-10 h-full w-full object-fill [mask-image:linear-gradient(transparent,black_45%)] group-data-[dark=true]/site:opacity-20"
      />
      <div
        ref={strip}
        className="flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain pt-5 pb-[clamp(32px,3.7vw,71px)] [scrollbar-width:none]">
        <div className="mx-auto flex w-[min(215vw,860px)] shrink-0 items-end justify-between max-md:box-content max-md:px-[14vw] md:w-[85%] md:max-w-[1220px]">
          <Phone screen="chat" className="mb-[1.82%] w-[30.34%] snap-center" />
          <Phone screen="drawing" className="w-[34.1%] snap-center" />
          <Phone screen="plugins" className="mb-[1.82%] w-[30.34%] snap-center" />
        </div>
      </div>
    </div>
  )
}

const modelDemo = [
  { filter: 1, enabledTools: 0, duration: 650 },
  { filter: 1, enabledTools: 1, duration: 1300 },
  { filter: 2, enabledTools: 1, duration: 650 },
  { filter: 2, enabledTools: 2, duration: 1300 },
  { filter: 0, enabledTools: 2, duration: 550 },
  { filter: 0, enabledTools: 3, duration: 550 },
  { filter: 0, enabledTools: 4, duration: 550 },
  { filter: 0, enabledTools: 5, duration: 1250 }
]

function Models() {
  const { t, language } = useMobileCopy()
  const catalog = useChinaModels(language)
  const stage = useRef<HTMLDivElement>(null)
  const visible = useDemoPlayback(stage)
  const [playing, setPlaying] = useState(false)
  const [step, setStep] = useState(-1)
  const elapsed = useRef(0)
  const frame = modelDemo[step]

  useEffect(() => {
    if (!playing) return
    if (!visible) {
      setPlaying(false)
      return
    }
    const start = performance.now()
    let finished = false
    const timer = window.setTimeout(() => {
      finished = true
      elapsed.current = 0
      if (step === modelDemo.length - 1) {
        setPlaying(false)
        setStep(-1)
      } else {
        setStep(step + 1)
      }
    }, frame.duration - elapsed.current)
    return () => {
      window.clearTimeout(timer)
      if (!finished) elapsed.current += performance.now() - start
    }
  }, [frame, playing, step, visible])

  return (
    <section id="models" className={section}>
      <MobileHeading name="models" />
      <div
        ref={stage}
        className="relative isolate flex items-center justify-center gap-[4%] overflow-clip rounded-[clamp(16px,2.3vw,44px)] bg-[#ebeffa] py-[7%] group-data-[dark=true]/site:bg-[#10131d] sm:gap-[7.1%] sm:py-[5.39%]">
        {[
          '-left-[20.31%] -top-[38.34%] w-[75%]',
          'left-[22.66%] -top-[47.55%] w-[76.17%]',
          'left-[11.56%] top-[18.4%] w-[75.47%]',
          '-left-[32%] top-[22.24%] w-[66.88%]'
        ].map((position, i) => (
          <img
            key={position}
            src={`/images/mobile/models-${i || 'bg'}.svg`}
            alt=""
            loading="lazy"
            className={cn('absolute -z-10 group-data-[dark=true]/site:opacity-30', position)}
          />
        ))}
        <Phone screen="models" filter={frame?.filter} className="w-[45%] sm:w-[32.5%]" />
        <Phone screen="agent" enabledTools={frame?.enabledTools} className="w-[45%] sm:w-[32.5%]" />
        <PlaybackButton
          playing={playing}
          label={t(playing ? 'pauseModels' : 'playModels')}
          onToggle={() => {
            if (step === -1) setStep(0)
            setPlaying(!playing)
          }}
        />
      </div>
      <ProviderLogos catalog={catalog} />
    </section>
  )
}

const connectedApps = apps.slice(0, 3)

function Tools() {
  const { t, language } = useMobileCopy()
  const [manual, select] = useState<number | null>(null)
  const [outcome, setOutcome] = useState<number | null>(null)
  const { ref, step } = useFeatureSteps([1800, 1800, 1800], manual !== null)
  const selected = manual ?? Math.max(0, step)
  const inView = useInView(ref)

  // Keep manual choices until both cards have left the viewport.
  useEffect(() => {
    if (inView) return
    select(null)
    setOutcome(null)
  }, [inView])

  return (
    <section id="tools" className={cn(section, 'lg:py-[min(5.63vw,108px)] lg:space-y-[min(2.86vw,55px)]')}>
      <MobileHeading name="tools" />
      <div
        ref={ref}
        className="grid grid-cols-1 gap-8 md:grid-cols-2 md:gap-6"
        role="group"
        aria-label={t('demoLabel')}
        onFocusCapture={() => select(selected)}>
        {['tools-c4-d9-ff', 'tools-dac9-ff'].map((bg, i) => (
          <article key={bg}>
            <div
              className={cn(
                'relative isolate grid min-h-[clamp(302px,35vw,500px)] w-full grid-cols-1 place-items-center overflow-clip rounded-[clamp(20px,1.67vw,32px)] py-5 text-[#15161a] @container md:py-4',
                i === 0
                  ? 'bg-[#edf2fa] group-data-[dark=true]/site:bg-[#182338]'
                  : 'bg-[#efeaf9] group-data-[dark=true]/site:bg-[#251d32]'
              )}>
              <img
                src={`/images/mobile/${bg}.svg`}
                alt=""
                loading="lazy"
                className="absolute top-[19.2%] -left-[5%] -z-10 w-[108%] max-w-none group-data-[dark=true]/site:opacity-20"
              />
              <div className="flex w-[min(92%,31.56em)] flex-col justify-center rounded-[1.125em] border border-[#e1e3e7] bg-white px-[1.375em] py-[1.25em] text-[clamp(13px,2.548cqw,16px)] shadow-[0_0.56em_1.69em_#1c172b1a]">
                {i === 0 ? (
                  <>
                    <div className="mb-2 flex items-center justify-between text-[1.125em] font-medium">
                      {t('connect')}
                      <a
                        className="grid size-11 place-items-center rounded-full hover:bg-zinc-100"
                        href={`${getMobileDocsUrl(language)}plugins/`}
                        aria-label={t('plugins')}>
                        <img src="/images/mobile/tools-plus.svg" alt="" />
                      </a>
                    </div>
                    <div className="flex flex-col gap-[.5em]">
                      {connectedApps.map((app, index) => (
                        <button
                          type="button"
                          key={app}
                          aria-pressed={selected === index}
                          onClick={() => {
                            select(index)
                            setOutcome(null)
                          }}
                          className="group/app flex min-h-[4em] items-center gap-[.875em] rounded-xl px-1.5 text-left motion-safe:transition-colors motion-safe:duration-300 hover:bg-[#f5f6f8] aria-pressed:bg-[#eff4fd]">
                          <img
                            src={`/images/mobile/${app}.png`}
                            alt=""
                            className={cn(
                              'size-[2.625em] shrink-0 rounded-[24%] border border-black/10 bg-white p-1.5',
                              step >= 0 &&
                                selected === index &&
                                'motion-safe:animate-in motion-safe:zoom-in-85 motion-safe:duration-300'
                            )}
                          />
                          <span className="font-medium">
                            {t(`apps.${index}`)}
                            <span className="mt-0.5 block text-[.875em] font-normal text-[#67696f]">
                              {t(`connectHints.${index}`)}
                            </span>
                          </span>
                          <img
                            alt=""
                            src="/images/mobile/tools-chevron-right.svg"
                            className="mr-1 ml-auto shrink-0 motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-aria-pressed/app:translate-x-1"
                          />
                        </button>
                      ))}
                    </div>
                  </>
                ) : (
                  <>
                    <div className="flex items-center gap-2.5 font-medium">
                      <img src={logo} alt="" className="size-8 rounded-[26%]" />
                      {t('assistant')}
                    </div>
                    <div
                      aria-live={manual === null ? 'off' : 'polite'}
                      className="mt-[1.25em] grid grid-cols-1 overflow-clip rounded-[.875em] bg-[#f5f6f8] p-[1em] font-medium leading-[1.625]">
                      {/* Stack the requests to reserve the tallest translation's height on narrow screens. */}
                      {connectedApps.map((app, index) => (
                        <div
                          key={app}
                          aria-hidden={selected !== index}
                          className={cn(
                            'col-start-1 row-start-1 motion-safe:transition-[translate,opacity] motion-safe:duration-300 motion-safe:ease-out',
                            selected !== index && 'pointer-events-none opacity-0 motion-safe:translate-y-2',
                            selected === index &&
                              step === 0 &&
                              'motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-2'
                          )}>
                          {selected === index && outcome !== null
                            ? t(`outcomes.${outcome}`)
                            : t(`permissionPrompts.${index}`)}
                          <p className="mt-2 text-[.875em] font-normal text-[#67696f]">{t(`samples.${index}`)}</p>
                        </div>
                      ))}
                    </div>
                    <div className="mt-[1.25em] flex gap-3 font-medium">
                      {outcome === null ? (
                        ['deny', 'allowOnce'].map((key, j) => (
                          <button
                            type="button"
                            key={key}
                            onClick={() => {
                              select(selected)
                              setOutcome(j)
                            }}
                            className="min-h-11 flex-1 rounded-full bg-[#f5f6f8] last:bg-[#15161a] last:text-white hover:opacity-75 transition-opacity active:opacity-70">
                            {t(key)}
                          </button>
                        ))
                      ) : (
                        <button
                          type="button"
                          onClick={() => setOutcome(null)}
                          className="min-h-11 flex-1 rounded-full bg-[#15161a] text-white transition-opacity active:opacity-70">
                          {t('reset')}
                        </button>
                      )}
                    </div>
                  </>
                )}
              </div>
            </div>
            <h3 className={cardTitle}>{t(`cards.${i}`)}</h3>
            <p className={small}>{t(`cardHints.${i}`)}</p>
          </article>
        ))}
      </div>
    </section>
  )
}

function Canvas() {
  const { t } = useMobileCopy()
  const [front, setFront] = useState<1 | 2>(1)
  const next = front === 1 ? 2 : 1
  return (
    <section id="canvas" className={section}>
      <MobileHeading name="canvas" />
      <div className="relative isolate aspect-[1.08] overflow-clip rounded-[clamp(16px,2.3vw,44px)] bg-[#f7f4ef] group-data-[dark=true]/site:bg-[#251d24] sm:aspect-[1280/867]">
        <img
          src="/images/mobile/art-e9-caa6.svg"
          alt=""
          loading="lazy"
          className="absolute top-[4%] -left-[20%] -z-10 w-[112%] max-w-none group-data-[dark=true]/site:opacity-30"
        />
        <img
          src="/images/mobile/art-cadced.svg"
          alt=""
          loading="lazy"
          className="absolute -top-[34.6%] left-[45.3%] -z-10 w-[88.3%] group-data-[dark=true]/site:opacity-30"
        />
        <button
          type="button"
          aria-label={`${t('switchVersion')} · ${t(`versions.${next}`)}`}
          onClick={() => setFront(next)}
          className="group/photos pointer-events-none absolute inset-0 focus-visible:outline-none">
          {[2, 1].map((i) => (
            <img
              key={i}
              src={`/images/mobile/${artwork[i]}.png`}
              alt=""
              draggable={false}
              loading="lazy"
              className={cn(
                'pointer-events-auto absolute aspect-[361/459] w-[32%] rounded-[7%] bg-white object-cover p-[.63%] shadow-[0_24px_56px_#3716003d] select-none sm:w-[28.3%]',
                'motion-safe:transition-transform motion-safe:duration-500 motion-safe:ease-out motion-safe:group-hover/photos:-translate-y-[2%] motion-safe:group-active/photos:scale-95',
                i === 2
                  ? 'top-[17%] left-[6%] -rotate-8 sm:left-[8.4%] motion-safe:group-hover/photos:-translate-x-[5%]'
                  : 'top-[30%] left-[20%] rotate-7 sm:left-[21.2%] motion-safe:group-hover/photos:translate-x-[5%]',
                front === 2 && (i === 2 ? '-rotate-4 scale-[1.03]' : 'rotate-10 scale-95'),
                i === front &&
                  'z-10 group-focus-visible/photos:outline-3 group-focus-visible/photos:outline-offset-4 group-focus-visible/photos:outline-blue-600'
              )}
            />
          ))}
        </button>
        <Phone
          screen="board"
          activeVersion={front}
          className="absolute top-[4.62%] left-[57%] w-[39.9%] sm:left-[61.8%] sm:w-[29.25%]"
        />
      </div>
    </section>
  )
}

function Templates() {
  const { t } = useMobileCopy()
  return (
    <section id="templates" className={section}>
      <MobileHeading name="templates" />
      <div className="grid grid-cols-2 gap-[clamp(12px,1.04vw,20px)] md:grid-cols-4">
        {['train-window', 'tennis-collage', 'light-trails', 'dream-stuff-coral'].map((name, i) => (
          <Preview
            key={name}
            src={`/images/mobile/templates-${name}-webp.png`}
            alt={t(`art.${i}`)}
            className={cn(
              'group/link block w-full self-start text-left rounded-[clamp(16px,1.67vw,32px)] overflow-visible shadow-none transition-opacity hover:opacity-90',
              i === 0 && '[&_img]:object-[center_42%]',
              i >= 2 && '[&_img]:object-[center_3%]'
            )}
            caption={
              <span className="mt-[clamp(12px,1.31vw,25px)] flex items-center justify-between gap-2 font-medium text-[clamp(14px,1.04vw,20px)] leading-[1.56]">
                <span className={linkLabel}>{t(`art.${i}`)}</span>
                <img
                  alt=""
                  src="/images/mobile/templates-arrow-up-right.svg"
                  className={cn(
                    invert,
                    'size-[1.35em] shrink-0 motion-safe:transition-transform motion-safe:group-hover/link:translate-x-1'
                  )}
                />
              </span>
            }
          />
        ))}
      </div>
    </section>
  )
}

function Sharing() {
  return (
    <section
      id="sharing"
      className="grid grid-cols-1 items-center justify-between gap-7 py-[clamp(36px,5.42vw,104px)] md:grid-cols-[52.35%_40.15%] md:gap-0">
      <div className="relative isolate order-last flex aspect-[675/654] justify-center overflow-clip rounded-[clamp(20px,1.67vw,32px)] bg-[#e3ebf6] md:order-first group-data-[dark=true]/site:bg-[#182338]">
        <img
          src="/images/mobile/share-b2-cdec.svg"
          alt=""
          loading="lazy"
          className="absolute top-[26%] left-[3%] -z-10 w-[126%] max-w-none group-data-[dark=true]/site:opacity-30"
        />
        <Phone screen="share" className="mt-[3.56%] w-[42.82%] self-start" />
      </div>
      <MobileHeading name="sharing" />
    </section>
  )
}

export default function MobilePage() {
  usePageMeta('mobile')
  const { c, language, zh, dark, toggle } = useProductSettings()
  const { t } = useMobileCopy()
  const questions = t('questions', { returnObjects: true }) as string[]

  useLayoutEffect(() => {
    const id = window.location.hash.slice(1)
    if (id) document.getElementById(id)?.scrollIntoView({ behavior: 'instant' })
  }, [])

  return (
    <div lang={language} data-dark={dark} data-zh={zh} className={productTheme(dark)}>
      <PaperNavigation mobile language={language} c={c} dark={dark} toggle={toggle} />
      <main
        id="mobile-content"
        tabIndex={-1}
        className="overflow-x-clip [&_button]:cursor-pointer [&_section[id]]:scroll-mt-[82px]">
        <div id="overview" className="scroll-mt-[82px]">
          <ProductHero mobile zh={zh} dark={dark} headline={t('hero')} alternate={t('desktop')} download={t('get')} />
          <PhoneGallery />
        </div>
        <div className={productContent}>
          <Models />
          <Tools />
          <Canvas />
          <Templates />
          <Sharing />
          <ProductFAQ
            mobile
            lines={[t('faq'), t('faqDesc'), t('docs')]}
            href={getMobileDocsUrl(language)}
            items={questions.map((question, id) => ({ id, question, answer: t(`answers.${id}`) }))}
          />
        </div>
        <ProductCTA
          lines={[t('end'), t('platforms'), t('github')]}
          downloadLabel={t('get')}
          downloadHref={mobileDownload}
          repository="https://github.com/CherryHQ/cherry-studio-app"
        />
      </main>
      <ProductFooter mobile language={language} c={c} />
    </div>
  )
}
