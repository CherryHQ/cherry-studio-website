import { useTranslation } from 'react-i18next'

import { enSocialLinks, getFriendlyLinks, socialLinks } from '@/components/website/footerLinks'
import { cn } from '@/lib/utils'
import { trackEnterpriseNavigation } from '@/utils/analytics'
import { paperArt } from './assets'
import { Brand, repo } from './Navigation'

const iconButton =
  'relative grid size-[clamp(36px,2.35vw,45px)] cursor-pointer place-items-center rounded-[30%] border border-[#e4e4e8] bg-[#fafafa] group-data-[dark=true]/site:border-[var(--edge)] group-data-[dark=true]/site:bg-[var(--panel)] transition-colors hover:bg-[var(--tint)]'
const socialIcons: Record<string, string> = {
  X: 'x.svg',
  Telegram: 'telegram.svg',
  GitHub: 'social-github.svg',
  GitCode: 'gitcode.svg',
  'Product Hunt': 'product-hunt.svg',
  RSS: 'rss.svg'
}
const title = 'mb-[1.1em] font-semibold text-[var(--ink)]'
const list = 'grid gap-[.72em]'

const communityLinks = socialLinks.map(({ href, alt }) => ({ href, alt, icon: paperArt(socialIcons[alt]) }))
const linkGroups = {
  zh: communityLinks,
  en: enSocialLinks,
  footer: [...communityLinks, { href: 'https://cherry-rss.ocool.online/', alt: 'RSS', icon: paperArt(socialIcons.RSS) }]
}

export function PaperSocialLinks({ group }: { group: keyof typeof linkGroups }) {
  const footer = group === 'footer'
  return (
    <div className={cn('flex flex-wrap', footer ? 'gap-[clamp(8px,.52vw,10px)]' : 'justify-center gap-2.5 sm:gap-3')}>
      {linkGroups[group].map(({ href, alt, icon }) => (
        <a
          key={alt}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          title={alt}
          className={cn(iconButton, !footer && 'size-11 bg-transparent sm:size-12')}>
          <img
            src={icon}
            alt={alt}
            className={cn('size-[46.5%] group-data-[dark=true]/site:invert', group === 'en' && 'brightness-0')}
          />
        </a>
      ))}
    </div>
  )
}

export function PaperFooterLinks({
  mobile = false,
  language,
  docs,
  enterprise
}: {
  mobile?: boolean
  language: string
  docs: string
  enterprise: string
}) {
  const { i18n } = useTranslation()
  const t = i18n.getFixedT(language)
  const sections = [
    {
      heading: 'Cherry Studio',
      links: [
        { href: enterprise, label: t('footer.cherry_studio.enterprise') },
        mobile ? { href: '/', label: t('articles.desktop') } : { href: '/mobile', label: t('agents_home.groups.0.2') },
        { href: repo, label: 'GitHub' },
        { href: 'https://gitcode.com/CherryHQ/cherry-studio', label: 'GitCode' },
        { href: docs, label: t('footer.cherry_studio.docs') },
        { href: '/subscription/faq', label: t('faq_page.link') },
        { href: '/legal', label: t('legal.index_title') }
      ]
    },
    { heading: t('paper_home.footer.friends'), links: getFriendlyLinks(true) }
  ]
  return (
    <div className="grid grid-cols-2 justify-between gap-x-5 gap-y-9 text-[clamp(14px,.9375vw,18px)] text-[#70717d] leading-[1.5] group-data-[dark=true]/site:text-[var(--sub)] md:grid-cols-[1fr_1fr_2fr] xl:grid-cols-[32.72%_18.63%_19%_max-content] [&_a:hover]:text-[var(--ink)]">
      <div className="col-span-full flex flex-col items-start gap-[1.33em] xl:col-span-1">
        <Brand className="font-semibold text-[clamp(20px,1.46vw,28px)] leading-[1.94] tracking-normal text-[var(--ink)] gap-[.486em] [&>img]:size-[1.75em]" />
        <p className="max-w-[29.45em] leading-[1.67]">{t('paper_home.footer.description')}</p>
        <PaperSocialLinks group="footer" />
      </div>
      {sections.map(({ heading, links }) => (
        <div key={heading}>
          <h3 className={title}>{heading}</h3>
          <ul className={list}>
            {links.map(({ href, label }) => (
              <li key={href}>
                <a
                  href={href}
                  target={href.startsWith('/') ? undefined : '_blank'}
                  rel="noopener noreferrer"
                  onClick={
                    href === enterprise
                      ? (event) => {
                          event.currentTarget.href = trackEnterpriseNavigation('footer', language)
                        }
                      : undefined
                  }>
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      ))}
      <div className="col-span-full md:col-span-1 xl:min-w-[16.89em] [font-family:var(--site-font-zh),system-ui,sans-serif]">
        <h3 className={title}>{t('nav.contact')}</h3>
        <div className={list}>
          {[
            [t('footer.contact_us.support_email'), 'support@cherry-ai.com'],
            [t('footer.contact_us.business_email'), 'bd@cherry-ai.com']
          ].map(([label, email]) => (
            <p key={email}>
              {label}
              <a className="whitespace-nowrap hover:underline" href={`mailto:${email}`}>
                {email}
              </a>
            </p>
          ))}
          <a className="w-fit" href={`${docs}question-contact/suggestions/`}>
            {t('footer.contact_us.feedback')}
          </a>
          <div className="flex items-center gap-[.89em]">
            <img
              src={paperArt('wechat.webp')}
              alt={t('footer.contact_us.wechat_qr_alt')}
              className="size-[clamp(94px,5.625vw,108px)] rounded-[14%] border border-[var(--edge)] bg-white p-1.5"
            />
            <span className="text-[.89em]">{t('footer.contact_us.wechat_official_account')}</span>
          </div>
        </div>
      </div>
    </div>
  )
}
