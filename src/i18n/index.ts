import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'

import productStats from '@/content/product-stats.json'
import { resolveLanguageSwitchPath } from '@/utils/article-path'
import {
  getDomainDefaultLanguage,
  getInitialSiteLanguage,
  getPreviewLanguageParam,
  isLanguageRedirectDomain,
  redirectToLanguageDomain
} from '@/utils/urls'
import en from './lang/en.json'
import zh from './lang/zh.json'
import { restorePreviewLanguage } from './previewLanguage'

const resources = {
  'en-US': {
    translation: en
  },
  'zh-CN': {
    translation: zh
  }
}

const SUPPORTED_LANGUAGES = ['en-US', 'zh-CN'] as const

// 更新HTML lang属性的函数
const updateHtmlLang = (language: string) => {
  const lower = language.toLowerCase()

  // 与 index.html 的 hreflang 保持一致：英文用 'en'，中文用 'zh-CN'
  if (lower.startsWith('en')) {
    document.documentElement.setAttribute('lang', 'en')
    return
  }

  if (lower.startsWith('zh')) {
    document.documentElement.setAttribute('lang', 'zh-CN')
    return
  }

  document.documentElement.setAttribute('lang', 'en')
}

const domainDefaultLanguage = getDomainDefaultLanguage()
const shouldRedirectLanguageDomain = !domainDefaultLanguage && isLanguageRedirectDomain()
const initialLanguage = getInitialSiteLanguage()

if (shouldRedirectLanguageDomain) {
  const pathname =
    typeof window === 'undefined'
      ? undefined
      : resolveLanguageSwitchPath(window.location.pathname, resources[initialLanguage].translation)
  redirectToLanguageDomain(initialLanguage, { replace: true, pathname })
}

const previewLanguageParam = getPreviewLanguageParam()
if (previewLanguageParam) {
  // Run before BrowserRouter reads a restored history entry.
  window.addEventListener('popstate', () => restorePreviewLanguage(previewLanguageParam))
  window.addEventListener('pageshow', (event) => {
    if (!event.persisted) return
    const saved = restorePreviewLanguage(previewLanguageParam)
    // A cached document also contains the old router state and regional configuration.
    if (saved && saved !== i18n.language) window.location.reload()
  })
}

i18n.use(initReactI18next).init({
  resources,
  supportedLngs: [...SUPPORTED_LANGUAGES],
  fallbackLng: domainDefaultLanguage ?? 'zh-CN',
  lng: initialLanguage,
  interpolation: {
    escapeValue: false,
    defaultVariables: productStats.labels
  }
})

// 监听语言变化，更新HTML lang属性
i18n.on('languageChanged', () => {
  updateHtmlLang(i18n.resolvedLanguage || i18n.language)
})

// 初始化时设置HTML lang属性
updateHtmlLang(i18n.resolvedLanguage || i18n.language)

export default i18n
