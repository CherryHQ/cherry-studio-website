import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate, useSearchParams } from 'react-router-dom'

import FooterBar from '@/components/website/FooterBar'
import { WebsiteNotice } from '@/components/website/WebsiteBanner'
import { useChangeLanguage } from '@/hooks/useChangeLanguage'
import { useSiteDark } from '@/hooks/useSiteDark'
import { useVersionData } from '@/hooks/useVersionData'
import { cn } from '@/lib/utils'
import { getEnterprisePortalUrl } from '@/utils/analytics'
import { isMobileDevice } from '@/utils/systemDetection'
import { getDocsUrl } from '@/utils/urls'
import type { Copy } from './assets'
import { FooterWordmark } from './FooterWordmark'
import { Brand, Glyph, repo } from './Navigation'
import { PaperFooterLinks } from './PaperFooterLinks'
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

  function toggle(param: 'lang' | 'theme', hash = window.location.hash) {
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
  paper = true,
  headline,
  alternate,
  mobile = false
}: {
  zh: boolean
  dark: boolean
  paper?: boolean
  headline: string
  alternate: string
  mobile?: boolean
}) {
  const download = useProductDownload(mobile)
  return (
    <section
      className={cn(
        'flex min-h-[clamp(460px,47.03vw,903px)] flex-col items-center justify-center gap-[clamp(28px,2.65vw,51px)] px-3 pb-[min(4.48vw,86px)] text-center',
        paper && 'relative isolate min-h-[clamp(390px,41.2vw,791px)] pb-0 md:pt-[min(2.4vw,46px)]'
      )}>
      {paper && <ParticleFlow dark={dark} />}
      <Brand className="gap-[.32em] text-[clamp(18px,1.5vw,24px)] [&>img]:size-[1.25em]" />
      <h1 className={productHeadline(zh)}>{headline}</h1>
      {paper && !mobile && <WebsiteNotice />}
      <div className="flex flex-col items-center gap-3.5">
        <div
          className={cn(
            'flex flex-wrap justify-center gap-3 text-[clamp(13px,1.04vw,20px)]',
            paper ? '[&_img]:size-[1.1em] [&>a:last-child_img]:size-[1.0556em]' : 'max-[430px]:flex-col',
            paper && mobile && 'max-[420px]:[&>a]:px-3'
          )}>
          {mobile && (
            <a href="/" className={cn(pill, secondary, 'h-[min(3.23vw,62px)]')}>
              {alternate}
              <Glyph name="3-iconArrowUpRight" />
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
            <Glyph name="3-iconDownload" />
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

export function ProductFooter({
  c,
  language,
  paper = true,
  classic = false,
  mobile = false,
  bottom
}: {
  c: Copy
  language: string
  paper?: boolean
  classic?: boolean
  mobile?: boolean
  bottom?: ReactNode
}) {
  const { t } = useTranslation()
  const zh = language.startsWith('zh')
  const centered = paper || classic
  const docs = getDocsUrl(language)
  const enterprise = getEnterprisePortalUrl(language)
  const destinations = [
    ['/', '/mobile', '/subscription', enterprise],
    [docs, '/theme', '/resources/articles', '/subscription/faq'],
    [repo, 'https://discord.gg/wez8HtpxqQ', `${repo}/issues`, `${repo}/blob/main/CONTRIBUTING.md`],
    ['/careers', 'mailto:support@cherry-ai.com']
  ]

  return (
    <footer
      className={cn(
        'mx-auto w-[90%] md:w-[85%] max-w-[1632px]',
        'flex flex-col gap-9 pt-[clamp(40px,2.92vw,56px)] pb-8 text-[var(--sub)]',
        paper && 'gap-[24.5px] pb-[clamp(40px,5.52vw,106px)]',
        bottom && 'gap-[clamp(40px,2.71vw,52px)] pb-0',
        !centered && 'pt-[clamp(58px,5.2vw,100px)] leading-[1.625] [&_h3]:leading-[1.78]'
      )}>
      {paper && zh ? (
        <PaperFooterLinks mobile={mobile} language={language} docs={docs} enterprise={enterprise} />
      ) : (
        <div className="grid grid-cols-2 justify-between gap-x-3 gap-y-8 text-[clamp(13px,1.13vw,21.76px)] md:grid-cols-4 lg:flex">
          <div className="col-span-full text-[var(--ink)] lg:w-[31.7%]">
            <Brand className={cn('text-[clamp(20px,1.56vw,30px)]', paper && 'font-semibold')} />
            <p className="mt-[1em] max-w-[19em] text-[1.06em] text-[var(--sub)]">{c.about}</p>
          </div>
          {c.groups.map(([title, ...items], i) => (
            <div className="flex flex-col items-start gap-[.87em]" key={title}>
              <h3 className={cn('text-[1.125em] text-[var(--ink)]', paper ? 'font-semibold' : 'font-medium')}>
                {title}
              </h3>
              {items.map((item, j) => (
                <a className="max-w-full wrap-anywhere hover:text-[var(--ink)]" key={item} href={destinations[i][j]}>
                  {item}
                </a>
              ))}
              {i === 1 && (
                <a className="hover:text-[var(--ink)]" href="/legal">
                  {t('legal.index_title')}
                </a>
              )}
            </div>
          ))}
        </div>
      )}
      {bottom ?? (
        <>
          {centered && <FooterWordmark paper={paper} />}
          <FooterBar />
        </>
      )}
    </footer>
  )
}
