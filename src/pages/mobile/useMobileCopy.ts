import { useTranslation } from 'react-i18next'

import { useProductLanguage } from '@/pages/home-agents/ProductLayout'

export function useMobileCopy() {
  const language = useProductLanguage()
  const { t } = useTranslation('translation', { keyPrefix: 'mobile_showcase', lng: language })
  return { t, language }
}
