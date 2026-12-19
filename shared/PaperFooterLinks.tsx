import type { MouseEventHandler } from 'react'

import GitCode from '../src/assets/images/home-agents/paper/gitcode.svg'
import ProductHunt from '../src/assets/images/home-agents/paper/product-hunt.svg'
import RSS from '../src/assets/images/home-agents/paper/rss.svg'
import GitHub from '../src/assets/images/home-agents/paper/social-github.svg'
import Telegram from '../src/assets/images/home-agents/paper/telegram.svg'
import wechat from '../src/assets/images/home-agents/paper/wechat.webp'
import X from '../src/assets/images/home-agents/paper/x.svg'
import Discord from '../src/assets/images/icons/discord-color.svg'
import Instagram from '../src/assets/images/icons/instagram-color.svg'
import LinkedIn from '../src/assets/images/icons/linkedin-color.svg'
import XColor from '../src/assets/images/icons/x-color.svg'
import zh from '../src/i18n/lang/zh.json'
import { cn, imageUrl } from '../src/lib/utils'
import { Brand, repo } from './SiteHeader'

const iconButton =
  'relative grid size-[clamp(36px,2.35vw,45px)] cursor-pointer place-items-center rounded-[30%] border border-[#e4e4e8] bg-[#fafafa] group-data-[dark=true]/site:border-[var(--edge)] group-data-[dark=true]/site:bg-[var(--panel)] transition-colors hover:bg-[var(--tint)]'
const title = 'mb-[1.1em] font-semibold text-[var(--ink)]'
const list = 'grid gap-[.72em]'

export const discordLink = { href: 'https://discord.gg/wez8HtpxqQ', icon: Discord, alt: 'Discord' }

const gitCode = 'https://gitcode.com/CherryHQ/cherry-studio'
const twitter = 'https://x.com/CherryStudioHQ'
const communityLinks = [
  { href: twitter, icon: X, alt: 'X' },
  { href: 'https://t.me/CherryStudioAI', icon: Telegram, alt: 'Telegram' },
  { href: repo, icon: GitHub, alt: 'GitHub' },
  { href: gitCode, icon: GitCode, alt: 'GitCode' },
  { href: 'https://www.producthunt.com/products/cherry-studio', icon: ProductHunt, alt: 'Product Hunt' }
]
const linkGroups = {
  zh: communityLinks,
  en: [
    discordLink,
    { href: 'https://www.instagram.com/cherrystudio_official/', icon: Instagram, alt: 'Instagram' },
    { href: 'https://www.linkedin.com/company/cherryhq/', icon: LinkedIn, alt: 'LinkedIn' },
    { href: twitter, icon: XColor, alt: 'X' }
  ],
  footer: [...communityLinks, { href: 'https://cherry-rss.ocool.online/', alt: 'RSS', icon: RSS }]
}

const friendlyLinks = [
  { href: 'https://www.newapi.ai/zh', label: 'New API' },
  { href: 'https://poe.com/', label: 'Poe' },
  { href: 'https://suanleme.cn', label: '算了么' },
  { href: 'https://gongke.net/', label: '攻壳智能体' },
  { href: 'https://lizhi.shop/', label: '数码荔枝正版软件' }
]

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
            src={imageUrl(icon)}
            alt={alt}
            className={cn('size-[46.5%] group-data-[dark=true]/site:invert', group === 'en' && 'brightness-0')}
          />
        </a>
      ))}
    </div>
  )
}

export function PaperFooterLinks({
  mobile,
  docs,
  enterprise,
  onEnterpriseClick,
  hrefFor
}: {
  mobile: boolean
  docs: string
  enterprise: string
  onEnterpriseClick?: MouseEventHandler<HTMLAnchorElement>
  hrefFor: (href: string) => string
}) {
  const sections = [
    {
      heading: 'Cherry Studio',
      links: [
        { href: enterprise, label: zh.footer.cherry_studio.enterprise },
        mobile ? { href: '/', label: zh.articles.desktop } : { href: '/mobile', label: zh.agents_home.groups[0][2] },
        { href: repo, label: 'GitHub' },
        { href: gitCode, label: 'GitCode' },
        { href: docs, label: zh.footer.cherry_studio.docs },
        { href: '/resources/videos/', label: zh.nav.videos },
        { href: '/subscription/faq', label: zh.faq_page.link },
        { href: '/legal', label: zh.legal.index_title }
      ]
    },
    { heading: zh.paper_home.footer.friends, links: friendlyLinks }
  ]
  return (
    <div className="grid grid-cols-2 justify-between gap-x-5 gap-y-9 text-[clamp(14px,.9375vw,18px)] text-[#70717d] leading-[1.5] group-data-[dark=true]/site:text-[var(--sub)] md:grid-cols-[1fr_1fr_2fr] xl:grid-cols-[32.72%_18.63%_19%_max-content] [&_a:hover]:text-[var(--ink)]">
      <div className="col-span-full flex flex-col items-start gap-[1.33em] xl:col-span-1">
        <Brand className="font-semibold text-[clamp(20px,1.46vw,28px)] leading-[1.94] tracking-normal text-[var(--ink)] gap-[.486em] [&>img]:size-[1.75em]" />
        <p className="max-w-[29.45em] leading-[1.67]">{zh.paper_home.footer.description}</p>
        <PaperSocialLinks group="footer" />
      </div>
      {sections.map(({ heading, links }) => (
        <div key={heading}>
          <h3 className={title}>{heading}</h3>
          <ul className={list}>
            {links.map(({ href, label }) => (
              <li key={href}>
                <a
                  href={hrefFor(href)}
                  target={href.startsWith('/') ? undefined : '_blank'}
                  rel="noopener noreferrer"
                  onClick={href === enterprise ? onEnterpriseClick : undefined}>
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      ))}
      <div className="col-span-full md:col-span-1 xl:min-w-[16.89em] [font-family:var(--site-font-zh),system-ui,sans-serif]">
        <h3 className={title}>{zh.nav.contact}</h3>
        <div className={list}>
          {[
            [zh.footer.contact_us.support_email, 'support@cherry-ai.com'],
            [zh.footer.contact_us.business_email, 'bd@cherry-ai.com']
          ].map(([label, email]) => (
            <p key={email}>
              {label}
              <a className="whitespace-nowrap hover:underline" href={`mailto:${email}`}>
                {email}
              </a>
            </p>
          ))}
          <a className="w-fit" href={hrefFor(`${docs}question-contact/suggestions/`)}>
            {zh.footer.contact_us.feedback}
          </a>
          <div className="flex items-center gap-[.89em]">
            <img
              loading="lazy"
              decoding="async"
              src={imageUrl(wechat)}
              alt={zh.footer.contact_us.wechat_qr_alt}
              className="size-[clamp(94px,5.625vw,108px)] rounded-[14%] border border-[var(--edge)] bg-white p-1.5"
            />
            <span className="text-[.89em]">{zh.footer.contact_us.wechat_official_account}</span>
          </div>
        </div>
      </div>
    </div>
  )
}
