'use client'

import * as Dropdown from '@radix-ui/react-dropdown-menu'

import languageImage from '../src/assets/images/home-agents/1-iconChevronDown1.svg'
import globeImage from '../src/assets/images/home-agents/1-iconGlobe.svg'
import { cn, imageUrl } from '../src/lib/utils'
import { PopMenu, siteMenuTheme } from './PopMenu'

const languages = [
  { code: 'zh-cn', label: '中文' },
  { code: 'en', label: 'English' }
] as const

interface Props {
  language: string
  aria: string
  onChange: (code: 'zh-cn' | 'en') => void
  footer?: boolean
}

export function SiteLanguageSelector({ language, aria, onChange, footer }: Props) {
  const current = language.startsWith('zh') ? languages[0] : languages[1]
  const selector = (
    <PopMenu
      side={footer ? 'top' : 'bottom'}
      aria={aria}
      className="min-h-11 min-w-11 justify-center max-[360px]:text-xs max-[360px]:gap-0.5"
      title={
        <>
          <img alt="" src={imageUrl(globeImage)} className="size-[1.125em] max-sm:hidden dark:invert" />
          {current.label}
          <img alt="" src={imageUrl(languageImage)} className="size-[.875em] dark:invert" />
        </>
      }>
      {languages.map(({ code, label }) => (
        <Dropdown.Item
          key={code}
          className="mt-1.5 first:mt-0"
          aria-current={code === current.code || undefined}
          onSelect={() => {
            if (code !== current.code) onChange(code)
          }}>
          {label}
        </Dropdown.Item>
      ))}
    </PopMenu>
  )
  return footer ? <div className={cn(siteMenuTheme, 'text-[var(--ink)]')}>{selector}</div> : selector
}
