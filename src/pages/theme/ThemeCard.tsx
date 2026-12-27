import { Check, Copy, Moon, Sun, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { safePublicURL } from '@/assets/js/website-api'
import { cn } from '@/lib/utils'
import { type Category, type Theme, tagsOf } from './useThemes'

const gradients = [
  'from-[#eee7ff] to-[#a898f3]',
  'from-[#fff1db] to-[#e8b18a]',
  'from-[#d9efec] to-[#98b5b8]',
  'from-[#d5f6f3] to-[#7fd1bc]',
  'from-[#fff1d2] to-[#ffa96f]',
  'from-[#f1e6ff] to-[#beadf6]',
  'from-[#e1f9d2] to-[#89ceb4]',
  'from-[#fff4d7] to-[#ead3a3]',
  'from-[#f8dfeb] to-[#d099c4]',
  'from-[#d5f6ff] to-[#7caef4]',
  'from-[#ffe0d9] to-[#d98487]',
  'from-[#f9e3ff] to-[#a4cafd]'
]

// Keep the cover associated with its theme across searches and sorting.
const coverStyles: Record<string, { palette: number; dark?: boolean; crop?: string }> = {
  dluTBr5RZwrrWp0oSv5GB9Yq: { palette: 0, dark: true, crop: 'scale-[1.205]' },
  tkhnL0dKkbqq01P851lt_wbU: { palette: 1 },
  YpjtNTF1_ya2Dad5eD6g1Yz5: { palette: 2, dark: true },
  QF_NxF8eKT7u_1s68QJlSp06: { palette: 3 },
  boygo131dCcJrWjnMQ6sgezb: { palette: 4, dark: true },
  'legacy-123': { palette: 5 },
  'legacy-122': { palette: 6, crop: 'scale-[1.09]' },
  'legacy-121': { palette: 7 },
  'legacy-120': { palette: 8, dark: true },
  'legacy-119': { palette: 9 },
  'legacy-118': { palette: 10, dark: true },
  'legacy-117': { palette: 11 }
}

async function copyText(text: string) {
  if (navigator.clipboard) return navigator.clipboard.writeText(text)
  const field = document.createElement('textarea')
  field.className = 'fixed top-0 opacity-0'
  field.value = text
  document.body.appendChild(field)
  try {
    field.select()
    if (!document.execCommand('copy')) throw new Error('Copy failed')
  } finally {
    field.remove()
  }
}

function CopyButton({ text, cdn = false }: { text: string; cdn?: boolean }) {
  const { t } = useTranslation()
  const [status, setStatus] = useState<'copied' | 'copy_error' | null>(null)
  useEffect(() => {
    if (!status) return
    const timeout = window.setTimeout(() => setStatus(null), 2000)
    return () => window.clearTimeout(timeout)
  }, [status])

  return (
    <button
      type="button"
      disabled={!text}
      aria-live="polite"
      onClick={() =>
        copyText(text).then(
          () => setStatus('copied'),
          () => setStatus('copy_error')
        )
      }
      className={cn(
        'flex min-h-9 cursor-pointer items-center gap-1.5 font-medium hover:opacity-70 disabled:opacity-50',
        cdn && 'text-[var(--sub)]'
      )}>
      {status === 'copied' ? <Check size={16} /> : !cdn && <Copy size={16} className="text-[var(--sub)]" />}
      {t(`theme_page.${status ?? (cdn ? 'copy_cdn' : 'copy_code')}`)}
    </button>
  )
}

interface Props {
  item: Theme
  category: Category
  onFilter: (key: 'author' | 'tag', value: string) => void
}

export function ThemeCard({ item, category, onFilter }: Props) {
  const { t, i18n } = useTranslation()
  const dialog = useRef<HTMLDialogElement>(null)
  const style = coverStyles[item.id]
  const palette = style?.palette ?? Array.from(item.id).reduce((sum, c) => sum + c.charCodeAt(0), 0) % gradients.length
  const [mode, setMode] = useState<'light' | 'dark'>(() =>
    !item.light_mode || (item.dark_mode && (category === 'dark' || (category !== 'light' && style?.dark)))
      ? 'dark'
      : 'light'
  )
  const [broken, setBroken] = useState('')
  const url = safePublicURL(mode === 'dark' ? item.dark_pic : item.light_pic)
  const preview = url && broken !== url
  const cdn = safePublicURL(item.cdn_link)
  const tags = tagsOf(item)
  const shortTags = tags
    .filter(
      (tag) =>
        !/^(亮色|暗色|light|dark|自定义背景图片|自定义主题色|跑马灯输入框)$/i.test(tag) && !item.name.includes(tag)
    )
    .slice(0, 2)
  const title = item.name.split(/\s*\| Cherry Studio|\s+作者：|-迁移自|（v\d/i)[0].trim() || item.name

  return (
    <article className="min-w-0">
      <button
        type="button"
        aria-label={`${t('theme_page.preview_button')} ${item.name}`}
        disabled={!preview}
        onClick={() => dialog.current?.showModal()}
        className={cn(
          'group grid aspect-video w-full cursor-zoom-in place-items-center overflow-hidden rounded-2xl bg-linear-to-br text-sm text-black/65 disabled:cursor-default',
          gradients[palette]
        )}>
        {preview ? (
          <span className="block aspect-[358/196] w-[84%] overflow-hidden rounded-[9px] shadow-[0_9px_19px_-2px_#0a0f2429,0_2px_4px_#0001] motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-[1.035]">
            <img
              key={url}
              src={url}
              alt={item.name}
              loading="lazy"
              onError={() => setBroken(url)}
              className={cn('size-full object-cover', style?.crop)}
            />
          </span>
        ) : (
          t('theme_page.no_preview')
        )}
      </button>
      <div className="mt-5 flex items-center gap-2.5 text-[13px] leading-[22px] text-[var(--sub)] xl:text-sm">
        <button
          type="button"
          className="truncate cursor-pointer hover:text-[var(--ink)] hover:underline"
          onClick={() => onFilter('author', item.author)}>
          {item.author}
        </button>
        <span aria-hidden="true" className="size-[3px] shrink-0 rounded-full bg-current opacity-55" />
        <time className="shrink-0" dateTime={item.date_created}>
          {new Date(item.date_created).toLocaleDateString(i18n.language, {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
          })}
        </time>
        {item.version && (
          <>
            <span aria-hidden="true" className="size-[3px] shrink-0 rounded-full bg-current opacity-55" />
            <span className="truncate">v{item.version.replace(/^v/i, '')}</span>
          </>
        )}
      </div>
      <h2 title={item.name} className="mt-2 truncate text-[clamp(19px,1.3vw,22px)] leading-[1.41] font-medium">
        {title}
      </h2>
      <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] xl:mt-5 xl:text-sm">
        <div className="flex shrink-0 rounded-full bg-[var(--tint)] p-[3px]">
          {(['light', 'dark'] as const).map((value) => {
            if (!item[`${value}_mode`]) return null
            const Icon = value === 'light' ? Sun : Moon
            return (
              <button
                type="button"
                key={value}
                aria-pressed={value === mode}
                aria-label={t(`theme_page.${value}_mode_preview`)}
                onClick={() => setMode(value)}
                className={cn(
                  'grid h-[30px] w-8 cursor-pointer place-items-center rounded-full text-[var(--sub)] transition-colors hover:text-[var(--ink)]',
                  mode === value && 'bg-[var(--paper)] text-[var(--ink)] shadow-sm'
                )}>
                <Icon size={16} strokeWidth={1.6} />
              </button>
            )
          })}
        </div>
        <div className="flex min-w-0 flex-1 items-center gap-1.5 text-[var(--sub)]">
          {shortTags.map((tag, i) => (
            <button
              type="button"
              key={tag}
              title={tag}
              className="truncate cursor-pointer hover:underline"
              onClick={() => onFilter('tag', tag)}>
              {i > 0 && '· '}
              {tag}
            </button>
          ))}
        </div>
        {cdn && <CopyButton text={cdn} cdn />}
        <CopyButton text={item.code} />
      </div>
      <dialog
        ref={dialog}
        aria-label={item.name}
        className="fixed m-auto max-w-[94vw] rounded-2xl bg-[var(--paper)] p-3 text-[var(--ink)] backdrop:bg-black/70 open:animate-in open:fade-in"
        onClick={(event) => {
          if (event.target === event.currentTarget) dialog.current?.close()
        }}>
        <div className="flex items-center justify-between gap-4 pb-3 pl-1">
          <h3 className="font-medium wrap-anywhere">{item.name}</h3>
          <button
            type="button"
            aria-label={t('theme_page.submit_modal.close')}
            className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-full bg-[var(--tint)]"
            onClick={() => dialog.current?.close()}>
            <X size={18} />
          </button>
        </div>
        {preview && (
          <img
            loading="lazy"
            src={url}
            alt={item.name}
            className="mx-auto max-h-[72dvh] max-w-full rounded-lg object-contain"
          />
        )}
        {tags.length > 0 && (
          <div className="flex flex-wrap gap-3 px-1 pt-3 text-sm text-[var(--sub)]">
            {tags.map((tag) => (
              <button
                type="button"
                key={tag}
                className="cursor-pointer hover:underline"
                onClick={() => {
                  dialog.current?.close()
                  onFilter('tag', tag)
                }}>
                #{tag}
              </button>
            ))}
          </div>
        )}
      </dialog>
    </article>
  )
}
