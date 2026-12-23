import { useTranslation } from 'react-i18next'
import { useMatch } from 'react-router-dom'

import { useChangeLanguage } from '@/hooks/useChangeLanguage'
import { useSiteDark } from '@/hooks/useSiteDark'
import { getEnterprisePortalUrl, trackEnterpriseNavigation } from '@/utils/analytics'
import { SiteFooter } from '../../../shared/SiteFooter'

export default function Footer() {
  const { i18n } = useTranslation()
  const language = i18n.resolvedLanguage || i18n.language
  const changeLanguage = useChangeLanguage()
  const dark = useSiteDark()
  const mobile = useMatch('/mobile')

  return (
    <SiteFooter
      language={language}
      dark={dark}
      mobile={!!mobile}
      enterpriseHref={getEnterprisePortalUrl(language)}
      onEnterpriseClick={(event) => {
        event.currentTarget.href = trackEnterpriseNavigation('footer', language)
      }}
      onLanguageChange={(code) => changeLanguage(code === 'zh-cn' ? 'zh-CN' : 'en-US')}
    />
  )
}
