import { createContext, type ReactNode, useContext, useEffect, useLayoutEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'

const SiteDark = createContext(false)
const THEME_STORAGE_KEY = 'cherry-docs-theme'
type ThemePreference = 'light' | 'dark' | 'system'

function readThemePreference(): ThemePreference {
  try {
    const stored = localStorage.getItem(THEME_STORAGE_KEY)
    if (stored === 'light' || stored === 'dark' || stored === 'system') return stored
  } catch {
    // Fall back to the system preference when storage is unavailable.
  }
  return 'system'
}

function readSystemDark() {
  return window.matchMedia('(prefers-color-scheme: dark)').matches
}

export function useSiteDark() {
  return useContext(SiteDark)
}

export function SiteTheme({ children }: { children: ReactNode }) {
  const [params] = useSearchParams()
  const explicit = params.get('theme')
  // The initial-theme script has already applied the URL, saved preference, or system theme.
  const [preference, setPreference] = useState<ThemePreference>(() => {
    if (explicit === 'light' || explicit === 'dark') return explicit
    return readThemePreference()
  })
  const [systemDark, setSystemDark] = useState(readSystemDark)
  const dark =
    explicit === 'dark' || (explicit !== 'light' && (preference === 'dark' || (preference === 'system' && systemDark)))

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
    const handleChange = (event: MediaQueryListEvent) => setSystemDark(event.matches)
    mediaQuery.addEventListener('change', handleChange)
    return () => mediaQuery.removeEventListener('change', handleChange)
  }, [])

  useLayoutEffect(() => {
    const root = document.documentElement.classList
    root.toggle('light', !dark)
    root.toggle('dark', dark)
    if (explicit !== 'dark' && explicit !== 'light') return
    setPreference(explicit)
    try {
      // Keep the existing Next.js storage key so existing documentation preferences survive.
      localStorage.setItem(THEME_STORAGE_KEY, explicit)
    } catch {
      // The URL and in-memory preference still work when storage is disabled.
    }
  }, [dark, explicit])

  return <SiteDark.Provider value={dark}>{children}</SiteDark.Provider>
}
