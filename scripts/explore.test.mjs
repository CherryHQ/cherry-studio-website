import assert from 'node:assert/strict'
import { existsSync, readFileSync, statSync } from 'node:fs'
import { test } from 'node:test'

import catalog from '../src/content/compare/catalog.json' with { type: 'json' }
import { getExploreItems, getRelatedArticles } from '../src/content/compare/explore.ts'
import { getReadingMinutes, renderArticle } from '../src/content/compare/markdown.ts'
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
    assert.deepEqual(Object.keys(copy.compare.links).sort(), [...published].sort())
    for (const [index, item] of items.entries()) {
      assert.ok(item.title && item.description && copy.articles.categories[item.category]?.title, item.id)
      assert.ok(statSync(`public${item.cover}`).size > 0)
      if (index > 0) assert.ok(items[index - 1].lastmod >= item.lastmod, item.id)
    }
  })
}

test('Related articles favor the same category and exclude the current and unpublished pages', () => {
  const published = ['manus', 'chatbox', 'deepseek-api', 'kimi-api', 'mcp']
  const related = getRelatedArticles(published, 'tutorials', 'deepseek-api')
  assert.deepEqual(related.map(({ id }) => id), ['kimi-api', 'manus', 'chatbox', 'mcp'])
  const standalone = getRelatedArticles(published, 'use-cases')
  assert.equal(standalone[0].path, '/resources/articles/mcp')
})

test('Article rendering splits the intro at the first section and keeps wide tables scrollable', () => {
  const { header, body } = renderArticle('# Title\n\nIntro\n\n## Details\n\n| A | B |\n|---|---|\n| x | y |')
  assert.match(header, /<h1>Title<\/h1>\s*<p>Intro<\/p>/)
  assert.match(body, /^<h2>Details<\/h2>/)
  assert.ok(body.includes('<div class="overflow-x-auto"><table>') && body.includes('</table></div>'))
  assert.deepEqual(renderArticle('# Title'), { header: '', body: '<h1>Title</h1>\n' })
  assert.equal(getReadingMinutes('zh', '文字'.repeat(400)), 2)
  assert.equal(getReadingMinutes('en', 'word '.repeat(440)), 2)
})
