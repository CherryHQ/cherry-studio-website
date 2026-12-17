'use client'

import { useI18n } from 'fumadocs-ui/contexts/i18n'
import { useTheme } from 'fumadocs-ui/provider/base'
import { useEffect, useState } from 'react'

import { SiteHeader } from '../../../shared/SiteHeader'
import en from '../../../src/i18n/lang/en.json'
import zh from '../../../src/i18n/lang/zh.json'
import { previewLanguageParamForHost } from '../../../src/i18n/previewLanguage'

export function DocsSiteHeader({ locale }: { locale: string }) {
  const chinese = locale.startsWith('zh')
  const { onChange } = useI18n()
  const { resolvedTheme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  const dark = mounted && resolvedTheme === 'dark'

  return (
    <SiteHeader
      pathname="/docs"
      fixed
      mainId="nd-docs-layout"
      copy={chinese ? zh : en}
      language={locale}
      languageParam={mounted ? (previewLanguageParamForHost(window.location.hostname) ?? undefined) : undefined}
      dark={dark}
      toggle={(param) => {
        if (param === 'lang') onChange?.(chinese ? 'en' : 'zh-cn')
        else setTheme(dark ? 'light' : 'dark')
      }}
    />
  )
}
