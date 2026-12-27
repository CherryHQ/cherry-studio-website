export const ENGLISH_DOMAIN = 'cherryai.com'
export const CHINESE_DOMAIN = 'cherryai.com.cn'

export const LANGUAGE_REDIRECT_DOMAINS = [
  ENGLISH_DOMAIN,
  `www.${ENGLISH_DOMAIN}`,
  CHINESE_DOMAIN,
  `www.${CHINESE_DOMAIN}`,
  'cherry-ai.com',
  'www.cherry-ai.com'
]

export function getLanguageDomain(language: string): string {
  return language.toLowerCase().startsWith('zh') ? CHINESE_DOMAIN : ENGLISH_DOMAIN
}

// Docs and website links use the canonical domain of the selected language on production hosts.
export function getLanguageSiteOrigin(language: string, hostname: string): string | undefined {
  const host = hostname.toLowerCase()
  if (!LANGUAGE_REDIRECT_DOMAINS.includes(host)) return undefined
  const domain = getLanguageDomain(language)
  return host === domain || host === `www.${domain}` ? undefined : `https://${domain}`
}

export function getDocsLocaleSwitchUrl({
  pathname,
  nextLocale,
  hasSlug,
  hostname
}: {
  pathname: string
  nextLocale: string
  hasSlug: (slug: string) => boolean
  hostname: string
}): string {
  const parts = pathname.replace(/^\/docs(?=\/)/, '').split('/')
  const slug = decodeURIComponent(parts.slice(2).join('/').replace(/\/$/, ''))
  let target: string
  if (hasSlug(slug)) {
    parts[1] = nextLocale
    target = `/docs${parts.join('/')}`
    if (!target.endsWith('/')) target = `${target}/`
  } else {
    target = `/docs/${nextLocale}/`
  }
  const origin = getLanguageSiteOrigin(nextLocale, hostname)
  return origin ? `${origin}${target}` : target
}

// Run synchronously before hydration so a cross-language docs URL never paints on the wrong host.
export function getDocsDomainRedirectScript(): string {
  const hosts = JSON.stringify(LANGUAGE_REDIRECT_DOMAINS)
  const domains = JSON.stringify({ 'zh-cn': CHINESE_DOMAIN, en: ENGLISH_DOMAIN })
  return `(function(){var hosts=${hosts};var domains=${domains};var host=location.hostname.toLowerCase();if(hosts.indexOf(host)<0)return;var match=location.pathname.match(/^\\/docs\\/(zh-cn|en)(?:\\/|$)/);if(!match)return;var domain=domains[match[1]];if(host===domain||host==='www.'+domain)return;location.replace('https://'+domain+location.pathname+location.search+location.hash);})();`
}

export function withLanguageParam(href: string, language: string, param?: 'lang' | 'locale'): string {
  if (!param || !href.startsWith('/') || href.startsWith('//')) return href
  const hashIndex = href.indexOf('#')
  const base = hashIndex >= 0 ? href.slice(0, hashIndex) : href
  const hash = hashIndex >= 0 ? href.slice(hashIndex) : ''
  const code = language.toLowerCase().startsWith('zh') ? 'zh' : 'en'
  return `${base}${base.includes('?') ? '&' : '?'}${param}=${code}${hash}`
}
