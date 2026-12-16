'use client'

import { ChevronDown, Globe } from 'lucide-react'
import { type ReactNode, useEffect, useRef, useState } from 'react'

import { cn } from '../src/lib/utils'

const languages = [
  { code: 'zh-cn', name: '简体中文', flag: '🇨🇳', short: 'ZH' },
  { code: 'en', name: 'English', flag: '🇺🇸', short: 'EN' }
] as const

interface Props {
  language: string
  onChange: (code: 'zh-cn' | 'en') => void
  trigger?: ReactNode
  inDrawer?: boolean
}

export function SiteLanguageSelector({ language, onChange, inDrawer, trigger }: Props) {
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const current = language.startsWith('zh') ? languages[0] : languages[1]

  useEffect(() => {
    if (!open) return
    function closeOutside(event: PointerEvent) {
      if (!root.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', closeOutside)
    return () => document.removeEventListener('pointerdown', closeOutside)
  }, [open])

  return (
    <div
      className="relative"
      ref={root}
      onBlur={(event) => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false)
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape' && open) {
          event.preventDefault()
          setOpen(false)
          root.current?.querySelector('button')?.focus()
        }
      }}>
      <button
        className={
          trigger
            ? 'flex items-center cursor-pointer gap-[7px] hover:opacity-70'
            : 'flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-black/10 bg-black/[.03] px-3 text-xs font-semibold tracking-wide text-zinc-900 transition-colors hover:bg-black/5 dark:border-white/10 dark:bg-white/[.04] dark:text-[#f6f6f7] dark:hover:bg-white/10'
        }
        onClick={() => setOpen(!open)}
        type="button"
        aria-label="Select Language"
        aria-expanded={open}>
        {trigger ?? (
          <>
            <Globe className="size-4 text-zinc-600 dark:text-[#a3a4ae]" />
            {current.short}
            <ChevronDown
              className={cn(
                'size-3 text-zinc-600 dark:text-[#a3a4ae] motion-safe:transition-transform',
                open && 'rotate-180'
              )}
            />
          </>
        )}
      </button>
      {open && (
        <div
          className={cn(
            'absolute z-50 min-w-[160px] rounded-xl border border-black/10 bg-white py-1.5 text-zinc-900 shadow-2xl dark:border-white/10 dark:bg-[#18181b] dark:text-[#f6f6f7]',
            trigger ? 'top-full mt-3' : 'bottom-full mb-2',
            inDrawer ? 'left-0' : 'right-0'
          )}>
          {languages.map(({ code, name, flag }) => (
            <button
              key={code}
              type="button"
              className={cn(
                'flex w-full cursor-pointer items-center gap-3 px-4 py-2.5 text-left text-sm transition-colors hover:bg-black/5 dark:hover:bg-white/10',
                code === current.code && 'bg-[#ff5664]/10 text-[#b22243] dark:text-[#ff8088]'
              )}
              onClick={() => {
                setOpen(false)
                onChange(code)
              }}>
              <span className="text-lg">{flag}</span>
              <span className="flex-1">{name}</span>
              {code === current.code && <span>✓</span>}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
