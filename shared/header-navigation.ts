export interface HeaderLink {
  href: string
  label: string
  badge?: string
  external?: boolean
  active?: boolean
  analyticsLocation?: string
  onClick?: () => string | undefined
  children?: HeaderLink[]
}

interface HeaderLabels {
  desktop: string
  mobile: string
  docs: string
  theme: string
  more: string
  articles: string
  careers: string
  enterprise: string
  pricing: string
  pricing_badge: string
}

interface HeaderNavigationOptions {
  labels: HeaderLabels
  language: string
  englishSite: boolean
  pathname: string
  docsActive?: boolean
  enterpriseHref?: string
  onEnterpriseClick?: () => string | undefined
}

export function getHeaderLinks({
  labels,
  language,
  englishSite,
  pathname,
  docsActive = false,
  enterpriseHref,
  onEnterpriseClick
}: HeaderNavigationOptions): HeaderLink[] {
  const chinese = language.toLowerCase().startsWith('zh')
  const desktop: HeaderLink = {
    href: '/',
    label: labels.desktop,
    active: !docsActive && pathname === '/'
  }
  const mobile: HeaderLink = {
    href: '/mobile',
    label: labels.mobile,
    active: !docsActive && pathname.startsWith('/mobile')
  }
  const docs: HeaderLink = {
    href: `/docs/${chinese ? 'zh-cn' : 'en'}/`,
    label: labels.docs,
    active: docsActive
  }
  const enterprise: HeaderLink = {
    href: enterpriseHref ?? (chinese ? 'https://enterprise.cherryai.com.cn' : 'https://enterprise.cherryai.com'),
    label: labels.enterprise,
    external: true,
    analyticsLocation: 'header_enterprise',
    onClick: onEnterpriseClick
  }
  const pricing: HeaderLink = {
    href: '/subscription',
    label: labels.pricing,
    badge: englishSite ? labels.pricing_badge : undefined,
    active: !docsActive && (pathname === '/subscription' || pathname.startsWith('/subscription/'))
  }
  const theme: HeaderLink = {
    href: '/theme',
    label: labels.theme,
    active: !docsActive && pathname === '/theme'
  }
  const articles: HeaderLink = {
    href: '/resources/articles/',
    label: labels.articles,
    active: !docsActive && (pathname.startsWith('/resources/articles') || pathname.startsWith('/resources/use-cases/'))
  }

  const links = [desktop, mobile, pricing, enterprise, docs, articles]
  if (englishSite) return [...links, theme]

  const careers: HeaderLink = {
    href: '/careers',
    label: labels.careers,
    active: !docsActive && pathname === '/careers'
  }
  const more: HeaderLink = {
    href: '#more',
    label: labels.more,
    active: theme.active || careers.active,
    children: [theme, careers]
  }
  return [...links, more]
}
