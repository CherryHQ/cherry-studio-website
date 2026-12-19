import { previewLanguageParamForHost, readPreviewLanguage, type SiteLanguage } from '@/i18n/previewLanguage'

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

export function isPreviewEnvironment(): boolean {
  return (
    typeof window !== 'undefined' && (import.meta.env.DEV || previewLanguageParamForHost(getCurrentHostname()) !== null)
  )
}

export function getPreviewLanguageParam() {
  if (typeof window === 'undefined' || isLanguageRedirectDomain()) return null
  return previewLanguageParamForHost(getCurrentHostname()) ?? (import.meta.env.DEV ? 'lang' : null)
}

// New tabs opened with noopener cannot inherit the source tab's preview language.
export function previewLink(path: string, language: string) {
  const param = getPreviewLanguageParam()
  return param ? `${path}?${param}=${language.startsWith('zh') ? 'zh' : 'en'}` : path
}

// Only branch previews select a different release region when switching languages.
const previewLanguageParam = getPreviewLanguageParam()
const previewLanguage = previewLanguageParam && readPreviewLanguage(previewLanguageParam)

export function getDomainDefaultLanguage(): SiteLanguage | null {
  return DOMAIN_LANGUAGE_MAP[getCurrentHostname()] ?? (previewLanguageParam === 'locale' ? previewLanguage : null)
}

export function getInitialSiteLanguage(): SiteLanguage {
  return getDomainDefaultLanguage() ?? previewLanguage ?? getConfiguredSiteLanguage()
}

export function getConfiguredSiteLanguage(): 'en-US' | 'zh-CN' {
  return import.meta.env.VITE_SITE_LOCALE?.toLowerCase().startsWith('zh') ? 'zh-CN' : 'en-US'
}

export function getSiteRegion(): 'cn' | 'global' {
  const language = getDomainDefaultLanguage() ?? getConfiguredSiteLanguage()
  return language === 'zh-CN' ? 'cn' : 'global'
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

export function redirectToLanguageDomain(
  language: string,
  options?: { replace?: boolean; pathname?: string }
): boolean {
  if (typeof window === 'undefined') return false

  const hostname = getCurrentHostname()
  const targetHostname = getLanguageDomain(language)

  const param = previewLanguageParamForHost(hostname)
  if (param === 'locale') {
    const previewUrl = new URL(window.location.href)
    if (options?.pathname) {
      if (previewUrl.pathname !== options.pathname) previewUrl.hash = ''
      previewUrl.pathname = options.pathname
    }
    previewUrl.searchParams.set('locale', language.toLowerCase().startsWith('zh') ? 'zh' : 'en')
    if (options?.replace) window.location.replace(previewUrl.toString())
    else window.location.assign(previewUrl.toString())
    return true
  }

  if (import.meta.env.DEV || !hostname || param === 'lang' || hostname === targetHostname) return false

  const targetUrl = new URL(window.location.href)
  targetUrl.protocol = 'https:'
  targetUrl.host = targetHostname
  if (options?.pathname) {
    if (targetUrl.pathname !== options.pathname) targetUrl.hash = ''
    targetUrl.pathname = options.pathname
  }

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
