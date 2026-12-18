import { ArrowUpRight, ChevronRight, Plus } from 'lucide-react'
import { useLayoutEffect, useRef, useState } from 'react'

import logo from '@/assets/images/logo.webp'
import { MobileScreenShell } from '@/components/demos/mobile/MobileScreenShell'
import PhoneFrame from '@/components/demos/mobile/PhoneFrame'
import { PlaybackControl } from '@/components/demos/mobile/primitives/PlaybackControl'
import { AgentScreen } from '@/components/demos/mobile/screens/AgentScreen'
import { BoardScreen } from '@/components/demos/mobile/screens/BoardScreen'
import { ChatScreen } from '@/components/demos/mobile/screens/ChatScreen'
import { DrawingScreen } from '@/components/demos/mobile/screens/DrawingScreen'
import { ModelsScreen } from '@/components/demos/mobile/screens/ModelsScreen'
import { PluginsScreen } from '@/components/demos/mobile/screens/PluginsScreen'
import { ShareScreen } from '@/components/demos/mobile/screens/ShareScreen'
import { tone } from '@/components/demos/mobile/tokens'
import { useMobileDemoTimeline } from '@/components/demos/mobile/useMobileDemoTimeline'
import { useChinaModels } from '@/hooks/useChinaModels'
import { usePageMeta } from '@/hooks/usePageMeta'
import { cn } from '@/lib/utils'
import { PaperNavigation } from '@/pages/home-agents/PaperNavigation'
import { mobileDownload, ProductHero, productTheme, useProductSettings } from '@/pages/home-agents/ProductLayout'
import {
  cardTitle,
  Heading,
  linkLabel,
  ProductCTA,
  ProductFAQ,
  ProviderLogos,
  productContent,
  section,
  small
} from '@/pages/home-agents/ProductSections'
import { getMobileDocsUrl } from '@/utils/urls'
import { Preview } from './components/Preview'
import { useMobileCopy, useMobileData } from './useMobileCopy'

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
  const { chat, drawing, plugins } = useMobileData()
  const strip = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const row = strip.current
    if (!row) return
    // A small horizontal trackpad delta can divert the entire vertical gesture into the carousel.
    const onWheel = (event: WheelEvent) => {
      const { deltaX, deltaY } = event
      if (!deltaX || Math.abs(deltaX) >= Math.abs(deltaY) || event.deltaMode !== WheelEvent.DOM_DELTA_PIXEL) return
      if (!event.cancelable || event.ctrlKey || event.metaKey || event.shiftKey) return
      event.preventDefault()
      window.scrollBy({ top: deltaY, behavior: 'instant' })
    }
    const resize = new ResizeObserver(() => {
      if (row.scrollWidth <= row.clientWidth) {
        row.removeEventListener('wheel', onWheel)
        return
      }
      row.scrollLeft = (row.scrollWidth - row.clientWidth) / 2
      row.addEventListener('wheel', onWheel, { passive: false })
    })
    resize.observe(row)
    return () => {
      resize.disconnect()
      row.removeEventListener('wheel', onWheel)
    }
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
        className="flex pt-5 pb-[clamp(32px,3.7vw,71px)] max-md:snap-x max-md:snap-mandatory max-md:overflow-x-auto max-md:[scrollbar-width:none]">
        <div className="mx-auto flex w-[min(215vw,860px)] shrink-0 items-end justify-between max-md:box-content max-md:px-[14vw] md:w-[85%] md:max-w-[1220px]">
          <PhoneFrame className="mb-[1.82%] w-[30.34%] snap-center">
            <ChatScreen {...chat} />
          </PhoneFrame>
          <PhoneFrame className="w-[34.1%] snap-center">
            <DrawingScreen {...drawing} />
          </PhoneFrame>
          <PhoneFrame className="mb-[1.82%] w-[30.34%] snap-center">
            <PluginsScreen {...plugins} />
          </PhoneFrame>
        </div>
      </div>
    </div>
  )
}

const modelDemo = [
  { filter: 'all', bound: false, duration: 1400 },
  { filter: 'chat', bound: false, duration: 1400 },
  { filter: 'image', bound: false, duration: 1400 },
  { filter: 'all', bound: true, duration: 2000 }
] as const

function Models() {
  const { models, agent, copy } = useMobileData()
  const catalog = useChinaModels()
  const timeline = useMobileDemoTimeline(modelDemo)

  return (
    <section id="models" className={section}>
      <MobileHeading name="models" />
      <div
        ref={timeline.ref}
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
        <PhoneFrame className="w-[45%] sm:w-[32.5%]">
          <ModelsScreen {...models} filter={timeline.frame.filter} />
        </PhoneFrame>
        <PhoneFrame className="w-[45%] sm:w-[32.5%]">
          <AgentScreen {...agent} bound={timeline.reduced || timeline.frame.bound} />
        </PhoneFrame>
        <PlaybackControl timeline={timeline} labels={copy} />
      </div>
      <ProviderLogos catalog={catalog} />
    </section>
  )
}

function Tools() {
  const { language, apps, copy } = useMobileData()
  const timeline = useMobileDemoTimeline(apps.map((app) => ({ ...app, duration: 2400 })))
  const [outcome, setOutcome] = useState<'denied' | 'allowed' | null>(null)
  const selected = timeline.index
  const current = timeline.frame

  return (
    <section id="tools" className={cn(section, 'lg:py-[min(5.63vw,108px)] lg:space-y-[min(2.86vw,55px)]')}>
      <MobileHeading name="tools" />
      <div
        ref={timeline.ref}
        className="grid grid-cols-1 gap-8 md:grid-cols-2 md:gap-6"
        role="group"
        aria-label={copy.demoLabel}
        onFocusCapture={(event) => {
          if (timeline.playing && event.target.closest('[data-demo-panel]')) timeline.seek(selected)
        }}>
        {[
          { bg: 'tools-c4-d9-ff', card: copy.toolCards.apps },
          { bg: 'tools-dac9-ff', card: copy.toolCards.approval }
        ].map(({ bg, card }, i) => (
          <article key={bg}>
            <div
              className={cn(
                'relative isolate grid min-h-[clamp(302px,35vw,500px)] w-full grid-cols-1 place-items-center overflow-clip rounded-[clamp(20px,1.67vw,32px)] py-5 @container md:py-4',
                i === 0
                  ? 'pb-14 md:pb-16 bg-[#edf2fa] group-data-[dark=true]/site:bg-[#182338]'
                  : 'bg-[#efeaf9] group-data-[dark=true]/site:bg-[#251d32]'
              )}>
              <img
                src={`/images/mobile/${bg}.svg`}
                alt=""
                loading="lazy"
                className="absolute top-[19.2%] -left-[5%] -z-10 w-[108%] max-w-none group-data-[dark=true]/site:opacity-20"
              />
              {i === 0 ? (
                <MobileScreenShell
                  panel
                  header={
                    <>
                      <span>{copy.connect}</span>
                      <a
                        className="ml-auto grid size-11 place-items-center rounded-full hover:bg-black/5 group-data-[dark=true]/site:hover:bg-white/10"
                        href={`${getMobileDocsUrl(language)}plugins/`}
                        aria-label={copy.plugins}>
                        <Plus />
                      </a>
                    </>
                  }>
                  {apps.map((app, index) => (
                    <button
                      key={app.id}
                      type="button"
                      aria-pressed={selected === index}
                      onClick={() => {
                        timeline.seek(index)
                        setOutcome(null)
                      }}
                      className="flex min-h-[4em] w-full items-center gap-[.875em] rounded-xl px-1.5 text-left motion-safe:transition-colors hover:bg-black/5 aria-pressed:bg-blue-500/10 group-data-[dark=true]/site:hover:bg-white/5">
                      <img
                        src={app.icon}
                        alt=""
                        className="size-[2.625em] shrink-0 rounded-[24%] border border-black/10 bg-white p-1.5"
                      />
                      <span className="font-medium">
                        {app.name}
                        <span className={cn('mt-0.5 block text-[.875em] font-normal', tone.muted)}>{app.detail}</span>
                      </span>
                      <ChevronRight className="ml-auto size-5 shrink-0" />
                    </button>
                  ))}
                </MobileScreenShell>
              ) : (
                <MobileScreenShell
                  panel
                  header={
                    <>
                      <img src={logo} alt="" className="size-8 rounded-[26%]" />
                      {copy.assistant}
                    </>
                  }
                  bottom={
                    <div className="flex gap-3 font-medium">
                      {outcome !== null ? (
                        <button
                          type="button"
                          className={cn('min-h-11 flex-1 rounded-full', tone.primary)}
                          onClick={() => setOutcome(null)}>
                          {copy.reset}
                        </button>
                      ) : (
                        (['denied', 'allowed'] as const).map((result) => (
                          <button
                            key={result}
                            type="button"
                            className={cn(
                              'min-h-11 flex-1 rounded-full hover:opacity-80',
                              result === 'allowed' ? tone.primary : tone.secondary
                            )}
                            onClick={() => {
                              timeline.seek(selected)
                              setOutcome(result)
                            }}>
                            {result === 'allowed' ? copy.allowOnce : copy.deny}
                          </button>
                        ))
                      )}
                    </div>
                  }>
                  <div
                    aria-live={timeline.playing ? 'off' : 'polite'}
                    className={cn(
                      'grid min-h-[7em] content-center rounded-[.875em] p-[1em] font-medium',
                      tone.secondary
                    )}>
                    <div
                      key={current.id}
                      className="motion-safe:animate-in motion-safe:fade-in motion-safe:duration-300">
                      {outcome ? copy.outcomes[outcome] : current.request}
                      <p className={cn('mt-2 text-[.875em] font-normal', tone.muted)}>{current.sample}</p>
                    </div>
                  </div>
                </MobileScreenShell>
              )}
              {i === 0 && (
                <PlaybackControl
                  timeline={{
                    ...timeline,
                    toggle: () => {
                      setOutcome(null)
                      timeline.toggle()
                    }
                  }}
                  labels={copy}
                />
              )}
            </div>
            <h3 className={cardTitle}>{card.title}</h3>
            <p className={small}>{card.hint}</p>
          </article>
        ))}
      </div>
    </section>
  )
}

function Canvas() {
  const { board, copy } = useMobileData()
  const timeline = useMobileDemoTimeline(board.branches.map((scene) => ({ ...scene, duration: 2800 })))
  const next = timeline.index === 0 ? 1 : 0
  return (
    <section id="canvas" className={section}>
      <MobileHeading name="canvas" />
      <div
        ref={timeline.ref}
        className="relative isolate aspect-[1.08] overflow-clip rounded-[clamp(16px,2.3vw,44px)] bg-[#f7f4ef] group-data-[dark=true]/site:bg-[#251d24] sm:aspect-[1280/867]">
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
          aria-label={`${copy.switchVersion} · ${board.branches[next].title}`}
          onClick={() => timeline.seek(next)}
          className="group/photos pointer-events-none absolute inset-0 focus-visible:outline-none">
          {board.branches.map((scene, i) => (
            <img
              key={scene.src}
              src={scene.src}
              alt=""
              draggable={false}
              loading="lazy"
              className={cn(
                'pointer-events-auto absolute aspect-[361/459] w-[32%] rounded-[7%] bg-white object-cover p-[.63%] shadow-[0_24px_56px_#3716003d] select-none sm:w-[28.3%]',
                'motion-safe:transition-transform motion-safe:duration-500 motion-safe:ease-out motion-safe:group-hover/photos:-translate-y-[2%] motion-safe:group-active/photos:scale-95',
                i === 1
                  ? 'top-[17%] left-[6%] -rotate-8 sm:left-[8.4%] motion-safe:group-hover/photos:-translate-x-[5%]'
                  : 'top-[30%] left-[20%] rotate-7 sm:left-[21.2%] motion-safe:group-hover/photos:translate-x-[5%]',
                timeline.index === 1 && (i === 1 ? '-rotate-4 scale-[1.03]' : 'rotate-10 scale-95'),
                i === timeline.index &&
                  'z-10 group-focus-visible/photos:outline-3 group-focus-visible/photos:outline-offset-4 group-focus-visible/photos:outline-blue-600'
              )}
            />
          ))}
        </button>
        <PhoneFrame className="absolute top-[4.62%] left-[57%] w-[39.9%] sm:left-[61.8%] sm:w-[29.25%]">
          <BoardScreen {...board} active={timeline.frame.src} />
        </PhoneFrame>
        <PlaybackControl timeline={timeline} labels={copy} />
      </div>
    </section>
  )
}

function Templates() {
  const { templates } = useMobileData()
  return (
    <section id="templates" className={section}>
      <MobileHeading name="templates" />
      <div className="grid grid-cols-2 gap-[clamp(12px,1.04vw,20px)] md:grid-cols-4">
        {templates.map(({ id, src, title }) => (
          <Preview
            key={id}
            src={src}
            alt={title}
            className={cn(
              'group/link block w-full self-start text-left rounded-[clamp(16px,1.67vw,32px)] overflow-visible shadow-none transition-opacity hover:opacity-90',
              id === 'train-window' && '[&_img]:object-[center_42%]',
              (id === 'light-trails' || id === 'dream-stuff-coral') && '[&_img]:object-[center_3%]'
            )}
            caption={
              <span className="mt-[clamp(12px,1.31vw,25px)] flex items-center justify-between gap-2 font-medium text-[clamp(14px,1.04vw,20px)] leading-[1.56]">
                <span className={linkLabel}>{title}</span>
                <ArrowUpRight className="size-[1.35em] shrink-0 motion-safe:transition-transform motion-safe:group-hover/link:translate-x-1" />
              </span>
            }
          />
        ))}
      </div>
    </section>
  )
}

function Sharing() {
  const { share } = useMobileData()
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
        <PhoneFrame className="mt-[3.56%] w-[42.82%] self-start">
          <ShareScreen {...share} />
        </PhoneFrame>
      </div>
      <MobileHeading name="sharing" />
    </section>
  )
}

export default function MobilePage() {
  usePageMeta('mobile')
  const { c, language, zh, dark, toggle } = useProductSettings()
  const { t, copy } = useMobileCopy()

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
          <ProductHero mobile zh={zh} dark={dark} headline={t('hero')} alternate={t('desktop')} />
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
            items={copy.faqs.map((item, id) => ({ id, ...item }))}
          />
        </div>
        <ProductCTA
          lines={[t('end'), t('platforms'), t('github')]}
          downloadLabel={t('get')}
          downloadHref={mobileDownload}
          repository="https://github.com/CherryHQ/cherry-studio-app"
        />
      </main>
    </div>
  )
}
