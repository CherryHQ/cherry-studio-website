import { ArrowRight, CirclePlay, Search, X } from 'lucide-react'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useLocation, useNavigate, useNavigationType } from 'react-router-dom'

import { publishedArticles } from '@/content/compare'
import style from '@/content/compare/article-style.json'
import catalog from '@/content/compare/catalog.json'
import {
  type CompareLocale,
  exploreCoverSizes,
  formatArticleDate,
  fullWidthCoverSizes,
  getExploreItems
} from '@/content/compare/explore'
import { usePageMeta } from '@/hooks/usePageMeta'
import { responsiveImage } from '@/lib/images'
import { cn } from '@/lib/utils'
import { PaperNavigation } from '@/pages/home-agents/PaperNavigation'
import { useProductSettings } from '@/pages/home-agents/ProductLayout'
import { cardTitle, productTheme, small } from '@/pages/home-agents/productStyles'
import series from '@/pages/resources/videos/catalog.json'
import { VideoCover, videoTitle } from '@/pages/resources/videos/VideoCover'

// An Explore history entry may include the search anchor even after scrolling through results.
const listPositions = new Map<string, number>()

export default function ArticlesPage() {
  const { language, dark, zh } = useProductSettings()
  const { i18n } = useTranslation()
  const t = i18n.getFixedT(language)
  usePageMeta('articles')
  const locale: CompareLocale = zh ? 'zh' : 'en'
  const { hash, search, key } = useLocation()
  const navigate = useNavigate()
  const input = useRef<HTMLInputElement>(null)
  const videoSection = useRef<HTMLElement>(null)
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

  const items = getExploreItems(publishedArticles(locale), i18n.getResourceBundle(language, 'translation'))
  const categories = catalog.categories.filter((category) => items.some((item) => item.category === category))
  const active = categories.find((category) => hash === `#${category}`)
  const categoryTitle = (category: string) =>
    category === 'tutorials' ? t('articles.guides') : t(`articles.categories.${category}.title`)
  const terms = query.toLowerCase().trim().split(/\s+/)
  const results = items.filter(({ category, title, description }) => {
    if (active && category !== active) return false
    const text = [title, description, categoryTitle(category)].join(' ').toLowerCase()
    return terms.every((term) => text.includes(term))
  })

  const playlists = series
    .map(({ key, videos }) => {
      const label = t(`videos.${key}`)
      const episodes = videos
        .map((video, index) => ({
          ...video,
          name: videoTitle(t, video),
          episode: t('videos.episode', { count: index + 1 })
        }))
        .filter(({ name, title, episode }) => {
          const text = [label, name, title, episode, t('nav.videos')].join(' ').toLowerCase()
          return terms.every((term) => text.includes(term))
        })
      return { key, label, episodes }
    })
    .filter(({ episodes }) => episodes.length)
  const count = results.length + playlists.reduce((sum, list) => sum + list.episodes.length, 0)
  const showArticles = results.length > 0 || Boolean(active)
  const split = showArticles && playlists.length > 0
  const videoParams = new URLSearchParams(search)
  videoParams.delete('q')

  return (
    <div lang={language} data-zh={zh} data-dark={dark} className={cn(productTheme(dark), 'relative isolate')}>
      <PaperNavigation mainId="explore-content" onSearch={focusSearch} />
      <main id="explore-content" tabIndex={-1} className={style.index}>
        <div className={style.indexToolbar}>
          <h1 className={style.indexTitle}>{t('articles.title')}</h1>
          {split && (
            <button
              type="button"
              onClick={() => {
                videoSection.current?.focus({ preventScroll: true })
                videoSection.current?.scrollIntoView({ block: 'start', behavior: 'instant' })
              }}
              className="flex min-h-11 cursor-pointer items-center gap-2 text-sm font-medium lg:hidden">
              <CirclePlay size={18} aria-hidden="true" />
              {t('articles.jump')}
            </button>
          )}
          <div className={style.indexSearch}>
            <Search size={18} aria-hidden="true" className="shrink-0 text-[var(--sub)]" />
            <input
              ref={input}
              id="explore-search"
              type="search"
              value={query}
              placeholder={t('articles.find')}
              aria-label={t('articles.find')}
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
        <p role="status" className={count || active ? 'sr-only' : 'py-20 text-center text-[var(--sub)]'}>
          {count ? t('articles.matches', { count }) : t('articles.noMatches')}
        </p>
        <div className={cn('grid items-start gap-y-10', split && style.indexSplit)}>
          {showArticles && (
            <div className="min-w-0">
              <nav aria-label={t('articles.back')} className={cn(style.indexFilters, 'mb-6')}>
                {[undefined, ...categories].map((category) => (
                  <Link
                    key={category ?? 'all'}
                    to={{ search, hash: category ? `#${category}` : '' }}
                    aria-current={active === category ? 'page' : undefined}
                    className={cn(style.indexFilter, active === category ? style.indexActive : style.indexInactive)}>
                    {category ? categoryTitle(category) : t('articles.back')}
                  </Link>
                ))}
              </nav>
              {!results.length && <p className={small}>{t('articles.empty')}</p>}
              <ul className={cn(style.indexList, split && style.indexSplitList)}>
                {results.map(({ id, cover, path, category, title, description, lastmod }, i) => (
                  <li key={id}>
                    <Link to={path} className={style.indexCard}>
                      <div className={style.indexCover}>
                        <img
                          className={style.indexImage}
                          width="960"
                          height="540"
                          loading={i < 3 ? 'eager' : 'lazy'}
                          sizes={split ? exploreCoverSizes : fullWidthCoverSizes}
                          {...responsiveImage(cover)}
                          alt=""
                        />
                      </div>
                      <div className={style.indexMeta}>
                        <span>{categoryTitle(category)}</span>
                        <time className={style.indexDate} dateTime={lastmod}>
                          {formatArticleDate(locale, lastmod)}
                        </time>
                      </div>
                      <h2 className={cn(cardTitle, style.indexCardTitle, split && style.indexSplitTitle)}>{title}</h2>
                      <p className={cn(small, 'line-clamp-2')}>{description}</p>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {playlists.length > 0 && (
            <section
              ref={videoSection}
              tabIndex={-1}
              aria-labelledby="explore-video-title"
              className={cn('min-w-0 scroll-mt-24', split && style.indexSidebar)}>
              <div className="mb-6 flex min-h-11 items-center justify-between gap-3">
                <h2
                  id="explore-video-title"
                  className="inline-flex items-center gap-2 text-xl font-semibold xl:text-2xl">
                  <CirclePlay className="size-[1.05em] text-[var(--accent-ink)]" aria-hidden="true" />
                  {t('nav.videos')}
                </h2>
                <Link
                  className={cn(small, 'inline-flex min-h-11 items-center gap-1.5 hover:text-[var(--ink)]')}
                  to={{
                    pathname: '/resources/videos/',
                    search: videoParams.toString()
                  }}>
                  {t('articles.allVideos')}
                  <ArrowRight size={16} aria-hidden="true" />
                </Link>
              </div>
              <div className={cn('grid gap-x-10 gap-y-9 md:grid-cols-2', split && 'lg:grid-cols-1')}>
                {playlists.map(({ key, label, episodes }) => (
                  <div key={key}>
                    <h3 className="mb-4 flex items-center gap-2 text-[17px] font-medium">
                      {label}
                      <span className="text-sm font-normal text-[var(--sub)]">
                        {t('videos.count', { count: episodes.length })}
                      </span>
                    </h3>
                    <ol className="grid gap-4 xl:gap-5">
                      {episodes.map(({ bvid, duration, episode, name }, index) => (
                        <li key={bvid}>
                          <a
                            className={style.indexVideoLink}
                            href={`https://www.bilibili.com/video/${bvid}/`}
                            target="_blank"
                            rel="noopener noreferrer">
                            <div className={style.indexThumb}>
                              <VideoCover bvid={bvid} duration={duration} eager={index < 3} compact />
                            </div>
                            <div>
                              <p className="mb-1 text-[13px] text-[var(--sub)]">{episode}</p>
                              <h4 className={style.indexVideoTitle}>{name}</h4>
                              <span className="sr-only">{t('videos.play')}</span>
                            </div>
                          </a>
                        </li>
                      ))}
                    </ol>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </main>
    </div>
  )
}
