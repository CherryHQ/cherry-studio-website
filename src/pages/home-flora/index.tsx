import * as Dialog from '@radix-ui/react-dialog'
import { ArrowDown, ArrowUpRight, X, ZoomIn } from 'lucide-react'
import { useRef } from 'react'
import { useTranslation } from 'react-i18next'

import orchard from '@/assets/images/home/cherry-orchard.webp'
import agentEn from '@/assets/images/home/how-agents-en.webp'
import libraryEn from '@/assets/images/home/how-knowledge-en.webp'
import automationEn from '@/assets/images/home/how-tasks-en.webp'
import agent from '@/assets/images/studio-preview/desktop.webp'
import library from '@/assets/images/studio-preview/knowledge.webp'
import automation from '@/assets/images/studio-preview/schedule.webp'
import { usePageMeta } from '@/hooks/usePageMeta'
import { cn } from '@/lib/utils'
import FAQSection from '@/pages/home/components/FAQSection'
import HomeDownloadSection from '@/pages/home/components/HomeDownloadSection'
import { BriefingDemo, KnowledgeDemo, ResearchDemo } from '@/pages/home/components/ProductSections'
import { useFeatureReveals } from '@/pages/home/components/useFeatureReveals'
import { HomeDesignContext, useLocalizedDesign } from '@/pages/home/components/useHomeDesign'
import { getDocsUrl } from '@/utils/urls'
import { markPreviewReturn } from '../../../shared/preview-focus'
import Hero, { scenarios } from './Hero'

const features = {
  agent: { Demo: ResearchDemo, tint: 'bg-[#183d35]/60', zh: agent, en: agentEn, path: 'agent-workspace/create-agent' },
  library: {
    Demo: KnowledgeDemo,
    tint: 'bg-[#36495f]/60',
    zh: library,
    en: libraryEn,
    path: 'knowledge-content/notes-knowledge-agent'
  },
  automation: {
    Demo: BriefingDemo,
    tint: 'bg-[#793941]/60',
    zh: automation,
    en: automationEn,
    path: 'automation/scheduled-heartbeat'
  }
}
const bounds = 'mx-auto w-[calc(100%-36px)] max-w-[1640px] sm:w-[92%] xl:w-[86%]'
const heading =
  'text-balance font-[family-name:var(--orchard-serif)] text-[clamp(1.85rem,2.8vw,3.375rem)] font-semibold leading-[1.32]'
const intro = 'mt-5 text-balance text-[clamp(16px,1.15vw,22px)] leading-relaxed text-[#b6b7b6]'
const pill =
  'inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#161818]/65 px-5 py-3 text-sm font-medium transition-colors hover:bg-white/15 xl:text-base'

function Scenarios() {
  const { t } = useTranslation()
  return (
    <section id="scenarios" className={cn(bounds, 'scroll-mt-10 py-16 text-center lg:py-[6vw]')}>
      <h2 className={heading}>{t('flora_home.scenarios')}</h2>
      <p className={intro}>{t('flora_home.choose')}</p>
      <div className="mt-10 grid justify-items-center gap-4 lg:mt-16 lg:grid-cols-3">
        {scenarios.map((key, i) => {
          const { Demo, tint } = features[key]
          return (
            <a
              href={`#${key}`}
              key={key}
              className="home-feature-reveal group relative isolate flex w-full max-w-[570px] min-w-0 flex-col overflow-hidden rounded-[24px] p-[8%] text-left ring-1 ring-inset ring-white/10 focus-visible:outline-offset-4">
              <img
                src={orchard}
                alt=""
                loading="lazy"
                className="absolute inset-0 -z-30 size-full object-cover transition-transform duration-700 motion-safe:group-hover:scale-105"
              />
              <div className={cn('absolute inset-0 -z-20', tint)} />
              <div className="absolute inset-0 -z-10 bg-linear-to-b from-[#08090a]/2 via-[#08090a]/20 to-[#08090a]/95" />
              <div
                aria-hidden="true"
                className="pointer-events-none relative mb-7 flex min-h-[256px] w-full flex-1 items-center justify-center [container-type:inline-size] xl:min-h-[22vw] 2xl:max-h-[400px]">
                <div className="absolute left-1/2 w-[520px] shrink-0 origin-center -translate-x-1/2 [scale:calc(100cqw/520px)] [&>div]:bg-[#141417]">
                  <Demo />
                </div>
              </div>
              <h3 className="font-[family-name:var(--orchard-serif)] text-[clamp(25px,1.85vw,35px)] font-semibold">
                {t(`flora_home.tasks.${i}.0`)}
              </h3>
              <p className="mt-2 text-[clamp(15px,1.04vw,20px)] text-white/90">{t(`flora_home.tasks.${i}.1`)}</p>
              <span className={cn(pill, 'mt-5 self-start group-hover:bg-white/20')}>
                {t('flora_home.show')} <ArrowDown size={16} />
              </span>
            </a>
          )
        })}
      </div>
    </section>
  )
}

function Preview({ src, title }: { src: string; title: string }) {
  const opener = useRef<HTMLButtonElement>(null)
  const { t } = useTranslation()
  return (
    <Dialog.Root>
      <Dialog.Trigger
        ref={opener}
        aria-label={`${t('studio_preview.expand')} · ${title}`}
        className="group relative block w-full cursor-zoom-in data-[preview-return]:outline-none overflow-hidden rounded-[20px] text-white focus-visible:outline-offset-4">
        <img
          alt={title}
          src={src}
          loading="lazy"
          className="w-full transition-transform duration-700 motion-safe:group-hover:scale-[1.025]"
        />
        <ZoomIn className="absolute top-4 right-4 size-6 opacity-70 transition-opacity group-hover:opacity-100 md:opacity-0 md:group-focus-visible:opacity-100" />
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[70] bg-black/85 backdrop-blur-xl" />
        <Dialog.Content
          onCloseAutoFocus={() => markPreviewReturn(opener.current)}
          aria-describedby={undefined}
          className="fixed top-1/2 left-1/2 z-[71] w-[95vw] max-w-[1600px] -translate-x-1/2 -translate-y-1/2">
          <Dialog.Title className="sr-only">{title}</Dialog.Title>
          <div className="overflow-auto rounded-xl">
            <img
              src={src}
              alt={title}
              className="mx-auto max-h-[80dvh] w-auto max-w-none min-w-[min(780px,140vw)] md:max-w-full"
            />
          </div>
          <Dialog.Close
            aria-label={t('studio_preview.close')}
            className="absolute -top-4 right-0 grid size-10 cursor-pointer place-items-center rounded-full border border-white/20 bg-[#171819] text-white">
            <X size={20} />
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

function Details() {
  const { t, i18n } = useTranslation()
  return scenarios.map((key, i) => {
    const main = i === 0
    const feature = features[key]
    const title = t(`flora_home.details.${i}.0`)
    const figure = <Preview src={i18n.language.startsWith('zh') ? feature.zh : feature.en} title={title} />
    const guide = (
      <a
        className={cn('mt-7', main ? 'inline-flex items-center gap-2 hover:underline' : pill)}
        href={`${getDocsUrl(i18n.language)}advanced-basic/${feature.path}/`}>
        {t(`studio_preview.${key}.2`)} <ArrowUpRight size={18} />
      </a>
    )
    return (
      <section
        key={key}
        id={key}
        className={cn(
          bounds,
          'home-feature-reveal grid scroll-mt-14 items-center gap-9 py-14 lg:py-[5vw]',
          main ? 'max-w-[1496px] text-center' : 'lg:grid-cols-[.62fr_1fr] lg:gap-[6%]',
          key === 'library' && 'lg:grid-cols-[1fr_.62fr]'
        )}>
        <div className={cn(key === 'library' && 'lg:col-start-2 lg:row-start-1')}>
          <h2 className={cn(heading, !main && 'lg:text-[clamp(28px,2.45vw,47px)]')}>{title}</h2>
          <p className={cn(intro, !main && 'max-w-[526px]')}>{t(`flora_home.details.${i}.1`)}</p>
          {!main && guide}
        </div>
        {figure}
        {main && <div className="-mt-8">{guide}</div>}
      </section>
    )
  })
}

export default function FloraHome() {
  usePageMeta('home')
  const design = useLocalizedDesign()
  const ref = useFeatureReveals()
  return (
    <HomeDesignContext.Provider value={design}>
      <div className="home-design overflow-clip bg-[#08090a] text-[#faf9f6] [--orchard-serif:Newsreader,'Noto_Serif_SC','Songti_SC',STSong,serif] [--muted-foreground:#b6b7b6]!">
        <main ref={ref} id="home-content">
          <Hero />
          <Scenarios />
          <Details />
          <div className="[&_h2]:font-[family-name:var(--orchard-serif)] [&_h2]:text-[clamp(1.85rem,2.8vw,3.25rem)] [&_header>p]:hidden">
            <FAQSection />
          </div>
          <HomeDownloadSection orchard={orchard} />
        </main>
      </div>
    </HomeDesignContext.Provider>
  )
}
