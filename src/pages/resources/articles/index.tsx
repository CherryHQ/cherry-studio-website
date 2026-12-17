import { Search, X } from 'lucide-react'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useLocation, useNavigate, useNavigationType } from 'react-router-dom'

import { ARTICLE_CATEGORIES, COMPARE_SLUGS, type CompareLocale, formatArticleDate, hasCompare } from '@/content/compare'
import style from '@/content/compare/article-style.json'
import { getExploreItems } from '@/content/compare/explore'
import { usePageMeta } from '@/hooks/usePageMeta'
import { cn } from '@/lib/utils'
import { PaperNavigation } from '@/pages/home-agents/PaperNavigation'
import ParticleFlow from '@/pages/home-agents/ParticleFlow'
import { ProductFooter, useProductSettings } from '@/pages/home-agents/ProductLayout'
import {
  body,
  cardTitle,
  productContent,
  productHeadline,
  productTheme,
  small
} from '@/pages/home-agents/productStyles'

// An Explore history entry may include the search anchor even after scrolling through results.
const listPositions = new Map<string, number>()

export default function ArticlesPage() {
  const { language, c, dark, zh, toggle } = useProductSettings()
  const { i18n } = useTranslation()
  const t = i18n.getFixedT(language)
  usePageMeta('articles')
  const locale: CompareLocale = zh ? 'zh' : 'en'
  const { hash, search, key } = useLocation()
  const navigate = useNavigate()
  const input = useRef<HTMLInputElement>(null)
  const navigation = useNavigationType()
  const urlQuery = new URLSearchParams(search).get('q') ?? ''
  const [query, setQuery] = useState(urlQuery)

  function focusSearch() {
    input.current?.focus({ preventScroll: true })
    input.current?.scrollIntoView({ block: 'center', behavior: 'instant' })
  }

  useLayoutEffect(() => {
    const saved = navigation === 'POP' ? listPositions.get(key) : undefined
    if (saved !== undefined) {
      window.scrollTo({ top: saved, behavior: 'instant' })
    } else if (hash === '#explore-search' && navigation !== 'REPLACE') {
      focusSearch()
    }

    return () => {
      listPositions.set(key, window.scrollY)
      if (listPositions.size > 50) listPositions.delete(listPositions.keys().next().value!)
    }
  }, [hash, key, navigation])

  // Keep typing synchronous while React Router transitions, including IME composition.
  useEffect(() => {
    if (navigation !== 'REPLACE') setQuery(urlQuery)
  }, [navigation, urlQuery])

  function updateSearch(value: string) {
    setQuery(value)
    const params = new URLSearchParams(search)
    if (value) params.set('q', value)
    else params.delete('q')
    navigate({ search: params.toString(), hash }, { replace: true })
  }

  const published = COMPARE_SLUGS.filter((slug) => hasCompare(locale, slug))
  const items = getExploreItems(published, i18n.getResourceBundle(language, 'translation'))
  const categories = ARTICLE_CATEGORIES.filter((category) => items.some((item) => item.category === category))
  const active = categories.find((category) => hash === `#${category}`)
  const terms = query.toLowerCase().trim().split(/\s+/)
  const results = items.filter(({ category, title, description }) => {
    if (active && category !== active) return false
    const text = [title, description, t(`articles.categories.${category}.title`)].join(' ').toLowerCase()
    return terms.every((term) => text.includes(term))
  })

  return (
    <div lang={language} data-zh={zh} data-dark={dark} className={cn(productTheme(dark), 'relative isolate')}>
      <PaperNavigation
        mainId="explore-content"
        language={language}
        c={c}
        dark={dark}
        toggle={toggle}
        onSearch={focusSearch}
      />
      <ParticleFlow
        dark={dark}
        className="top-[65px] h-[clamp(190px,18vw,340px)] max-md:opacity-60 md:top-[73px] xl:top-[81px]"
      />
      <main id="explore-content" tabIndex={-1} className={cn(productContent, style.index)}>
        <h1 className={cn(productHeadline(zh), style.indexTitle)}>{t('articles.title')}</h1>
        <p className={cn(body, style.indexDescription)}>{t('articles.description')}</p>
        <div className={style.indexToolbar}>
          <nav aria-label={t('articles.title')} className={style.indexFilters}>
            {[undefined, ...categories].map((category) => (
              <Link
                key={category ?? 'all'}
                to={{ search, hash: category ? `#${category}` : '' }}
                aria-current={active === category ? 'page' : undefined}
                className={cn(style.indexFilter, active === category ? style.indexActive : style.indexInactive)}>
                {category ? t(`articles.categories.${category}.title`) : t('articles.all')}
              </Link>
            ))}
          </nav>
          <div className="flex h-11 shrink-0 items-center gap-2.5 rounded-full border border-[var(--edge)] bg-[var(--paper)] px-4 transition-colors focus-within:border-current md:w-[240px] lg:w-[280px]">
            <Search size={18} aria-hidden="true" className="shrink-0 text-[var(--sub)]" />
            <input
              ref={input}
              id="explore-search"
              type="search"
              value={query}
              placeholder={t('articles.placeholder')}
              aria-label={t('articles.placeholder')}
              onChange={(event) => updateSearch(event.target.value)}
              className="h-full min-w-0 flex-1 scroll-mt-28 bg-transparent text-base outline-none placeholder:text-[var(--sub)] md:text-[clamp(14px,.89vw,17px)] [&::-webkit-search-cancel-button]:hidden"
            />
            {query && (
              <button
                type="button"
                aria-label={t('articles.clear')}
                onClick={() => {
                  updateSearch('')
                  input.current?.focus()
                }}
                className="-mr-2 cursor-pointer rounded-full p-2 hover:bg-[var(--tint)]">
                <X size={16} />
              </button>
            )}
          </div>
        </div>
        <p role="status" className={cn(results.length ? 'sr-only' : 'py-20 text-center text-[var(--sub)]')}>
          {results.length ? t('articles.results', { count: results.length }) : t('articles.empty')}
        </p>
        <ul className={style.indexList}>
          {results.map(({ id, cover, path, category, title, description, lastmod }, i) => (
            <li key={id}>
              <Link to={path} className={style.indexCard}>
                <div className={style.indexCover}>
                  <img
                    className={style.indexImage}
                    src={cover}
                    width="960"
                    height="540"
                    loading={i < 3 ? 'eager' : 'lazy'}
                    alt=""
                  />
                </div>
                <div className={style.indexMeta}>
                  <span>{t(`articles.categories.${category}.title`)}</span>
                  <time className={style.indexDate} dateTime={lastmod}>
                    {formatArticleDate(locale, lastmod)}
                  </time>
                </div>
                <h2 className={cn(cardTitle, style.indexCardTitle)}>{title}</h2>
                <p className={small}>{description}</p>
              </Link>
            </li>
          ))}
        </ul>
      </main>
      <ProductFooter language={language} c={c} />
    </div>
  )
}
