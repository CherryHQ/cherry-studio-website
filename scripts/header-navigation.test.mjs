import assert from 'node:assert/strict'
import { test } from 'node:test'

import { getHeaderLinks } from '../shared/header-navigation.ts'
import en from '../src/i18n/lang/en.json' with { type: 'json' }
import zh from '../src/i18n/lang/zh.json' with { type: 'json' }

for (const [language, copy] of [
  ['zh-cn', zh],
  ['en', en]
]) {
  test(`Shared navigation uses the same destinations for the website and docs in ${language}`, () => {
    const { links, more, search } = getHeaderLinks({ language, copy, dark: false })
    assert.deepEqual(
      links.map((item) => item.href),
      [
        '/',
        '/mobile',
        '/subscription',
        language === 'zh-cn' ? 'https://enterprise.cherryai.com.cn' : 'https://enterprise.cherryai.com',
        `/docs/${language}/`
      ]
    )
    assert.equal(links[3].external, true)
    assert.equal(search, '/resources/articles#explore-search')
    assert.deepEqual(
      more.map((item) => item.href),
      ['/theme', '/careers']
    )
    assert.deepEqual(
      more.map((item) => item.label),
      [copy.nav.theme, copy.nav.careers]
    )
    for (const item of [...links, ...more]) assert.ok(item.label)
  })
}

test('Navigation keeps explicit language and theme with search anchors and mobile download parameters', () => {
  const { links, search, local } = getHeaderLinks({ language: 'en-US', copy: en, dark: true, explicitLanguage: true })
  assert.equal(links[1].href, '/mobile?lang=en&theme=dark')
  assert.equal(search, '/resources/articles?lang=en&theme=dark#explore-search')
  assert.equal(local('/download?platform=mobile'), '/download?platform=mobile&lang=en&theme=dark')
})

test('Only one top-level item is current across sections and their subpages', () => {
  for (const [pathname, expected] of [
    ['/', en.articles.desktop],
    ['/mobile/', en.articles.mobile],
    ['/subscription', en.nav.pricing],
    ['/subscription/usage', en.nav.pricing],
    ['/docs/zh-cn/guide/', en.nav.docs],
    ['/resources/articles/', en.nav.articles],
    ['/resources/articles/deepseek-api', en.nav.articles],
    ['/resources/use-cases/ai-ppt', en.nav.articles],
    ['/theme', en.articles.more],
    ['/careers', en.articles.more],
    ['/subscription/faq', en.nav.pricing],
    ['/404', null]
  ]) {
    const { links, more, searchActive } = getHeaderLinks({
      pathname,
      language: 'en-US',
      copy: en,
      dark: true,
      explicitLanguage: true
    })
    const selected = links.filter((link) => link.active).map((link) => link.label)
    if (searchActive) selected.push(en.nav.articles)
    if (more.some((link) => link.active)) selected.push(en.articles.more)
    assert.deepEqual(selected, expected ? [expected] : [], pathname)
  }
})
