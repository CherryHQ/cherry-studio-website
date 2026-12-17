import catalog from './catalog.json' with { type: 'json' }

type ExploreCopy = {
  articles: { pages: Record<string, string>; summaries: Record<string, string> }
  compare: { links: Record<string, string> }
  page_description: Record<string, string>
}

// The client and static HTML must agree on language-specific availability, order and standalone pages.
export function getExploreItems(published: string[], copy: ExploreCopy) {
  const articles = Object.entries(catalog.articles)
    .filter(([id]) => published.includes(id))
    .map(([id, meta]) => ({
      ...meta,
      id,
      path: `/resources/articles/${id}`,
      title: copy.compare.links[id],
      key: `compare_${id.replace(/-/g, '_')}`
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
