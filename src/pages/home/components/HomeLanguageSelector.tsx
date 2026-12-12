import { ChevronDown, Globe } from 'lucide-react'
import type React from 'react'
import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { cn } from '@/lib/utils'
import { redirectToLanguageDomain } from '@/utils/urls'

const LanguageSelector: React.FC<{ placement?: 'header' | 'home-footer' }> = ({ placement }) => {
  const { i18n } = useTranslation()
  const [isOpen, setIsOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  const languages = [
    { code: 'zh-CN', name: '简体中文', flag: '🇨🇳', short: 'ZH' },
    { code: 'en-US', name: 'English', flag: '🇺🇸', short: 'EN' }
  ]

  // i18next 在未显式支持地区码时，可能返回 languageOnly（例如：'en'/'zh'）
  // 但实际渲染可能走 fallback（例如：'en-US'）。这里做一次归一化，避免选择器显示错语言。
  const resolvedLanguage = i18n.resolvedLanguage || i18n.language
  const activeCode = resolvedLanguage.startsWith('en') ? 'en-US' : resolvedLanguage.startsWith('zh') ? 'zh-CN' : 'en-US'

  const currentLanguage = languages.find((lang) => lang.code === activeCode) || languages[0]
  const homeHeader = placement === 'header'

  const handleLanguageChange = (languageCode: string) => {
    if (redirectToLanguageDomain(languageCode)) {
      setIsOpen(false)
      return
    }

    i18n.changeLanguage(languageCode)
    setIsOpen(false)
  }

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [])

  return (
    <div className={cn('relative', homeHeader && 'hidden min-[1001px]:block')} ref={dropdownRef}>
      <button
        className={cn(
          'flex h-9 cursor-pointer items-center focus-visible:outline-2 focus-visible:outline-primary',
          homeHeader
            ? 'rounded-full gap-1.5 px-3 text-[13px] text-[#c9c9c9] hover:bg-white/[0.06] hover:text-white light:text-muted-foreground light:hover:bg-accent light:hover:text-foreground'
            : placement === 'home-footer'
              ? 'rounded-full gap-1.5 border border-border bg-secondary/50 px-3 text-sm font-medium text-foreground transition-all hover:border-primary/30 hover:bg-secondary'
              : 'rounded-lg active:scale-95 focus:ring-primary/20 focus:ring-2 gap-1.5 border border-border bg-secondary/50 px-3 text-sm font-medium text-foreground transition-all hover:border-primary/30 hover:bg-secondary'
        )}
        onClick={() => setIsOpen(!isOpen)}
        type="button"
        aria-label="Select Language"
        aria-expanded={isOpen}>
        <Globe className="text-muted-foreground h-4 w-4" />
        <span className={cn(!homeHeader && 'text-xs font-semibold tracking-wide')}>
          {homeHeader ? (activeCode === 'en-US' ? '中文' : 'English') : currentLanguage.short}
        </span>
        <ChevronDown
          className={cn(
            'text-muted-foreground size-3 transition-transform duration-200',
            isOpen && 'rotate-180',
            homeHeader && 'hidden'
          )}
        />
      </button>

      {isOpen && (
        <div
          className={cn(
            'absolute right-0 z-[1000]',
            homeHeader ? 'top-full mt-2' : 'bottom-full mb-2',
            'min-w-[160px]',
            'border-border bg-card rounded-xl border shadow-2xl',
            'py-1.5',
            'animate-in fade-in slide-in-from-bottom-2 duration-200'
          )}>
          {languages.map((language) => {
            const isActive = language.code === activeCode
            return (
              <button
                key={language.code}
                className={cn(
                  'flex w-full cursor-pointer items-center gap-3',
                  'px-4 py-2.5',
                  'text-left text-sm',
                  'transition-colors duration-200',
                  'hover:bg-accent',
                  isActive ? 'text-primary bg-primary/10' : 'text-foreground'
                )}
                onClick={() => handleLanguageChange(language.code)}
                type="button">
                <span className="text-lg">{language.flag}</span>
                <span className="flex-1">{language.name}</span>
                {isActive && (
                  <span className="bg-primary text-primary-foreground flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold">
                    ✓
                  </span>
                )}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default LanguageSelector
