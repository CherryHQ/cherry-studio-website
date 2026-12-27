import assert from 'node:assert/strict'
import { test } from 'node:test'
import { runInNewContext } from 'node:vm'

import {
  getDocsDomainRedirectScript,
  getDocsLocaleSwitchUrl,
  getLanguageDomain,
  getLanguageSiteOrigin,
  withLanguageParam
} from '../shared/language-navigation.ts'

test('Language domains and canonical origins follow the host', () => {
  assert.equal(getLanguageDomain('zh-CN'), 'cherryai.com.cn')
  assert.equal(getLanguageDomain('en'), 'cherryai.com')
  for (const [host, language, expected] of [
    ['cherryai.com', 'en', undefined],
    ['www.cherryai.com', 'en', undefined],
    ['cherryai.com.cn', 'zh-cn', undefined],
    ['www.cherryai.com.cn', 'zh-cn', undefined],
    ['cherryai.com', 'zh-cn', 'https://cherryai.com.cn'],
    ['www.cherryai.com', 'zh-cn', 'https://cherryai.com.cn'],
    ['cherryai.com.cn', 'en', 'https://cherryai.com'],
    ['www.cherryai.com.cn', 'en', 'https://cherryai.com'],
    ['cherry-ai.com', 'zh-cn', 'https://cherryai.com.cn'],
    ['www.cherry-ai.com', 'en', 'https://cherryai.com'],
    ['localhost', 'zh-cn', undefined],
    ['127.0.0.1', 'en', undefined],
    ['test-cherryai-website.cherryai.workers.dev', 'zh-cn', undefined]
  ]) {
    assert.equal(getLanguageSiteOrigin(language, host), expected, `${language}@${host}`)
  }
})

test('Docs locale switches keep available pages and use the canonical language domain', () => {
  const available = (slug) => slug === '' || slug === 'guide' || slug === 'guide/安装'
  const cases = [
    ['cherryai.com.cn', '/docs/zh-cn/guide/', 'en', 'https://cherryai.com/docs/en/guide/'],
    ['cherryai.com', '/en/guide/', 'zh-cn', 'https://cherryai.com.cn/docs/zh-cn/guide/'],
    ['www.cherryai.com', '/docs/en/guide/', 'zh-cn', 'https://cherryai.com.cn/docs/zh-cn/guide/'],
    ['cherry-ai.com', '/docs/en/guide/', 'zh-cn', 'https://cherryai.com.cn/docs/zh-cn/guide/'],
    ['cherryai.com', '/docs/en/missing/', 'zh-cn', 'https://cherryai.com.cn/docs/zh-cn/'],
    ['cherryai.com.cn', '/docs/zh-cn/missing/', 'en', 'https://cherryai.com/docs/en/'],
    ['cherryai.com.cn', '/docs/zh-cn/guide', 'en', 'https://cherryai.com/docs/en/guide/'],
    ['cherryai.com.cn', '/docs/zh-cn/guide/%E5%AE%89%E8%A3%85/', 'en', 'https://cherryai.com/docs/en/guide/%E5%AE%89%E8%A3%85/'],
    ['cherryai.com.cn', '/docs/zh-cn/', 'en', 'https://cherryai.com/docs/en/'],
    ['localhost', '/docs/zh-cn/guide/', 'en', '/docs/en/guide/'],
    ['test-cherryai-website.cherryai.workers.dev', '/docs/en/guide/', 'zh-cn', '/docs/zh-cn/guide/']
  ]
  for (const [hostname, pathname, nextLocale, expected] of cases) {
    assert.equal(getDocsLocaleSwitchUrl({ pathname, nextLocale, hasSlug: available, hostname }), expected)
  }
})

test('Cross-language docs URLs redirect to the canonical language domain', () => {
  const script = getDocsDomainRedirectScript()
  assert.ok(!script.includes('</script'))
  const run = (hostname, pathname, search = '', hash = '') => {
    let replaced = null
    runInNewContext(script, {
      location: {
        hostname,
        pathname,
        search,
        hash,
        replace(url) {
          replaced = url
        }
      }
    })
    return replaced
  }

  assert.equal(
    run('cherryai.com.cn', '/docs/en/guide/', '?q=1', '#top'),
    'https://cherryai.com/docs/en/guide/?q=1#top'
  )
  assert.equal(run('cherryai.com', '/docs/zh-cn/guide/'), 'https://cherryai.com.cn/docs/zh-cn/guide/')
  assert.equal(run('cherry-ai.com', '/docs/en/'), 'https://cherryai.com/docs/en/')
  assert.equal(run('www.cherryai.com', '/docs/zh-cn/guide/'), 'https://cherryai.com.cn/docs/zh-cn/guide/')
  assert.equal(run('cherryai.com', '/docs/zh-cn'), 'https://cherryai.com.cn/docs/zh-cn')
  assert.equal(run('cherryai.com.cn', '/docs/zh-cn/guide/'), null)
  assert.equal(run('www.cherryai.com', '/docs/en/guide/'), null)
  assert.equal(run('localhost', '/docs/en/guide/'), null)
  assert.equal(run('test-cherryai-website.cherryai.workers.dev', '/docs/en/guide/'), null)
  assert.equal(run('cherryai.com', '/docs/'), null)
  assert.equal(run('cherryai.com', '/docs/zh-cnx/guide/'), null)
})

test('Footer links carry preview language only for internal paths', () => {
  assert.equal(withLanguageParam('/', 'zh-CN', 'lang'), '/?lang=zh')
  assert.equal(withLanguageParam('/download?platform=mobile', 'en', 'locale'), '/download?platform=mobile&locale=en')
  assert.equal(withLanguageParam('/legal#top', 'en', 'lang'), '/legal?lang=en#top')
  assert.equal(withLanguageParam('/docs/en/', 'en', undefined), '/docs/en/')
  assert.equal(withLanguageParam('https://example.com', 'zh-CN', 'lang'), 'https://example.com')
  assert.equal(withLanguageParam('//cdn.example.com/x', 'zh-CN', 'lang'), '//cdn.example.com/x')
  assert.equal(withLanguageParam('mailto:a@b.c', 'zh-CN', 'lang'), 'mailto:a@b.c')
  assert.equal(withLanguageParam('#top', 'en', 'lang'), '#top')
})
