export interface HeaderLink {
  href: string
  label: string
  external?: boolean
  active?: boolean
  onClick?: () => string | undefined
  children?: HeaderLink[]
}

export interface HeaderCopy {
  articles: { desktop: string; mobile: string; more: string; language: string }
  nav: {
    pricing: string
    enterprise: string
    docs: string
    theme: string
    articles: string
    videos: string
    careers: string
  }
  agents_home: { menu: string; lang: string; theme: string; download: string }
  home_page: { skip: string }
}

interface HeaderNavigationOptions {
  copy: HeaderCopy
  language: string
  dark: boolean
  pathname?: string
  languageParam?: 'lang' | 'locale'
  enterpriseHref?: string
  onEnterpriseClick?: () => string | undefined
}

export function getHeaderLinks({
  copy: { articles, nav },
  language,
  dark,
  pathname = '',
  languageParam,
  enterpriseHref,
  onEnterpriseClick
}: HeaderNavigationOptions) {
  const chinese = language.startsWith('zh')
  const path = pathname.replace(/\/+$/, '') || '/'
  const inSection = (base: string) => path === base || path.startsWith(`${base}/`)
  // Forward presentation preferences only, never the current page's search or campaign parameters.
  function local(path: string) {
    const params = new URLSearchParams()
    if (languageParam) params.set(languageParam, chinese ? 'zh' : 'en')
    if (dark) params.set('theme', 'dark')
    return params.size ? `${path}${path.includes('?') ? '&' : '?'}${params}` : path
  }
  const home = local('/')
  const explore = local('/resources/articles')
  const links: HeaderLink[] = [
    { href: home, label: articles.desktop, active: path === '/' },
    { href: local('/mobile'), label: articles.mobile, active: inSection('/mobile') },
    {
      href: local('/subscription'),
      label: nav.pricing,
      active: inSection('/subscription')
    },
    {
      href: enterpriseHref ?? (chinese ? 'https://enterprise.cherryai.com.cn' : 'https://enterprise.cherryai.com'),
      label: nav.enterprise,
      external: true,
      onClick: onEnterpriseClick
    },
    { href: `/docs/${chinese ? 'zh-cn' : 'en'}/`, label: nav.docs, active: inSection('/docs') }
  ]
  const more = [
    { href: local('/resources/videos/'), label: nav.videos, active: path === '/resources/videos' },
    { href: local('/theme'), label: nav.theme, active: path === '/theme' },
    { href: local('/careers'), label: nav.careers, active: path === '/careers' }
  ]
  const searchActive = inSection('/resources/articles') || inSection('/resources/use-cases')
  return { home, links, more, search: `${explore}#explore-search`, searchActive, local }
}
