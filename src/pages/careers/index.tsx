import {
  ArrowDown,
  ArrowUpRight,
  GitPullRequest,
  Handshake,
  Headset,
  Laptop,
  Mail,
  MapPin,
  Palette,
  PanelsTopLeft,
  PenLine,
  Settings,
  Sparkles,
  Sprout,
  TrendingUp,
  Users,
  Wrench
} from 'lucide-react'
import { useLayoutEffect } from 'react'
import { useTranslation } from 'react-i18next'

import FooterBar from '@/components/website/FooterBar'
import PageParticles from '@/components/website/PageParticles'
import { usePageMeta } from '@/hooks/usePageMeta'
import { cn } from '@/lib/utils'
import {
  ProductFooter,
  pill,
  primary,
  productTheme,
  secondary,
  useProductSettings
} from '@/pages/home-agents/ProductLayout'

const JD_COLLECTION_URL = 'https://mcnnox2fhjfq.feishu.cn/wiki/SnERwz76Zi9HPEkMuG5cSTHanVd'
const APPLICATION_EMAIL = 'join@cherry-ai.com'

const positions = [
  { key: 'designer', icon: Palette, color: 'bg-[#f6edff] text-[#7544b0]', table: 'ldx7Nenw6VUg5dly' },
  { key: 'fde', icon: Handshake, color: 'bg-[#e9f4ff] text-[#2469b6]', table: 'ldxcDrKorwZBKY8i' },
  { key: 'technical_director', icon: Laptop, color: 'bg-[#eff0fb] text-[#4e59a2]', table: 'ldxOwuMYDuEmE5Xt' },
  { key: 'engineering_intern', icon: Wrench, color: 'bg-[#ebf6f5] text-[#167668]', table: 'ldxOPacqg7TLd4kX' },
  { key: 'talent_operations', icon: Sprout, color: 'bg-[#edf7e9] text-[#44833b]', table: 'ldxcj4PsIjJNn1JP' },
  {
    key: 'commercial_operations_intern',
    icon: TrendingUp,
    color: 'bg-[#fff2e4] text-[#ad5929]',
    table: 'ldxSeabyfQ0Njg7A'
  },
  { key: 'backend', icon: Settings, color: 'bg-[#eaf2fc] text-[#35609c]', table: 'ldxz0HLNWBvC0aC1' },
  { key: 'technical_support_intern', icon: Headset, color: 'bg-[#ecf5f6] text-[#247478]', table: 'ldxlPzgsxSEMnI7Z' },
  { key: 'content_operations_intern', icon: PenLine, color: 'bg-[#fceef2] text-[#af4e69]', table: 'ldxyJLL0OOGJax9s' }
]

const benefits = [
  { key: 'ai_native', icon: Sparkles },
  { key: 'open_source', icon: GitPullRequest },
  { key: 'early_team', icon: Users },
  { key: 'product', icon: PanelsTopLeft }
]

const content = 'mx-auto w-[90%] max-w-[1280px] md:w-[85%]'
const heading =
  "text-[clamp(28px,2.4vw,46px)] font-semibold leading-[1.26] tracking-[-.027em] zh:tracking-normal zh:[font-family:'Noto_Serif_SC','Source_Han_Serif_SC','Songti_SC',STSong,Georgia,serif]"
const intro = 'mx-auto max-w-[42em] text-balance text-[clamp(15px,1.1vw,21px)] leading-[1.6] text-[var(--sub)]'
const button = cn(pill, 'min-h-[clamp(44px,2.92vw,56px)] gap-2.5 px-5 text-[clamp(14px,.94vw,18px)] sm:px-[1.6em]')

function ApplicationLinks({ showPositions = false }: { showPositions?: boolean }) {
  const { t } = useTranslation()
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex flex-wrap justify-center gap-2 sm:gap-3.5">
        <a href={`mailto:${APPLICATION_EMAIL}`} className={cn(button, primary, 'sm:min-w-[9.83em]')}>
          <Mail aria-hidden="true" className="size-[1.17em]" />
          {t('careers.apply_button')}
        </a>
        {showPositions && (
          <a href="#positions" className={cn(button, secondary, 'sm:min-w-[9.17em]')}>
            {t('careers.view_positions')}
            <ArrowDown aria-hidden="true" className="size-[1.12em]" />
          </a>
        )}
      </div>
      <a
        href={`mailto:${APPLICATION_EMAIL}`}
        className="text-[clamp(14px,.84vw,16px)] font-medium leading-[1.625] text-[var(--sub)] underline-offset-4 hover:underline">
        {APPLICATION_EMAIL}
      </a>
    </div>
  )
}

function OpenPositions() {
  const { t } = useTranslation()

  // The route loads lazily, so the initial hash can be processed before the list mounts.
  useLayoutEffect(() => {
    if (window.location.hash === '#positions') {
      document.getElementById('positions')?.scrollIntoView({ behavior: 'instant' })
    }
  }, [])

  return (
    <section
      id="positions"
      className={cn(content, 'scroll-mt-20 pt-[clamp(48px,4.64vw,89px)] pb-[clamp(48px,5.68vw,109px)]')}>
      <div className="mb-[clamp(24px,2.6vw,50px)] flex flex-wrap items-center justify-between gap-4">
        <h2 className={cn(heading, 'flex items-center gap-3 sm:gap-4')}>
          {t('careers.positions_title')}
          <span className="rounded-full bg-[var(--tint)] px-[.9em] py-[.22em] font-sans text-[clamp(14px,.94vw,18px)] font-medium leading-[1.4]">
            {positions.length}
          </span>
        </h2>
        <a
          href={JD_COLLECTION_URL}
          target="_blank"
          rel="noopener noreferrer"
          className={cn(button, 'border border-[var(--edge)] hover:bg-[var(--tint)] zh:sm:min-w-[10.6em]')}>
          {t('careers.view_full_jd')}
          <ArrowUpRight aria-hidden="true" className="size-[1.12em]" />
        </a>
      </div>
      <ul className="grid gap-3 lg:gap-[15px]">
        {positions.map(({ key, icon: Icon, color, table }) => (
          <li key={key}>
            <a
              href={`${JD_COLLECTION_URL}?table=${table}`}
              target="_blank"
              rel="noopener noreferrer"
              className="group grid grid-cols-[auto_1fr] items-center gap-x-3 gap-y-3 rounded-[20px] border border-[var(--edge)] p-5 transition-colors hover:border-[var(--sub)] focus-visible:outline-2 focus-visible:outline-offset-4 sm:gap-x-5 sm:rounded-[24px] md:min-h-[clamp(112px,7.1vw,136px)] md:grid-cols-[auto_1fr_auto] md:gap-x-6 md:px-[clamp(24px,1.67vw,32px)]">
              <span
                className={cn(
                  'grid size-10 place-items-center rounded-[30%] sm:size-[clamp(46px,2.92vw,56px)]',
                  color
                )}>
                <Icon aria-hidden="true" strokeWidth={1.75} className="size-1/2" />
              </span>
              <div className="contents sm:block">
                <h3 className="text-[clamp(17px,1.2vw,23px)] font-medium leading-[1.48]">
                  {t(`careers.positions.${key}.title`)}
                </h3>
                <p className="col-span-full text-[clamp(14px,.94vw,18px)] leading-[1.61] text-[var(--sub)] sm:mt-2">
                  {t(`careers.positions.${key}.description`)}
                </p>
              </div>
              <span className="col-span-full inline-flex items-center gap-1.5 text-[clamp(14px,.89vw,17px)] font-medium underline-offset-4 group-hover:underline sm:col-start-2 md:col-auto md:justify-end md:pr-[1.35em]">
                {t('careers.view_position')}
                <ArrowUpRight aria-hidden="true" className="size-[1.18em]" />
              </span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default function CareersPage() {
  const { t } = useTranslation()
  const { dark, language, c } = useProductSettings()
  usePageMeta('careers')

  return (
    <div
      lang={language}
      data-dark={dark}
      className={cn(productTheme(dark), 'relative isolate pt-[65px] md:pt-[73px] xl:pt-[81px]')}>
      <PageParticles />
      <main>
        <section className="flex min-h-[clamp(390px,30vw,575px)] flex-col items-center justify-center px-4 pt-16 pb-14 text-center">
          <h1 className="text-[clamp(29px,8.5vw,44px)] font-medium leading-[1.3] tracking-[-.045em] md:text-[clamp(44px,4vw,76px)] zh:tracking-[-.02em]">
            {t('careers.title')}
          </h1>
          <p className={cn(intro, 'mt-4 mb-[clamp(26px,2vw,38px)] text-[clamp(15px,1.15vw,22px)]')}>
            {t('careers.subtitle')}
          </p>
          <ApplicationLinks showPositions />
        </section>

        <section className="border-y border-[var(--edge)] py-[clamp(48px,4.64vw,89px)]">
          <div className={content}>
            <h2 className={cn(heading, 'mb-[clamp(28px,2.92vw,56px)] text-center')}>{t('careers.why_join')}</h2>
            <div className="grid gap-4 md:grid-cols-2">
              {benefits.map(({ key, icon: Icon }) => (
                <div
                  key={key}
                  className="flex flex-col justify-center gap-3 rounded-[24px] bg-[var(--tint)] p-[clamp(22px,1.67vw,32px)] md:min-h-[clamp(150px,9.8vw,188px)]">
                  <h3 className="flex items-center gap-3 text-[clamp(18px,1.15vw,22px)] font-medium leading-[1.55]">
                    <Icon aria-hidden="true" strokeWidth={1.75} className="size-[1.1em] shrink-0" />
                    {t(`careers.benefits.${key}.title`)}
                  </h3>
                  <p className="text-[clamp(14px,.89vw,17px)] leading-[1.7] text-[var(--sub)]">
                    {t(`careers.benefits.${key}.description`)}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <OpenPositions />

        <section className="border-t border-[var(--edge)] px-5 py-[clamp(52px,5.05vw,97px)] text-center">
          <h2 className={heading}>{t('careers.location_title')}</h2>
          <p className={cn(intro, 'mt-[clamp(16px,1.55vw,30px)] flex items-center justify-center gap-2')}>
            <MapPin aria-hidden="true" className="size-[1.05em] shrink-0" />
            {t('careers.location')}
          </p>
        </section>

        <section className="mx-2 flex min-h-[clamp(320px,22.3vw,428px)] flex-col justify-center rounded-[clamp(24px,2.2vw,42px)] bg-[#f6f7fa] [background-image:radial-gradient(ellipse_29%_118%_at_14%_47%,#d4e3ffa6,transparent),radial-gradient(ellipse_28%_114%_at_84%_50%,#eadafea3,transparent)] px-5 py-14 text-center dark:bg-[#16181c] dark:[background-image:radial-gradient(ellipse_at_left,#263250,transparent_55%),radial-gradient(ellipse_at_right,#352849,transparent_55%)] sm:mx-4">
          <h2 className={heading}>{t('careers.cta_title')}</h2>
          <p className={cn(intro, 'mt-4 mb-[clamp(24px,1.72vw,33px)]')}>{t('careers.cta_subtitle')}</p>
          <ApplicationLinks />
        </section>
      </main>
      <ProductFooter c={c} language={language} bottom={<FooterBar />} />
    </div>
  )
}
