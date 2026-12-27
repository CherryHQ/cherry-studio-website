import assert from 'node:assert/strict'
import { test } from 'node:test'

import en from '../src/i18n/lang/en.json' with { type: 'json' }
import zh from '../src/i18n/lang/zh.json' with { type: 'json' }
import { resolveLanguageSwitchPath } from '../src/utils/article-path.ts'

test('Language switch keeps the current article when the target locale has it', () => {
  assert.equal(resolveLanguageSwitchPath('/resources/articles/deepseek-api', zh), '/resources/articles/deepseek-api')
  assert.equal(resolveLanguageSwitchPath('/resources/articles/deepseek-api', en), '/resources/articles/deepseek-api')
  assert.equal(resolveLanguageSwitchPath('/resources/articles/mcp', zh), '/resources/articles/mcp')
  assert.equal(resolveLanguageSwitchPath('/resources/articles/mcp', en), '/resources/articles/mcp')
  assert.equal(
    resolveLanguageSwitchPath('/resources/articles/claude-code', zh),
    '/resources/articles/claude-code'
  )
  assert.equal(
    resolveLanguageSwitchPath('/resources/articles/claude-desktop-app', en),
    '/resources/articles/claude-desktop-app'
  )
})

test('Language switch falls back to Explore when the article has no target-locale version', () => {
  for (const pathname of ['/resources/articles/claude-code', '/resources/articles/claude-code/']) {
    assert.equal(resolveLanguageSwitchPath(pathname, en), '/resources/articles/', pathname)
  }
  assert.equal(resolveLanguageSwitchPath('/resources/articles/claude-desktop-app', zh), '/resources/articles/')
  assert.equal(resolveLanguageSwitchPath('/resources/articles/claude-desktop-app/', zh), '/resources/articles/')
  assert.equal(resolveLanguageSwitchPath('/resources/articles/claude-code/', zh), '/resources/articles/claude-code/')
})

test('Other paths and page-level links are unchanged', () => {
  for (const pathname of [
    '/',
    '/download',
    '/resources/articles',
    '/resources/articles/',
    '/resources/articles/slug/nested',
    '/resources/use-cases/ai-ppt',
    '/resources/articles/toString'
  ]) {
    if (pathname === '/resources/articles/toString') {
      assert.equal(resolveLanguageSwitchPath(pathname, zh), '/resources/articles/')
      continue
    }
    assert.equal(resolveLanguageSwitchPath(pathname, zh), pathname, pathname)
    assert.equal(resolveLanguageSwitchPath(pathname, undefined), pathname, pathname)
  }
})
