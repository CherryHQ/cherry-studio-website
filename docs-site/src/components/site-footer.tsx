'use client'

import { useI18n } from 'fumadocs-ui/contexts/i18n'
import { useTheme } from 'fumadocs-ui/provider/base'
import { useEffect, useState } from 'react'

import { SiteFooter } from '../../../shared/SiteFooter'

export function DocsSiteFooter() {
  const { locale = 'en', onChange } = useI18n()
  const { resolvedTheme } = useTheme()
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])

  return (
    <SiteFooter
      language={locale}
      dark={mounted && resolvedTheme === 'dark'}
      onLanguageChange={(code) => onChange?.(code)}
    />
  )
}
