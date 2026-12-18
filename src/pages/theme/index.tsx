import { ChevronDown, Loader2, Plus, Search, X } from 'lucide-react'
import React, { useCallback, useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { fetchWebsiteConfigs, safePublicURL } from '@/assets/js/website-api'
import { Button } from '@/components/ui/button'
import { usePageMeta } from '@/hooks/usePageMeta'
import { cn } from '@/lib/utils'
import { useProductSettings } from '@/pages/home-agents/ProductLayout'
import { productTheme } from '@/pages/home-agents/productStyles'
import SubmitModal from './SubmitModal'
import { ThemeCard } from './ThemeCard'
import { type Category, categories, pageSize, searchParams, useThemes } from './useThemes'

interface ErrorBoundaryProps {
  children: React.ReactNode
}

interface ErrorBoundaryState {
  hasError: boolean
}

const ErrorBoundaryContent: React.FC = () => {
  const { t } = useTranslation()
  return (
    <div className="flex flex-col items-center justify-center p-8 text-center">
      <h2 className="text-foreground mb-4 text-xl font-semibold">{t('theme_page.loading_error')}</h2>
      <Button onClick={() => window.location.reload()}>{t('theme_page.refresh_page')}</Button>
    </div>
  )
}

class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    console.error('Error caught by ErrorBoundary:', error)
    return { hasError: true }
  }

  render() {
    if (this.state.hasError) {
      return <ErrorBoundaryContent />
    }
    return this.props.children
  }
}

interface ThemeResultsProps {
  query: string
  category: Category
  count: number
  loadMore: () => void
  reset: () => void
  onFilter: (key: 'author' | 'tag', value: string) => void
}

function ThemeResults({ query, category, count, loadMore, reset, onFilter }: ThemeResultsProps) {
  const { t } = useTranslation()
  const { items, loading, failed, retry, hasMore } = useThemes(query, category, count)
  const button =
    'inline-flex h-[54px] min-w-[166px] cursor-pointer items-center justify-center gap-3 rounded-full border border-[var(--edge)] px-6 font-medium transition-colors hover:bg-[var(--tint)] disabled:cursor-wait'

  return (
    <div aria-busy={loading}>
      <div className="grid grid-cols-1 gap-x-[clamp(20px,1.67vw,32px)] gap-y-10 sm:grid-cols-2 lg:grid-cols-3 xl:gap-y-14">
        {items.map((item) => (
          <ThemeCard key={`${category}:${item.id}`} item={item} category={category} onFilter={onFilter} />
        ))}
        {loading &&
          !items.length &&
          Array.from({ length: 6 }, (_, index) => (
            <div key={index} aria-hidden="true" className="motion-safe:animate-pulse">
              <div className="aspect-video rounded-2xl bg-[var(--tint)]" />
              <div className="mt-5 h-4 w-2/5 rounded-full bg-[var(--tint)]" />
              <div className="mt-3 mb-14 h-6 w-3/5 rounded-full bg-[var(--tint)]" />
            </div>
          ))}
      </div>
      <div aria-live="polite" className="text-center not-empty:mt-12 xl:not-empty:mt-16">
        {failed ? (
          <>
            <p className="mb-5 text-[var(--sub)]">{t('theme_page.notifications.data_fetch_error')}</p>
            <button type="button" onClick={retry} className={button}>
              {t('theme_page.retry')}
            </button>
          </>
        ) : !items.length ? (
          loading ? (
            <span className="sr-only">{t('theme_page.loading')}</span>
          ) : (
            <>
              <p className="mb-5 text-[var(--sub)]">{t('theme_page.no_results')}</p>
              <button type="button" onClick={reset} className={button}>
                {t('theme_page.clear_all_filters')}
              </button>
            </>
          )
        ) : (
          hasMore && (
            <button type="button" onClick={loadMore} disabled={loading} className={button}>
              {loading ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  {t('theme_page.loading_more')}
                </>
              ) : (
                <>
                  {t('theme_page.load_more')}
                  <ChevronDown size={16} />
                </>
              )}
            </button>
          )
        )}
      </div>
    </div>
  )
}

export default function ThemePage() {
  const { t } = useTranslation()
  const { language, dark, zh } = useProductSettings()
  usePageMeta('theme')
  const [category, setCategory] = useState<Category>('all')
  const [count, setCount] = useState(pageSize)
  const [value, setValue] = useState('')
  const [query, setQuery] = useState('')
  const [submitModalOpen, setSubmitModalOpen] = useState(false)
  const closeSubmitModal = useCallback(() => setSubmitModalOpen(false), [])
  const [exampleImageURL, setExampleImageURL] = useState('')
  const input = useRef<HTMLInputElement>(null)
  const toolbar = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!submitModalOpen) return
    let active = true
    fetchWebsiteConfigs()
      .then((values) => {
        if (active) setExampleImageURL(safePublicURL(values['theme.example_image']))
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [submitModalOpen])

  function search(text: string, params = searchParams(text)) {
    setValue(text)
    setQuery(params.toString())
    setCount(pageSize)
  }

  function filter(key: 'author' | 'tag', value: string) {
    const params = new URLSearchParams(query)
    if (params.get(key) === value) params.delete(key)
    else params.set(key, value)
    const tokens = [
      params.has('tag') && `#${params.get('tag')}`,
      params.has('author') && `@${params.get('author')}`,
      params.get('search')
    ]
    search(tokens.filter(Boolean).join(' '), params)
    toolbar.current?.scrollIntoView({ block: 'start' })
  }

  function changeCategory(next: Category) {
    setCategory(next)
    setCount(pageSize)
  }

  return (
    <ErrorBoundary>
      <div
        lang={language}
        data-zh={zh}
        data-dark={dark}
        className={cn(productTheme(dark), 'relative isolate pt-[65px] md:pt-[73px] xl:pt-[81px]')}>
        <main
          id="themes-content"
          tabIndex={-1}
          className="mx-auto min-h-[75svh] w-[90%] max-w-[1344px] pt-[clamp(44px,4.375vw,84px)] pb-[clamp(64px,5vw,96px)] md:w-[85%] group-data-[dark=false]/site:[--sub:#65676e]">
          <h1
            className={cn(
              'text-[clamp(38px,4vw,68px)] leading-[1.18]',
              zh ? 'font-semibold tracking-[-.03em]' : 'font-medium tracking-[-.055em]'
            )}>
            {t('theme_page.title')}
          </h1>
          <p className="mt-4 text-[clamp(15px,1.1vw,18px)] leading-relaxed text-[var(--sub)]">
            {t('theme_page.subtitle')}
          </p>
          <div
            ref={toolbar}
            className="mt-[clamp(32px,3vw,56px)] mb-6 flex scroll-mt-28 flex-col-reverse gap-4 xl:mb-8 xl:flex-row xl:items-center xl:justify-between">
            <nav aria-label={t('theme_page.title')} className="flex gap-1 overflow-x-auto whitespace-nowrap sm:gap-2">
              {categories.map((key) => (
                <button
                  key={key}
                  type="button"
                  aria-pressed={key === category}
                  onClick={() => changeCategory(key)}
                  className={cn(
                    'h-11 shrink-0 cursor-pointer rounded-full px-3 text-sm font-medium transition-colors focus-visible:-outline-offset-2 max-[360px]:px-2 sm:px-5 md:text-base',
                    category === key
                      ? 'bg-[var(--ink)] text-[var(--paper)]'
                      : 'text-[var(--sub)] hover:bg-[var(--tint)] hover:text-[var(--ink)]'
                  )}>
                  {t(`theme_page.filters.${key}`)}
                </button>
              ))}
            </nav>
            <div className="flex min-w-0 gap-2 sm:gap-3">
              <form
                role="search"
                onSubmit={(event) => {
                  event.preventDefault()
                  search(value)
                }}
                className="relative flex h-11 min-w-0 flex-1 items-center gap-2 rounded-full border border-[var(--edge)] px-3 transition-colors focus-within:border-current sm:gap-2.5 sm:px-4 xl:w-[280px]">
                <button
                  type="submit"
                  className="cursor-pointer text-[var(--sub)] hover:text-[var(--ink)]"
                  aria-label={t('theme_page.search_button')}>
                  <Search size={18} />
                </button>
                <input
                  ref={input}
                  value={value}
                  type="search"
                  placeholder={t('theme_page.search_placeholder')}
                  aria-label={t('theme_page.search_placeholder')}
                  title={t('theme_page.search_help_tips.combined_search')}
                  onChange={(event) => {
                    const text = event.target.value
                    if (text) setValue(text)
                    else search('')
                  }}
                  className="h-full min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-sm placeholder:text-[var(--sub)] max-sm:placeholder:text-transparent md:text-sm [&::-webkit-search-cancel-button]:hidden"
                />
                {!value && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute left-10 text-sm text-[var(--sub)] sm:hidden">
                    {t('theme_page.search_short')}
                  </span>
                )}
                {value && (
                  <button
                    type="button"
                    aria-label={t('articles.clear')}
                    className="cursor-pointer text-[var(--sub)] hover:text-[var(--ink)]"
                    onClick={() => {
                      search('')
                      input.current?.focus()
                    }}>
                    <X size={16} />
                  </button>
                )}
              </form>
              <button
                type="button"
                onClick={() => setSubmitModalOpen(true)}
                className="inline-flex h-11 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-[var(--ink)] px-3 text-sm font-medium text-[var(--paper)] transition-opacity hover:opacity-80 sm:min-w-[130px] sm:gap-2 sm:px-5 sm:text-base">
                <Plus size={18} />
                {t('theme_page.submit_theme')}
              </button>
            </div>
          </div>
          <ThemeResults
            key={query}
            query={query}
            category={category}
            count={count}
            loadMore={() => setCount((n) => n + pageSize)}
            reset={() => {
              search('')
              changeCategory('all')
            }}
            onFilter={filter}
          />
        </main>
        <SubmitModal exampleImageURL={exampleImageURL} isOpen={submitModalOpen} onClose={closeSubmitModal} />
      </div>
    </ErrorBoundary>
  )
}
