import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { test } from 'node:test'

import baseline from '../src/components/demos/mobile/sync-baseline.json' with { type: 'json' }
import en from '../src/i18n/lang/en.json' with { type: 'json' }
import zh from '../src/i18n/lang/zh.json' with { type: 'json' }
import { getMobileData } from '../src/pages/mobile/data.ts'

for (const [locale, { mobile_showcase: copy }] of Object.entries({ zh, en })) {
  const data = getMobileData(copy, locale === 'zh')
  test(`${locale} mobile showcase keeps service prompts and permissions paired after translation reordering`, () => {
    const reverse = (record) => Object.fromEntries(Object.entries(record).reverse())
    const reordered = getMobileData({
      ...copy,
      services: reverse(copy.services),
      permissions: { ...copy.permissions, tools: reverse(copy.permissions.tools) }
    }, locale === 'zh')
    assert.deepEqual(reordered.apps, data.apps)
    assert.deepEqual(reordered.agent.capabilities, data.agent.capabilities)
    assert.equal(data.apps.length, 3)
    for (const app of data.apps) {
      assert.ok(app.detail && app.request && app.sample)
      assert.equal(app.request, copy.services[app.id].request)
    }
    assert.deepEqual(data.agent.capabilities.filter((item) => item.permission).map((item) => item.id),
      ['calendar', 'reminders', 'location', 'health'])
  })

  test(`${locale} mobile artwork and service icons exist in the public bundle`, () => {
    const images = [data.board.original, ...data.board.branches, ...data.templates]
    const icons = data.plugins.services.map((app) => app.icon)
    for (const path of [...images.map((image) => image.src), ...icons]) {
      assert.ok(existsSync(new URL(`../public${path}`, import.meta.url)), path)
    }
  })
}

test('Mobile model demos use domestic examples for China and retain international examples elsewhere', () => {
  const providers = (data) => new Set(data.models.groups.flatMap((group) => group.models.map((model) => model.id)))
  assert.deepEqual(providers(getMobileData(zh.mobile_showcase, true)), new Set(['deepseek', 'qwen']))
  assert.deepEqual(providers(getMobileData(en.mobile_showcase, false)), new Set(['deepseek', 'google', 'openai']))
})

test('Every mobile screen has a versioned source mapping', () => {
  assert.match(baseline.appCommit, /^[0-9a-f]{40}$/)
  for (const screen of ['chat', 'drawing', 'plugins', 'models', 'agent', 'board', 'share']) {
    const mapping = baseline.screens[screen]
    assert.ok(mapping.appSources.length > 0, screen)
    assert.match(mapping.syncedAt, /^\d{4}-\d{2}-\d{2}$/)
  }
})
