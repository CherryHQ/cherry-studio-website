import { m, useMotionTemplate, useReducedMotion, useSpring } from 'framer-motion'
import { type FC, type PointerEvent, useState } from 'react'
import { useTranslation } from 'react-i18next'

import homeLogo from '@/assets/images/home/cherry-studio.png'
import cherryWxQR from '@/assets/images/resource/cherrywx.png'
import ThemeToggle from '@/components/website/ThemeToggle'
import { spring } from '@/lib/motion'
import LanguageSelector from '@/pages/home/components/HomeLanguageSelector'
import { getEnterpriseUrl, trackEnterpriseNavigation } from '@/utils/analytics'
import { getDocsUrl } from '@/utils/urls'

function FooterWordmark() {
  const reducedMotion = useReducedMotion()
  const highlightX = useSpring(0, spring.settle)
  const maskImage = useMotionTemplate`radial-gradient(ellipse clamp(80px, 15vw, 260px) 135% at ${highlightX}px 40%, black 10%, transparent 100%)`
  const [active, setActive] = useState(false)

  function followPointer(event: PointerEvent<HTMLDivElement>) {
    if (reducedMotion || !event.isPrimary) return
    const x = event.clientX - event.currentTarget.getBoundingClientRect().left
    if (active) {
      highlightX.set(x)
    } else {
      highlightX.jump(x)
      setActive(true)
    }
  }

  return (
    <div
      aria-hidden="true"
      onPointerEnter={followPointer}
      onPointerMove={followPointer}
      onPointerLeave={() => setActive(false)}
      onPointerCancel={() => setActive(false)}
      onPointerUp={(event) => {
        if (event.pointerType !== 'mouse') setActive(false)
      }}
      className="relative col-start-1 row-start-1 h-[0.59em] self-start select-none overflow-hidden text-center text-[15.5vw] leading-[0.92] font-bold tracking-[-0.04em] whitespace-nowrap text-transparent [mask-image:linear-gradient(black_20%,transparent_115%)]">
      <span className="opacity-50 [-webkit-text-stroke:1px_var(--color-muted-foreground)]">Cherry Studio</span>
      <m.span
        style={{ maskImage }}
        data-active={active}
        className="pointer-events-none absolute inset-0 opacity-0 [-webkit-text-stroke:1.25px_var(--color-foreground)] transition-opacity duration-300 data-[active=true]:opacity-100 motion-reduce:hidden">
        Cherry Studio
      </m.span>
    </div>
  )
}

const HomeFooter: FC = () => {
  const { t, i18n } = useTranslation()
  const isZhCN = i18n.language === 'zh-CN'
  const isEn = i18n.language.startsWith('en')

  interface FooterLink {
    href: string
    label: string
    analyticsLocation?: string
  }

  const enterpriseHref = getEnterpriseUrl()
  const cherryLinks: FooterLink[] = [
    { href: enterpriseHref, label: t('footer.cherry_studio.enterprise'), analyticsLocation: 'footer' },
    { href: '/mobile', label: t('home_page.copy.footer.cherry_studio.mobile') },
    { href: 'https://github.com/CherryHQ/cherry-studio', label: t('footer.cherry_studio.github') },
    { href: 'https://gitcode.com/CherryHQ/cherry-studio', label: t('footer.cherry_studio.gitcode') },
    { href: getDocsUrl(i18n.language), label: t('footer.cherry_studio.docs') },
    { href: '#faq', label: t('home_faq.title') }
  ]

  const friendlyLinks = [
    { href: 'https://www.newapi.ai/zh', label: 'New API' },
    { href: 'https://suanleme.cn', label: isZhCN ? '算了么' : 'suanleme.cn' },
    { href: 'https://gongke.net/', label: isZhCN ? '攻壳智能体' : 'gongke.net' },
    { href: 'https://lizhi.shop/', label: isZhCN ? '数码荔枝正版软件' : 'DIGITALYCHEE' }
  ]

  return (
    <footer className="relative overflow-hidden bg-background">
      <div className="home-container">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[26%_1fr_18.5%] lg:gap-x-[9%]">
          {/* Brand Column */}
          <div className="space-y-8">
            <div className="flex items-center gap-2.5 text-xl font-medium text-foreground/90">
              <img src={homeLogo} alt="" className="size-10 rounded-[10.5px]" />
              Cherry Studio
            </div>
            <p className="text-base leading-[1.6] font-light text-foreground/90">
              {t('home_page.copy.footer.description')}
            </p>
          </div>

          {/* Links Columns */}
          <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-6">
            {/* Cherry Studio Links */}
            <div>
              <h4 className="mb-6 text-xl font-medium text-foreground/90">{t('footer.cherry_studio.title')}</h4>
              <ul className="space-y-2.5">
                {cherryLinks.map((link) => (
                  <li key={link.href}>
                    <a
                      href={link.href}
                      onClick={
                        link.analyticsLocation
                          ? (event) => {
                              event.currentTarget.href = trackEnterpriseNavigation(link.analyticsLocation ?? 'footer')
                            }
                          : undefined
                      }
                      target={link.href.startsWith('/') || link.href.startsWith('#') ? undefined : '_blank'}
                      rel="noopener noreferrer"
                      className="text-base font-light text-foreground/90 transition-colors duration-200 hover:text-foreground">
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Friendly Links */}
            <div>
              <h4 className="mb-6 text-xl font-medium text-foreground/90">
                {t('home_page.copy.footer.friendly_links.title')}
              </h4>
              <ul className="space-y-2.5">
                {friendlyLinks.map((link) => (
                  <li key={link.href}>
                    <a
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-base font-light text-foreground/90 transition-colors duration-200 hover:text-foreground">
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Contact Info Column */}
          <div>
            <h4 className="mb-6 text-xl font-bold text-foreground/90">{t('home_page.copy.nav.contact')}</h4>
            <ul className="space-y-2.5">
              <li>
                <span className="text-base font-light text-foreground/90">
                  {t('home_page.copy.footer.contact_us.support_email')}
                </span>
                <a
                  href="mailto:support@cherry-ai.com"
                  className="text-base font-light text-foreground/90 hover:underline">
                  support@cherry-ai.com
                </a>
              </li>
              <li>
                <span className="text-base font-light text-foreground/90">
                  {t('home_page.copy.footer.contact_us.business_email')}
                </span>
                <a href="mailto:bd@cherry-ai.com" className="text-base font-light text-foreground/90 hover:underline">
                  bd@cherry-ai.com
                </a>
              </li>
              {!isEn && (
                <li>
                  <a
                    href={`${getDocsUrl(i18n.language)}question-contact/suggestions/`}
                    className="text-base font-light text-foreground/90 transition-colors duration-200 hover:text-foreground">
                    {t('footer.contact_us.feedback')}
                  </a>
                </li>
              )}
            </ul>
            {/* 中文站：公众号二维码并入联系我们 */}
            {!isEn && (
              <div className="mt-5 flex items-center gap-3">
                <div className="border-border overflow-hidden rounded-lg border bg-white p-1.5">
                  <img src={cherryWxQR} alt={t('footer.contact_us.wechat_qr_alt')} className="h-20 w-20" />
                </div>
                <p className="text-base font-light text-foreground/80">
                  {t('footer.contact_us.wechat_official_account')}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="relative isolate mt-5 grid sm:mt-8">
        <FooterWordmark />
        <div className="site-container pointer-events-none relative col-start-1 row-start-1 flex flex-wrap items-end justify-between gap-x-6 gap-y-1 self-end pt-[6vw] pb-2 sm:items-center sm:pt-0 sm:pb-2">
          <p className="pointer-events-auto flex flex-wrap items-baseline gap-x-3 text-xs leading-relaxed text-muted-foreground">
            {isZhCN ? (
              <>
                <span>Copyright © 2026 上海千彗科技有限公司</span>
                <a
                  href="https://beian.miit.gov.cn/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-foreground">
                  沪ICP备2021031071号-4
                </a>
                <a
                  href="https://www.beian.gov.cn/portal/registerSystemInfo?recordcode=31011402021679"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-foreground">
                  沪公网安备31011402021679号
                </a>
              </>
            ) : (
              <span>Copyright © 2026 Cherry Intelligence</span>
            )}
          </p>
          <div className="pointer-events-auto ml-auto flex items-center gap-1 text-muted-foreground">
            <div className="[&>div>button]:gap-1 [&>div>button]:border-0 [&>div>button]:bg-transparent [&>div>button]:px-2 [&>div>button]:text-muted-foreground [&>div>button:hover]:text-foreground [&>div>button>svg:first-child]:hidden">
              <LanguageSelector placement="home-footer" />
            </div>
            <ThemeToggle className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-full hover:text-foreground focus-visible:outline-2 focus-visible:outline-primary" />
          </div>
        </div>
      </div>
    </footer>
  )
}

export default HomeFooter
