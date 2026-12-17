import assert from 'node:assert/strict'
import { test } from 'node:test'

import { readPreviewLanguage, restorePreviewLanguage, savePreviewLanguage } from '../src/i18n/previewLanguage.ts'

function previewTab(t) {
  const storage = new Map()
  const tab = {
    location: new URL('https://localhost/'),
    sessionStorage: {
      getItem: (key) => storage.get(key),
      setItem: (key, value) => storage.set(key, value)
    },
    performance: { getEntriesByType: () => [{ type: 'navigate' }] },
    history: {
      state: { idx: 3 },
      replaceState(state, _, url) {
        assert.equal(state, this.state)
        tab.location = url
      }
    }
  }
  globalThis.window = tab
  t.after(() => {
    delete globalThis.window
  })
  return tab
}

for (const param of ['lang', 'locale']) {
  test(`Preview keeps ${param} across bare links, reloads and explicit switches`, (t) => {
    const tab = previewTab(t)
    assert.equal(readPreviewLanguage(param), null)
    tab.location.search = `?${param}=en`
    assert.equal(readPreviewLanguage(param), 'en-US')
    tab.location = new URL('/mobile', tab.location)
    assert.equal(readPreviewLanguage(param), 'en-US')
    tab.location.search = `?${param}=invalid`
    assert.equal(readPreviewLanguage(param), 'en-US')
    tab.location.search = `?${param}=zh`
    assert.equal(readPreviewLanguage(param), 'zh-CN')
    tab.location.search = ''
    assert.equal(readPreviewLanguage(param), 'zh-CN')
  })

  test(`History preserves the newest ${param} without dropping search, theme or hash`, (t) => {
    const tab = previewTab(t)
    tab.location = new URL(`/resources/articles?q=API&${param}=zh&theme=dark#explore-search`, tab.location)
    savePreviewLanguage('en-US')
    tab.performance.getEntriesByType = () => [{ type: 'back_forward' }]
    assert.equal(readPreviewLanguage(param), 'en-US')
    assert.equal(tab.location.search, `?q=API&${param}=en&theme=dark`)
    assert.equal(tab.location.hash, '#explore-search')
    savePreviewLanguage('zh-CN')
    assert.equal(restorePreviewLanguage(param), 'zh-CN')
    assert.equal(tab.location.searchParams.get(param), 'zh')
  })
}

test('Blocked session storage still permits an explicit preview language', (t) => {
  const tab = previewTab(t)
  Object.defineProperty(tab, 'sessionStorage', {
    get() {
      throw new Error('Storage blocked')
    }
  })
  tab.location.search = '?lang=en'
  assert.equal(readPreviewLanguage('lang'), 'en-US')
  tab.location.search = ''
  assert.equal(readPreviewLanguage('lang'), null)
})
