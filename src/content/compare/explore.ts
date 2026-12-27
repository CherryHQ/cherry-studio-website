import catalog from './catalog.json' with { type: 'json' }

export type CompareLocale = 'en' | 'zh'
export type CompareSlug = keyof typeof catalog.articles

export const exploreCoverSizes =
  '(min-width: 1920px) 349px, (min-width: 1200px) calc(18.8vw - 13px), (min-width: 1024px) 27vw, (min-width: 640px) 44vw, 90vw'
export const fullWidthCoverSizes =
  '(min-width: 1920px) 528px, (min-width: 1024px) calc(28.33vw - 16px), (min-width: 768px) calc(42.5vw - 12px), (min-width: 640px) calc(45vw - 12px), 90vw'

export const COMPARE_SLUGS = Object.keys(catalog.articles) as CompareSlug[]

export function getArticle(slug: CompareSlug) {
  return {
    ...catalog.articles[slug],
    id: slug,
    path: `/resources/articles/${slug}`,
    key: `compare_${slug.replace(/-/g, '_')}`
  }
}

// Preserve catalog order within each group and never recommend an unavailable translation.
export function getRelatedArticles(published: CompareSlug[], category: string, slug?: CompareSlug) {
  const others = COMPARE_SLUGS.filter((other) => other !== slug && published.includes(other))
  return [
    ...others.filter((other) => catalog.articles[other].category === category),
    ...others.filter((other) => catalog.articles[other].category !== category)
  ]
    .slice(0, 6)
    .map(getArticle)
}

export function formatArticleDate(locale: CompareLocale, date: string): string {
  return new Intl.DateTimeFormat(locale === 'zh' ? 'zh-CN' : 'en-US', { dateStyle: 'long', timeZone: 'UTC' }).format(
    new Date(`${date}T00:00:00Z`)
  )
}

type ExploreCopy = {
  articles: { pages: Record<string, string>; summaries: Record<string, string> }
  compare: { links: Record<string, string> }
  page_description: Record<string, string>
}

// The client and static HTML must agree on language-specific availability, order and standalone pages.
export function getExploreItems(published: string[], copy: ExploreCopy) {
  const articles = COMPARE_SLUGS.filter((id) => published.includes(id)).map((id) => ({
    ...getArticle(id),
    title: copy.compare.links[id]
  }))
  const pages = Object.entries(catalog.pages).map(([id, page]) => ({
    ...page,
    id,
    title: copy.articles.pages[id.replace(/-/g, '_')]
  }))

  return [...articles, ...pages]
    .sort((a, b) => b.lastmod.localeCompare(a.lastmod))
    .map(({ id, title, path, lastmod, category, key }) => {
      // The two localized Claude articles share an illustration and a translation key.
      const cardKey = id === 'claude-desktop-app' ? 'claude-code' : id
      const summary = copy.articles.summaries[cardKey]
      return {
        id,
        title,
        path,
        lastmod,
        category,
        cover: `/images/explore/${summary ? cardKey : 'manus'}.webp`,
        description: summary ?? copy.page_description[key]
      }
    })
}
