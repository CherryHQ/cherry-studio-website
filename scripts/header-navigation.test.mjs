import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { runInNewContext } from 'node:vm'

import { getHeaderLinks } from '../shared/header-navigation.ts'
import en from '../src/i18n/lang/en.json' with { type: 'json' }
import zh from '../src/i18n/lang/zh.json' with { type: 'json' }
import { previewLanguageParamForHost } from '../src/i18n/previewLanguage.ts'

test('Docs forward the selected language only on local and branch previews', () => {
  for (const [host, query] of [
    ['localhost', '?lang=zh'],
    ['127.0.0.1', '?lang=zh'],
    ['test-cherryai-website.cherryai.workers.dev', '?locale=zh'],
    ['cherryai.com', ''],
    ['cherryai.com.cn', '']
  ]) {
    const { home, search, links } = getHeaderLinks({
      language: 'zh-cn',
      copy: zh,
      dark: false,
      pathname: '/docs',
      languageParam: previewLanguageParamForHost(host) ?? undefined
    })
    assert.equal(home, '/' + query, host)
    assert.equal(search, '/resources/articles' + query + '#explore-search', host)
    assert.equal(links[4].href, '/docs/zh-cn/')
  }
})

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
      ['/resources/videos/', '/theme', '/careers']
    )
    assert.deepEqual(
      more.map((item) => item.label),
      [copy.nav.videos, copy.nav.theme, copy.nav.careers]
    )
    for (const item of [...links, ...more]) assert.ok(item.label)
  })
}

test('Navigation keeps explicit language and theme with search anchors and mobile download parameters', () => {
  const { links, search, local } = getHeaderLinks({ language: 'en-US', copy: en, dark: true, languageParam: 'lang' })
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
    ['/resources/videos/', en.articles.more],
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
      languageParam: 'lang'
    })
    const selected = links.filter((link) => link.active).map((link) => link.label)
    if (searchActive) selected.push(en.nav.articles)
    if (more.some((link) => link.active)) selected.push(en.articles.more)
    assert.deepEqual(selected, expected ? [expected] : [], pathname)
  }
})

test('Full navigation from the docs sets the website theme before the first stylesheet', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8')
  const initial = html.match(/<html[^>]+class="([^"]+)"/)[1].split(/\s+/)
  const script = html.match(/<script id="initial-theme">([\s\S]*?)<\/script>/)
  assert.ok(script && script.index < html.indexOf('rel="stylesheet"'))

  for (const dark of [false, true]) {
    const { links, search, local } = getHeaderLinks({ language: 'en', copy: en, dark, pathname: '/docs/en/' })
    for (const href of [links[0].href, links[1].href, links[2].href, search, local('/download?platform=mobile')]) {
      const classes = new Set(initial)
      const classList = {
        replace(from, to) {
          if (classes.delete(from)) classes.add(to)
        }
      }
      runInNewContext(script[1], {
        document: { documentElement: { classList } },
        location: new URL(href, 'https://cherryai.com'),
        matchMedia: () => ({ matches: false }),
        URLSearchParams
      })
      assert.equal(classes.has('dark'), dark, href)
      assert.equal(classes.has('light'), !dark, href)
    }
  }
})

test('First paint honors explicit theme, then the shared docs preference, even if storage is blocked', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8')
  const script = html.match(/<script id="initial-theme">([\s\S]*?)<\/script>/)[1]
  for (const [query, saved, systemDark, expected] of [
    ['', 'dark', false, 'dark'],
    ['?theme=light', 'dark', false, 'light'],
    ['?theme=dark', 'light', false, 'dark'],
    ['?theme=unknown', 'dark', false, 'dark'],
    ['', null, false, 'light'],
    ['', null, true, 'dark'],
    ['', 'system', false, 'light'],
    ['', 'system', true, 'dark'],
    ['', 'blocked', false, 'light'],
    ['', 'blocked', true, 'dark'],
    ['?theme=dark', 'blocked', false, 'dark'],
    ['?theme=light', 'blocked', true, 'light']
  ]) {
    let theme = 'light'
    runInNewContext(script, {
      location: { search: query },
      URLSearchParams,
      matchMedia: () => ({ matches: systemDark }),
      document: { documentElement: { classList: { replace: (_, next) => { theme = next } } } },
      localStorage: {
        getItem(key) {
          if (saved === 'blocked') throw new Error('Storage blocked')
          return key === 'cherry-docs-theme' ? saved : null
        }
      }
    })
    assert.equal(theme, expected, query + ' / ' + saved + ' / ' + systemDark)
  }
})
