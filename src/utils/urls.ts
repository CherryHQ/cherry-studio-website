const ENGLISH_DOMAIN = 'cherryai.com'
const CHINESE_DOMAIN = 'cherryai.com.cn'

const DOMAIN_LANGUAGE_MAP: Record<string, 'en-US' | 'zh-CN'> = {
  [ENGLISH_DOMAIN]: 'en-US',
  [`www.${ENGLISH_DOMAIN}`]: 'en-US',
  [CHINESE_DOMAIN]: 'zh-CN',
  [`www.${CHINESE_DOMAIN}`]: 'zh-CN'
}

const LANGUAGE_REDIRECT_DOMAINS = [
  ENGLISH_DOMAIN,
  `www.${ENGLISH_DOMAIN}`,
  CHINESE_DOMAIN,
  `www.${CHINESE_DOMAIN}`,
  'cherry-ai.com',
  'www.cherry-ai.com'
]

function getCurrentHostname(): string {
  if (typeof window === 'undefined') return ''
  return window.location.hostname.toLowerCase()
}

function isBranchPreviewHost(hostname: string): boolean {
  return hostname.endsWith('-cherryai-website.cherryai.workers.dev')
}

function getPreviewLanguage(): 'en-US' | 'zh-CN' | null {
  if (!isBranchPreviewHost(getCurrentHostname())) return null

  const locale = new URLSearchParams(window.location.search).get('locale')
  const language = locale === 'zh' ? 'zh-CN' : locale === 'en' ? 'en-US' : null
  try {
    if (language) window.sessionStorage.setItem('preview-language', language)
    const saved = window.sessionStorage.getItem('preview-language')
    return language ?? (saved === 'zh-CN' || saved === 'en-US' ? saved : null)
  } catch {
    return language
  }
}

function isLocalDevelopmentHost(hostname: string): boolean {
  return (
    import.meta.env.DEV ||
    hostname === '' ||
    hostname === 'localhost' ||
    hostname.endsWith('.localhost') ||
    hostname === '127.0.0.1' ||
    hostname === '0.0.0.0' ||
    hostname === '::1'
  )
}

export function isPreviewEnvironment(): boolean {
  if (typeof window === 'undefined') return false
  const hostname = getCurrentHostname()
  return (
    import.meta.env.DEV ||
    hostname === 'localhost' ||
    hostname.endsWith('.localhost') ||
    hostname === '127.0.0.1' ||
    hostname === '0.0.0.0' ||
    hostname === '::1' ||
    isBranchPreviewHost(hostname)
  )
}

export function getDomainDefaultLanguage(): 'en-US' | 'zh-CN' | null {
  return DOMAIN_LANGUAGE_MAP[getCurrentHostname()] ?? getPreviewLanguage()
}

export function getSiteRegion(): 'cn' | 'global' {
  const domainLanguage = getDomainDefaultLanguage()
  if (domainLanguage) return domainLanguage === 'zh-CN' ? 'cn' : 'global'

  return import.meta.env.VITE_SITE_LOCALE?.toLowerCase().startsWith('en') ? 'global' : 'cn'
}

export function isEnglishSite(language: string): boolean {
  return getSiteRegion() === 'global' && language.toLowerCase().startsWith('en')
}

export function isLanguageRedirectDomain(): boolean {
  return LANGUAGE_REDIRECT_DOMAINS.includes(getCurrentHostname())
}

export function getLanguageDomain(language: string): string {
  return language.toLowerCase().startsWith('zh') ? CHINESE_DOMAIN : ENGLISH_DOMAIN
}

export function redirectToLanguageDomain(language: string, options?: { replace?: boolean }): boolean {
  if (typeof window === 'undefined') return false

  const hostname = getCurrentHostname()
  const targetHostname = getLanguageDomain(language)

  if (isBranchPreviewHost(hostname)) {
    const previewUrl = new URL(window.location.href)
    previewUrl.searchParams.set('locale', language.toLowerCase().startsWith('zh') ? 'zh' : 'en')
    if (options?.replace) window.location.replace(previewUrl.toString())
    else window.location.assign(previewUrl.toString())
    return true
  }

  if (isLocalDevelopmentHost(hostname) || hostname === targetHostname) return false

  const targetUrl = new URL(window.location.href)
  targetUrl.protocol = 'https:'
  targetUrl.host = targetHostname

  // Plus has no Chinese counterpart. Language switching returns to the Chinese homepage.
  if (targetHostname === CHINESE_DOMAIN && /^\/plus\/?$/i.test(targetUrl.pathname)) {
    targetUrl.pathname = '/'
    targetUrl.search = ''
    targetUrl.hash = ''
  }

  if (options?.replace) {
    window.location.replace(targetUrl.toString())
  } else {
    window.location.assign(targetUrl.toString())
  }

  return true
}

/**
 * 获取企业版网址
 */
export function getEnterpriseUrl(language: string): string {
  return language.toLowerCase().startsWith('zh')
    ? 'https://enterprise.cherryai.com.cn'
    : 'https://enterprise.cherryai.com'
}

export function getDocsUrl(language: string): string {
  return `/docs/${language.toLowerCase().startsWith('zh') ? 'zh-cn' : 'en'}/`
}

export function getMobileDocsUrl(language: string): string {
  return `${getDocsUrl(language)}mobile/`
}
