import { useTranslation } from 'react-i18next'

/** Demo copy key ('en' | 'zh') and the BCP 47 tag used for text segmentation. */
export function useDemoLocale() {
  const { i18n } = useTranslation()
  const locale = (i18n.resolvedLanguage || i18n.language).startsWith('en') ? 'en' : 'zh'
  return { locale, tag: locale === 'en' ? 'en-US' : 'zh-CN' } as const
}
