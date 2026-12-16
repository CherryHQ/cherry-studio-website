import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'

import { useChangeLanguage } from '@/hooks/useChangeLanguage'
import { SiteLanguageSelector } from '../../../shared/SiteLanguageSelector'

export default function LanguageSelector({ inDrawer, trigger }: { inDrawer?: boolean; trigger?: ReactNode }) {
  const { i18n } = useTranslation()
  const changeLanguage = useChangeLanguage()
  return (
    <SiteLanguageSelector
      trigger={trigger}
      inDrawer={inDrawer}
      language={i18n.resolvedLanguage || i18n.language}
      onChange={(code) => changeLanguage(code === 'zh-cn' ? 'zh-CN' : 'en-US')}
    />
  )
}
