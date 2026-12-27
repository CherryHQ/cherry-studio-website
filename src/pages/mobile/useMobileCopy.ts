import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'

import type en from '@/i18n/lang/en.json'
import { useProductLanguage } from '@/pages/home-agents/ProductLayout'
import { getMobileData } from './data'

export function useMobileCopy() {
  const language = useProductLanguage()
  const { t, i18n } = useTranslation('translation', { keyPrefix: 'mobile_showcase', lng: language })
  const copy: typeof en.mobile_showcase = i18n.getResourceBundle(language, 'translation').mobile_showcase
  return { t, language, copy }
}

export function useMobileData() {
  const { language, copy } = useMobileCopy()
  return useMemo(() => ({ language, ...getMobileData(copy, language.startsWith('zh')) }), [copy, language])
}
