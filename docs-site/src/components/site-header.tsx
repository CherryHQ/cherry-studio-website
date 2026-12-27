'use client'

import { useI18n } from 'fumadocs-ui/contexts/i18n'
import { useTheme } from 'fumadocs-ui/provider/base'
import { useEffect, useState } from 'react'

import { SiteHeader } from '../../../shared/SiteHeader'
import en from '../../../src/i18n/lang/en.json'
import zh from '../../../src/i18n/lang/zh.json'
import { previewLanguageParamForHost, savePreviewLanguage } from '../../../src/i18n/previewLanguage'

export function DocsSiteHeader({ locale }: { locale: string }) {
  const chinese = locale.startsWith('zh')
  const { onChange } = useI18n()
  const { resolvedTheme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  useEffect(() => {
    if (!previewLanguageParamForHost(window.location.hostname)) return
    savePreviewLanguage(chinese ? 'zh-CN' : 'en-US')
  }, [chinese])
  const dark = mounted && resolvedTheme === 'dark'

  return (
    <SiteHeader
      pathname="/docs"
      className="border-b border-black/[0.06] pb-0 dark:border-white/[0.08]"
      fixed
      hideOnScroll={false}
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
