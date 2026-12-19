import type { MouseEventHandler } from 'react'

import en from '../src/i18n/lang/en.json'
import zh from '../src/i18n/lang/zh.json'
import { FooterWordmark } from './FooterWordmark'
import { withLanguageParam } from './language-navigation'
import { discordLink, PaperFooterLinks } from './PaperFooterLinks'
import { SiteFooterBar } from './SiteFooterBar'
import { Brand, repo } from './SiteHeader'
import { SiteLanguageSelector } from './SiteLanguageSelector'
import { productTheme } from './site-theme'

function EnglishFooterLinks({
  docs,
  enterprise,
  onEnterpriseClick,
  hrefFor
}: {
  docs: string
  enterprise: string
  onEnterpriseClick?: MouseEventHandler<HTMLAnchorElement>
  hrefFor: (href: string) => string
}) {
  const c = en.agents_home
  const destinations = [
    ['/', '/mobile', '/subscription', enterprise],
    [docs, '/theme', '/resources/articles', '/subscription/faq'],
    [repo, discordLink.href, `${repo}/issues`, `${repo}/blob/main/CONTRIBUTING.md`],
    ['/careers', 'mailto:support@cherry-ai.com']
  ]

  return (
    <div className="grid grid-cols-2 justify-between gap-x-3 gap-y-8 text-[clamp(13px,1.13vw,21.76px)] md:grid-cols-4 lg:flex">
      <div className="col-span-full text-[var(--ink)] lg:w-[31.7%]">
        <Brand className="text-[clamp(20px,1.56vw,30px)] font-semibold" />
        <p className="mt-[1em] max-w-[19em] text-[1.06em] text-[var(--sub)]">{c.about}</p>
      </div>
      {c.groups.map(([title, ...items], i) => (
        <div className="flex flex-col items-start gap-[.87em]" key={title}>
          <h3 className="text-[1.125em] text-[var(--ink)] font-semibold">{title}</h3>
          {items.map((item, j) => (
            <a
              className="max-w-full wrap-anywhere hover:text-[var(--ink)]"
              key={item}
              href={hrefFor(destinations[i][j])}
              onClick={destinations[i][j] === enterprise ? onEnterpriseClick : undefined}>
              {item}
            </a>
          ))}
          {i === 1 && (
            <>
              <a className="hover:text-[var(--ink)]" href={hrefFor('/resources/videos/')}>
                {en.nav.videos}
              </a>
              <a className="hover:text-[var(--ink)]" href={hrefFor('/legal')}>
                {en.legal.index_title}
              </a>
            </>
          )}
        </div>
      ))}
    </div>
  )
}

interface Props {
  language: string
  dark: boolean
  mobile?: boolean
  enterpriseHref?: string
  languageParam?: 'lang' | 'locale'
  onEnterpriseClick?: MouseEventHandler<HTMLAnchorElement>
  onLanguageChange: (code: 'zh-cn' | 'en') => void
}

export function SiteFooter({
  language,
  dark,
  mobile = false,
  enterpriseHref,
  languageParam,
  onEnterpriseClick,
  onLanguageChange
}: Props) {
  const chinese = language.startsWith('zh')
  const { legal, agents_home } = chinese ? zh : en
  const docs = chinese ? '/docs/zh-cn/' : '/docs/en/'
  const enterprise =
    enterpriseHref ?? (chinese ? 'https://enterprise.cherryai.com.cn' : 'https://enterprise.cherryai.com')
  const hrefFor = (href: string) => withLanguageParam(href, language, languageParam)
  return (
    <footer lang={language} data-dark={dark} className={productTheme(dark)}>
      <div className="mx-auto flex w-(--site-frame-width) flex-col gap-[24.5px] pt-[clamp(40px,2.92vw,56px)] pb-[clamp(40px,5.52vw,106px)] text-[var(--sub)]">
        {chinese ? (
          <PaperFooterLinks
            mobile={mobile}
            docs={docs}
            enterprise={enterprise}
            onEnterpriseClick={onEnterpriseClick}
            hrefFor={hrefFor}
          />
        ) : (
          <EnglishFooterLinks
            docs={docs}
            enterprise={enterprise}
            onEnterpriseClick={onEnterpriseClick}
            hrefFor={hrefFor}
          />
        )}
        <FooterWordmark />
        <SiteFooterBar
          language={language}
          labels={{ terms: legal.documents.terms.title, privacy: legal.documents.client_privacy.title }}
          hrefFor={hrefFor}>
          <a href={hrefFor('/legal')}>{legal.index_title}</a>
          <SiteLanguageSelector footer aria={agents_home.lang} language={language} onChange={onLanguageChange} />
        </SiteFooterBar>
      </div>
    </footer>
  )
}
