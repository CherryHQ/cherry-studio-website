import { useTranslation } from 'react-i18next'
import { useNavigate, useSearchParams } from 'react-router-dom'

import { savePreviewLanguage } from '@/i18n/previewLanguage'
import { resolveLanguageSwitchPath } from '@/utils/article-path'
import { redirectToLanguageDomain } from '@/utils/urls'

export function useChangeLanguage() {
  const { i18n } = useTranslation()
  const [params] = useSearchParams()
  const navigate = useNavigate()

  return (language: 'zh-CN' | 'en-US') => {
    if (language === i18n.language) return

    const translation = i18n.getResourceBundle(language, 'translation')
    const pathname = resolveLanguageSwitchPath(window.location.pathname, translation)
    const pathChanged = pathname !== window.location.pathname
    if (redirectToLanguageDomain(language, pathChanged ? { pathname } : undefined)) return

    savePreviewLanguage(language)
    void i18n.changeLanguage(language)
    const next = new URLSearchParams(params)
    next.set('lang', language === 'zh-CN' ? 'zh' : 'en')
    navigate(
      pathChanged
        ? { pathname, search: next.toString(), hash: '' }
        : { search: next.toString(), hash: window.location.hash },
      { replace: true, preventScrollReset: true }
    )
  }
}
