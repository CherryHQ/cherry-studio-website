import { useTranslation } from 'react-i18next'

import { useChangeLanguage } from '@/hooks/useChangeLanguage'
import { SiteLanguageSelector } from '../../../shared/SiteLanguageSelector'

export default function LanguageSelector() {
  const { t, i18n } = useTranslation()
  const changeLanguage = useChangeLanguage()
  return (
    <SiteLanguageSelector
      footer
      aria={t('agents_home.lang')}
      language={i18n.resolvedLanguage || i18n.language}
      onChange={(code) => changeLanguage(code === 'zh-cn' ? 'zh-CN' : 'en-US')}
    />
  )
}
