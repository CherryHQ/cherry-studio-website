export type SiteLanguage = 'en-US' | 'zh-CN'

export function savePreviewLanguage(language: SiteLanguage) {
  try {
    window.sessionStorage.setItem('preview-language', language)
  } catch {
    // Language switching still works in the current document when storage is blocked.
  }
}

function savedPreviewLanguage(): SiteLanguage | null {
  try {
    const saved = window.sessionStorage.getItem('preview-language')
    return saved === 'zh-CN' || saved === 'en-US' ? saved : null
  } catch {
    return null
  }
}

export type LanguageParam = 'lang' | 'locale'

export function previewLanguageParamForHost(hostname: string): LanguageParam | null {
  if (hostname.endsWith('-cherryai-website.cherryai.workers.dev')) return 'locale'
  if (hostname.endsWith('.localhost') || ['localhost', '127.0.0.1', '0.0.0.0', '::1', '[::1]'].includes(hostname)) {
    return 'lang'
  }
  return null
}

// An older history entry must not override the last selection on refresh or on the next link.
export function restorePreviewLanguage(param: LanguageParam): SiteLanguage | null {
  const saved = savedPreviewLanguage()
  if (!saved) return null

  const url = new URL(window.location.href)
  const code = saved.slice(0, 2)
  if (url.searchParams.has(param) && url.searchParams.get(param) !== code) {
    url.searchParams.set(param, code)
    window.history.replaceState(window.history.state, '', url)
  }
  return saved
}

export function readPreviewLanguage(param: LanguageParam): SiteLanguage | null {
  const [navigation] = window.performance.getEntriesByType('navigation') as PerformanceNavigationTiming[]
  if (navigation?.type === 'back_forward') {
    const restored = restorePreviewLanguage(param)
    if (restored) return restored
  }

  const locale = new URLSearchParams(window.location.search).get(param)?.toLowerCase()
  const language =
    locale === 'zh' || locale === 'zh-cn' ? 'zh-CN' : locale === 'en' || locale === 'en-us' ? 'en-US' : null
  if (language) savePreviewLanguage(language)
  return language ?? savedPreviewLanguage()
}
