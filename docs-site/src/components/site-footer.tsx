'use client'

import { useI18n } from 'fumadocs-ui/contexts/i18n'

import { SiteFooterBar } from '../../../shared/SiteFooterBar'
import { SiteLanguageSelector } from '../../../shared/SiteLanguageSelector'
import en from '../../../src/i18n/lang/en.json'
import zh from '../../../src/i18n/lang/zh.json'

export function DocsSiteFooter() {
  const { locale = 'en', onChange } = useI18n()
  const { agents_home, legal } = locale.startsWith('zh') ? zh : en
  return (
    <footer>
      <SiteFooterBar
        language={locale}
        labels={{ terms: legal.documents.terms.title, privacy: legal.documents.client_privacy.title }}>
        <a href="/legal">{legal.index_title}</a>
        <SiteLanguageSelector footer aria={agents_home.lang} language={locale} onChange={(code) => onChange?.(code)} />
      </SiteFooterBar>
    </footer>
  )
}
