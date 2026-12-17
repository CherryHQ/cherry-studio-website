import { useTranslation } from 'react-i18next'
import { useNavigate, useSearchParams } from 'react-router-dom'

import { savePreviewLanguage } from '@/i18n/previewLanguage'
import { redirectToLanguageDomain } from '@/utils/urls'

export function useChangeLanguage() {
  const { i18n } = useTranslation()
  const [params] = useSearchParams()
  const navigate = useNavigate()

  return (language: 'zh-CN' | 'en-US', hash = window.location.hash) => {
    if (language === i18n.language || redirectToLanguageDomain(language)) return

    savePreviewLanguage(language)
    void i18n.changeLanguage(language)
    const next = new URLSearchParams(params)
    next.set('lang', language === 'zh-CN' ? 'zh' : 'en')
    navigate({ search: next.toString(), hash }, { replace: true, preventScrollReset: true })
  }
}
