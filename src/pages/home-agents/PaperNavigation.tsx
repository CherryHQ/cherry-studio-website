import { forwardRef } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'

import { useChangeLanguage } from '@/hooks/useChangeLanguage'
import { getEnterprisePortalUrl, trackEnterpriseNavigation } from '@/utils/analytics'
import { SiteHeader, type SiteLinkProps } from '../../../shared/SiteHeader'
import { mobileDownload, useProductSettings } from './ProductLayout'

const mobileAnchors = ['overview', 'models', 'tools', 'canvas', 'templates', 'sharing', 'faq']

// Only the marketing site uses React Router. Docs are a separate Next.js app.
const HeaderLink = forwardRef<HTMLAnchorElement, SiteLinkProps>(function HeaderLink({ href, ...props }, ref) {
  if (!href.startsWith('/') || href.startsWith('/docs/')) return <a {...props} href={href} ref={ref} />
  return <Link {...props} to={href} ref={ref} />
})

type Props = {
  mobile?: boolean
  fixed?: boolean
  mainId?: string
  onSearch?: () => void
}

export function PaperNavigation({ mobile, mainId, onSearch, fixed }: Props) {
  const { language, dark, zh } = useProductSettings()
  const changeLanguage = useChangeLanguage()
  const navigate = useNavigate()
  const { i18n } = useTranslation()
  const { pathname } = useLocation()
  const [params] = useSearchParams()
  const copy = i18n.getResourceBundle(language, 'translation')

  function toggle(param: 'lang' | 'theme') {
    if (param === 'lang') return changeLanguage(zh ? 'en-US' : 'zh-CN')
    const next = new URLSearchParams(params)
    next.set('theme', dark ? 'light' : 'dark')
    navigate({ search: next.toString(), hash: window.location.hash }, { replace: true, preventScrollReset: true })
  }

  return (
    <SiteHeader
      LinkComponent={HeaderLink}
      pathname={pathname}
      language={language}
      copy={copy}
      dark={dark}
      toggle={toggle}
      languageParam={params.has('lang') ? 'lang' : undefined}
      fixed={fixed}
      mainId={mainId ?? (mobile ? 'mobile-content' : 'paper-content')}
      homeAnchor={mobile || mainId ? undefined : '#agents'}
      onSearch={onSearch}
      enterpriseHref={getEnterprisePortalUrl(language)}
      onEnterpriseClick={() => trackEnterpriseNavigation('header', language)}
      downloadHref={mobile ? mobileDownload : undefined}
      sections={
        mobile ? mobileAnchors.map((id) => ({ href: `#${id}`, label: copy.mobile_showcase.nav[id] })) : undefined
      }
    />
  )
}
