import { createContext, type ReactNode, useContext, useLayoutEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'

const SiteDark = createContext(false)

export function useSiteDark() {
  return useContext(SiteDark)
}

export function SiteTheme({ children }: { children: ReactNode }) {
  const [params] = useSearchParams()
  const explicit = params.get('theme')
  // The initial-theme script has already applied the URL or the saved docs preference.
  const [saved, setSaved] = useState(() => document.documentElement.classList.contains('dark'))
  const dark = explicit === 'dark' || (explicit !== 'light' && saved)

  useLayoutEffect(() => {
    const root = document.documentElement.classList
    root.toggle('light', !dark)
    root.toggle('dark', dark)
    if (explicit !== 'dark' && explicit !== 'light') return
    setSaved(dark)
    try {
      // Keep the existing Next.js storage key so existing documentation preferences survive.
      localStorage.setItem('cherry-docs-theme', explicit)
    } catch {
      // The URL and in-memory preference still work when storage is disabled.
    }
  }, [dark, explicit])

  return <SiteDark.Provider value={dark}>{children}</SiteDark.Provider>
}
