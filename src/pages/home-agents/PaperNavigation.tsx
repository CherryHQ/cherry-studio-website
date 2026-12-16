import { forwardRef } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useLocation, useSearchParams } from 'react-router-dom'

import { getEnterprisePortalUrl, trackEnterpriseNavigation } from '@/utils/analytics'
import { SiteHeader, type SiteLinkProps } from '../../../shared/SiteHeader'
import type { Copy } from './assets'
import { mobileDownload } from './ProductLayout'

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
  language: string
  c: Copy
  dark: boolean
  toggle: (param: 'lang' | 'theme') => void
}

export function PaperNavigation({ language, c, dark, toggle, mobile, mainId, onSearch, fixed }: Props) {
  const { i18n } = useTranslation()
  const { pathname } = useLocation()
  const [params] = useSearchParams()
  const { articles, nav, home_page, mobile_showcase } = i18n.getResourceBundle(language, 'translation')
  return (
    <SiteHeader
      LinkComponent={HeaderLink}
      pathname={pathname}
      language={language}
      copy={{ articles, nav, home_page, agents_home: c }}
      dark={dark}
      toggle={toggle}
      explicitLanguage={params.has('lang')}
      fixed={fixed}
      mainId={mainId ?? (mobile ? 'mobile-content' : 'paper-content')}
      homeAnchor={mobile || mainId ? undefined : '#agents'}
      onSearch={onSearch}
      enterpriseHref={getEnterprisePortalUrl(language)}
      onEnterpriseClick={() => trackEnterpriseNavigation('header', language)}
      downloadHref={mobile ? mobileDownload : undefined}
      sections={
        mobile ? mobileAnchors.map((id, index) => ({ href: `#${id}`, label: mobile_showcase.nav[index] })) : undefined
      }
    />
  )
}
