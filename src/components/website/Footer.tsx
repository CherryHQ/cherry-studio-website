import type { FC } from 'react'
import { useTranslation } from 'react-i18next'

import cherryLogo from '@/assets/images/cherry-logo.svg'
import rssIcon from '@/assets/images/icons/rss.svg'
import rssColorIcon from '@/assets/images/icons/rss-color.svg'
import cherryWxQR from '@/assets/images/resource/cherrywx.webp'
import { getEnterpriseUrl, trackEnterpriseNavigation } from '@/utils/analytics'
import { getDocsUrl } from '@/utils/urls'
import FooterBar from './FooterBar'
import { getFriendlyLinks, socialLinks, useFooterRSS } from './footerLinks'

const Footer: FC = () => {
  const { t, i18n } = useTranslation()
  const isZhCN = i18n.language === 'zh-CN'
  const isEn = i18n.language.startsWith('en')

  const { rssCopied, handleCopyRSS } = useFooterRSS()

  interface FooterLink {
    href: string
    label: string
    analyticsLocation?: string
  }

  // 英文站不展示 GitCode；两站均保留企业版、移动版和站内文档入口。
  const enterpriseHref = getEnterpriseUrl()
  const cherryLinks: FooterLink[] = isEn
    ? [
        { href: enterpriseHref, label: t('footer.cherry_studio.enterprise'), analyticsLocation: 'footer' },
        { href: '/mobile', label: t('footer.cherry_studio.mobile') },
        { href: 'https://github.com/CherryHQ/cherry-studio', label: t('footer.cherry_studio.github') },
        { href: getDocsUrl(i18n.language), label: t('footer.cherry_studio.docs') },
        { href: '/subscription/faq', label: t('faq_page.link') }
      ]
    : [
        { href: enterpriseHref, label: t('footer.cherry_studio.enterprise'), analyticsLocation: 'footer' },
        { href: '/mobile', label: t('footer.cherry_studio.mobile') },
        { href: 'https://github.com/CherryHQ/cherry-studio', label: t('footer.cherry_studio.github') },
        { href: 'https://gitcode.com/CherryHQ/cherry-studio', label: t('footer.cherry_studio.gitcode') },
        { href: getDocsUrl(i18n.language), label: t('footer.cherry_studio.docs') },
        { href: '/subscription/faq', label: t('faq_page.link') }
      ]

  const communityLinks = [
    { href: 'https://discord.gg/wez8HtpxqQ', label: 'Discord' },
    { href: 'https://x.com/CherryStudioHQ', label: 'X' },
    { href: 'https://www.linkedin.com/company/cherryhq/', label: 'LinkedIn' },
    { href: 'https://www.instagram.com/cherrystudio_official/', label: 'Instagram' }
  ]

  const friendlyLinks = getFriendlyLinks(isZhCN)

  return (
    <footer className="border-border bg-card relative border-t">
      {/* Main Footer */}
      <div className="mx-auto max-w-[1400px] px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="space-y-5 lg:col-span-4">
            <img src={cherryLogo} alt="Cherry Studio" className="h-8 w-auto" />
            <p className="text-muted-foreground text-sm leading-relaxed">{t('footer.description')}</p>
            {!isEn && (
              <div className="flex flex-wrap gap-2">
                {socialLinks.map((link) => (
                  <a
                    key={link.alt}
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group border-border bg-secondary/50 hover:bg-secondary relative flex h-9 w-9 items-center justify-center rounded-lg border transition-all duration-200">
                    <img
                      src={link.icon}
                      alt={link.alt}
                      className="h-4 w-4 transition-opacity duration-200 group-hover:opacity-0 dark:invert"
                    />
                    <img
                      src={link.colorIcon}
                      alt={link.alt}
                      className={`absolute h-4 w-4 opacity-0 transition-opacity duration-200 group-hover:opacity-100 ${link.colorDarkInvert ? 'dark:invert' : ''}`}
                    />
                  </a>
                ))}
                <div className="flex cursor-pointer items-center gap-2">
                  <button
                    type="button"
                    onClick={handleCopyRSS}
                    className="group border-border bg-secondary/50 hover:bg-secondary relative flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border transition-all duration-200">
                    <img
                      src={rssIcon}
                      alt="RSS"
                      className="h-4 w-4 cursor-pointer transition-opacity duration-200 group-hover:opacity-0 dark:invert"
                    />
                    <img
                      src={rssColorIcon}
                      alt="RSS"
                      className="absolute h-4 w-4 cursor-pointer opacity-0 transition-opacity duration-200 group-hover:opacity-100"
                    />
                  </button>

                  <span
                    aria-live="polite"
                    className={`text-muted-foreground select-none whitespace-nowrap text-xs transition-opacity duration-300 ease-out ${rssCopied ? 'opacity-100' : 'pointer-events-none opacity-0'}`}>
                    {t('footer.rss_copied')}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Links Columns */}
          <div className="grid grid-cols-2 gap-8 lg:col-span-5">
            {/* Cherry Studio Links */}
            <div>
              <h4 className="text-foreground mb-4 text-sm font-semibold">{t('footer.cherry_studio.title')}</h4>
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
                      target={link.href.startsWith('/') ? undefined : '_blank'}
                      rel="noopener noreferrer"
                      className="text-muted-foreground hover:text-primary text-sm transition-colors duration-200">
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Community Links - 线上英文站 */}
            {isEn && (
              <div>
                <h4 className="text-foreground mb-4 text-sm font-semibold">{t('footer.community.title')}</h4>
                <ul className="space-y-2.5">
                  {communityLinks.map((link) => (
                    <li key={link.href}>
                      <a
                        href={link.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-muted-foreground hover:text-primary text-sm transition-colors duration-200">
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Friendly Links */}
            {!isEn && (
              <div>
                <h4 className="text-foreground mb-4 text-sm font-semibold">{t('footer.friendly_links.title')}</h4>
                <ul className="space-y-2.5">
                  {friendlyLinks.map((link) => (
                    <li key={link.href}>
                      <a
                        href={link.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-muted-foreground hover:text-primary text-sm transition-colors duration-200">
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Contact Info Column */}
          <div className="lg:col-span-3">
            <h4 className="text-foreground mb-4 text-sm font-semibold">{t('nav.contact')}</h4>
            <ul className="space-y-2.5">
              <li>
                <span className="text-muted-foreground text-sm">{t('footer.contact_us.support_email')}: </span>
                <a href="mailto:support@cherry-ai.com" className="text-primary text-sm hover:underline">
                  support@cherry-ai.com
                </a>
              </li>
              <li>
                <span className="text-muted-foreground text-sm">{t('footer.contact_us.business_email')}: </span>
                <a href="mailto:bd@cherry-ai.com" className="text-primary text-sm hover:underline">
                  bd@cherry-ai.com
                </a>
              </li>
              {!isEn && (
                <li>
                  <a
                    href={`${getDocsUrl(i18n.language)}question-contact/suggestions/`}
                    className="text-muted-foreground hover:text-primary text-sm transition-colors duration-200">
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
                <p className="text-muted-foreground text-xs">{t('footer.contact_us.wechat_official_account')}</p>
              </div>
            )}
          </div>
        </div>
      </div>

      <FooterBar />
    </footer>
  )
}

export default Footer
