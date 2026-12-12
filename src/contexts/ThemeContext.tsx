import {
  createContext,
  type FC,
  type ReactNode,
  useContext,
  useLayoutEffect,
  useState,
  useSyncExternalStore
} from 'react'
import { useLocation } from 'react-router-dom'

export const THEME_STORAGE_KEY = 'theme-preference'

type Theme = 'light' | 'dark' | 'system'

interface ThemeContextType {
  theme: Theme
  resolvedTheme: 'light' | 'dark'
  setTheme: (theme: Theme) => void
  isDark: boolean
  isLight: boolean
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined)

const systemDarkQuery = '(prefers-color-scheme: dark)'

function subscribeToSystemTheme(notify: () => void) {
  const query = window.matchMedia(systemDarkQuery)
  query.addEventListener('change', notify)
  return () => query.removeEventListener('change', notify)
}

const systemIsDark = () => window.matchMedia(systemDarkQuery).matches

export const ThemeProvider: FC<{ children: ReactNode }> = ({ children }) => {
  const { pathname } = useLocation()
  const [preference, setPreference] = useState<Theme | null>(() => {
    try {
      const stored = window.localStorage.getItem(THEME_STORAGE_KEY)
      if (stored === 'light' || stored === 'dark' || stored === 'system') return stored
    } catch {
      // ignore
    }
    return null
  })

  const theme = preference ?? (pathname === '/' ? 'dark' : 'system')
  const prefersDark = useSyncExternalStore(subscribeToSystemTheme, systemIsDark)
  const resolvedTheme = theme === 'system' ? (prefersDark ? 'dark' : 'light') : theme

  useLayoutEffect(() => {
    const classes = document.documentElement.classList
    classes.toggle('dark', resolvedTheme === 'dark')
    classes.toggle('light', resolvedTheme === 'light')
  }, [resolvedTheme])

  const setTheme = (newTheme: Theme) => {
    setPreference(newTheme)
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, newTheme)
    } catch {
      // ignore
    }
  }

  return (
    <ThemeContext.Provider
      value={{
        theme,
        resolvedTheme,
        setTheme,
        isDark: resolvedTheme === 'dark',
        isLight: resolvedTheme === 'light'
      }}>
      {children}
    </ThemeContext.Provider>
  )
}

export const useTheme = () => {
  const context = useContext(ThemeContext)
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider')
  }
  return context
}
