import { useTranslation } from 'react-i18next'
import { useNavigate, useSearchParams } from 'react-router-dom'

import arrowIcon from '@/assets/images/home-agents/3-iconArrowUpRight.svg'
import downloadIcon from '@/assets/images/home-agents/3-iconDownload.svg'
import { WebsiteNotice } from '@/components/website/WebsiteBanner'
import { useChangeLanguage } from '@/hooks/useChangeLanguage'
import { useSiteDark } from '@/hooks/useSiteDark'
import { useVersionData } from '@/hooks/useVersionData'
import { cn } from '@/lib/utils'
import { isMobileDevice } from '@/utils/systemDetection'
import { Brand } from '../../../shared/SiteHeader'
import type { Copy } from './assets'
import ParticleFlow from './ParticleFlow'
import { productHeadline } from './productStyles'

export { productHeadline, productTheme } from './productStyles'

export const mobileDownload = '/download?platform=mobile'
export const pill =
  'inline-flex items-center justify-center gap-[.48em] whitespace-nowrap rounded-full px-[1.42em] font-medium tracking-[-.028em] transition-opacity hover:opacity-80 min-h-11'
export const primary = 'bg-[var(--ink)] text-[var(--paper)]'
export const secondary = 'bg-[var(--tint)] text-[var(--ink)]'

export function useProductLanguage() {
  const { i18n } = useTranslation()
  return i18n.language.startsWith('zh') ? 'zh-CN' : 'en-US'
}

export function useProductSettings() {
  const { i18n } = useTranslation()
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const language = useProductLanguage()
  const changeLanguage = useChangeLanguage()
  const zh = language === 'zh-CN'
  const dark = useSiteDark()
  const c = i18n.getFixedT(language)('agents_home', { returnObjects: true }) as Copy

  function toggle(param: 'lang' | 'theme') {
    const { hash } = window.location
    if (param === 'lang') return changeLanguage(zh ? 'en-US' : 'zh-CN', hash)
    const next = new URLSearchParams(params)
    next.set('theme', dark ? 'light' : 'dark')
    navigate({ search: next.toString(), hash }, { replace: true, preventScrollReset: true })
  }

  return { language, zh, dark, c, toggle }
}

const heroLink = 'text-sm text-[var(--sub)] hover:text-[var(--ink)]'

function PreviousVersionLink() {
  const { t } = useTranslation()
  const { versionData } = useVersionData({ minimumMajorVersion: 2 })
  if (!versionData) return null
  return (
    <a href="/download/v1" className={heroLink}>
      {t('download_v1')}
    </a>
  )
}

export function useProductDownload(mobilePage = false) {
  const { t } = useTranslation()
  const mobile = mobilePage || isMobileDevice()
  return {
    mobile,
    label: mobile ? t('mobile_showcase.get') : t('agents_home.desktop'),
    href: mobile ? mobileDownload : '/download'
  }
}

export function ProductHero({
  zh,
  dark,
  headline,
  alternate,
  mobile = false
}: {
  zh: boolean
  dark: boolean
  headline: string
  alternate: string
  mobile?: boolean
}) {
  const download = useProductDownload(mobile)
  return (
    <section className="relative isolate flex min-h-[clamp(390px,41.2vw,791px)] flex-col items-center justify-center gap-[clamp(28px,2.65vw,51px)] px-3 pb-0 text-center md:pt-[min(2.4vw,46px)]">
      <ParticleFlow dark={dark} />
      <Brand className="gap-[.32em] text-[clamp(18px,1.5vw,24px)] [&>img]:size-[1.25em]" />
      <h1 className={productHeadline(zh)}>{headline}</h1>
      {!mobile && <WebsiteNotice />}
      <div className="flex flex-col items-center gap-3.5">
        <div
          className={cn(
            'flex flex-wrap justify-center gap-3 text-[clamp(13px,1.04vw,20px)]',
            '[&_img]:size-[1.1em] [&>a:last-child_img]:size-[1.0556em]',
            mobile && 'max-[420px]:[&>a]:px-3'
          )}>
          {mobile && (
            <a href="/" className={cn(pill, secondary, 'h-[min(3.23vw,62px)]')}>
              {alternate}
              <img alt="" src={arrowIcon} className="size-[1.15em] shrink-0 group-data-[dark=true]/site:invert" />
            </a>
          )}
          <a
            href={download.href}
            className={cn(
              pill,
              primary,
              'h-[min(3.23vw,62px)] text-[clamp(13px,.94vw,18px)]',
              !mobile && 'px-[2em] max-[420px]:px-5'
            )}>
            <img alt="" src={downloadIcon} className="size-[1.15em] shrink-0 group-data-[dark=true]/site:invert" />
            {download.label}
          </a>
        </div>
        {!mobile && (
          <div className="flex flex-wrap justify-center gap-x-5 gap-y-2">
            <a href="/mobile" className={heroLink}>
              {alternate}
            </a>
            {zh && !download.mobile && <PreviousVersionLink />}
          </div>
        )}
      </div>
    </section>
  )
}
