import assert from 'node:assert/strict'
import { existsSync, readFileSync, statSync } from 'node:fs'
import { test } from 'node:test'

import catalog from '../src/content/compare/catalog.json' with { type: 'json' }
import { getExploreItems } from '../src/content/compare/explore.ts'
import { readLanding } from './landing-markdown.mjs'

for (const locale of ['zh', 'en']) {
  test(`Explore lists published articles and standalone pages in ${locale}`, () => {
    const copy = JSON.parse(readFileSync(`src/i18n/lang/${locale}.json`, 'utf8'))
    const published = Object.keys(catalog.articles).filter(
      (slug) => existsSync(`src/content/compare/${locale}/${slug}.md`) || readLanding(slug)?.[locale]
    )
    const items = getExploreItems(published, copy)
    const paths = [
      ...published.map((slug) => `/resources/articles/${slug}`),
      ...Object.values(catalog.pages).map((page) => page.path)
    ]
    assert.deepEqual(items.map((item) => item.path).sort(), paths.sort())
    for (const [index, item] of items.entries()) {
      assert.ok(item.title && item.description && copy.articles.categories[item.category]?.title, item.id)
      assert.ok(statSync(`public${item.cover}`).size > 0)
      if (index > 0) assert.ok(items[index - 1].lastmod >= item.lastmod, item.id)
    }
  })
}
