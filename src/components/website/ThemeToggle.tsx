import { Moon, Sun } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { useTheme } from '@/hooks/useTheme'

export default function ThemeToggle({ className }: { className: string }) {
  const { t } = useTranslation()
  const { isDark, setTheme } = useTheme()
  const nextTheme = isDark ? 'light' : 'dark'
  const label = t(`theme_switcher.switch_to_${nextTheme}`)

  return (
    <button type="button" aria-label={label} title={label} onClick={() => setTheme(nextTheme)} className={className}>
      {isDark ? <Sun aria-hidden="true" className="size-4" /> : <Moon aria-hidden="true" className="size-4" />}
    </button>
  )
}
