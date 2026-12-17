import { useTranslation } from 'react-i18next'

import { SiteFooterBar } from '../../../shared/SiteFooterBar'
import LanguageSelector from './LanguageSelector'

export default function FooterBar() {
  const { t, i18n } = useTranslation()
  return (
    <SiteFooterBar
      language={i18n.language}
      labels={{ terms: t('legal.documents.terms.title'), privacy: t('legal.documents.client_privacy.title') }}>
      <a href="/legal">{t('legal.index_title')}</a>
      <LanguageSelector />
    </SiteFooterBar>
  )
}
