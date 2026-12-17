import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'

import baseline from '../src/components/demos/mobile/sync-baseline.json' with { type: 'json' }
import en from '../src/i18n/lang/en.json' with { type: 'json' }
import zh from '../src/i18n/lang/zh.json' with { type: 'json' }
import { getMobileData } from '../src/pages/mobile/data.ts'

for (const [locale, { mobile_showcase: copy }] of Object.entries({ zh, en })) {
  const data = getMobileData(copy, locale === 'zh')
  test(`${locale} mobile showcase keeps service prompts paired after translation reordering`, () => {
    const reverse = (record) => Object.fromEntries(Object.entries(record).reverse())
    const reordered = getMobileData({
      ...copy,
      services: reverse(copy.services)
    }, locale === 'zh')
    assert.deepEqual(reordered.apps, data.apps)
    assert.equal(data.apps.length, 3)
    for (const app of data.apps) {
      assert.ok(app.detail && app.request && app.sample)
      assert.equal(app.request, copy.services[app.id].request)
    }
  })

  test(`${locale} root tabs, boards, plugins and sharing use the compact mobile layout`, () => {
    for (const screen of [data.chat, data.drawing, data.plugins]) {
      assert.ok(screen.tabs.chat && screen.tabs.agents && screen.tabs.more)
    }
    assert.ok(data.drawing.copy.placeholder && data.drawing.copy.boards)
    assert.ok(data.drawing.boards.length > 0)
    assert.equal(data.drawing.boards[0].title, data.board.copy.title)
    assert.ok(data.plugins.ssh && data.plugins.addSsh)
    assert.ok(data.share.copy.save && data.share.copy.action)
    assert.ok(!('paginated' in data.share.copy))
  })

  test(`${locale} mobile artwork and service icons exist in the public bundle`, () => {
    const images = [data.board.original, ...data.board.branches, ...data.templates]
    const covers = data.drawing.boards.flatMap((board) => board.covers)
    const icons = data.plugins.services.map((app) => app.icon)
    for (const path of [...images.map((image) => image.src), ...icons, ...covers]) {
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
  for (const source of ['dockTabs.ts', 'navRouteManifest.ts', 'MainTabsNavigator.ios.tsx', 'FloatingNavDock.tsx', 'bottom-tab-bar.ios.tsx',
    'bottom-tab-bar-loupe.tsx', 'dock-fade.tsx', 'useRouteHeaderLeadingAction.ts', 'nav-agents.tsx']) {
    assert.ok(baseline.sharedSources.some((path) => path.endsWith('/' + source)), source)
  }
  for (const screen of ['chat', 'drawing', 'plugins', 'models', 'agent', 'board', 'share']) {
    const mapping = baseline.screens[screen]
    assert.ok(mapping.appSources.length > 0, screen)
    assert.match(mapping.syncedAt, /^\d{4}-\d{2}-\d{2}$/)
  }
})

// Use the same JSX and provider asset transforms as the page, without a listening port.
test('Mobile screen replicas render the compact navigation, agent editor and export sheet', async (t) => {
  const vite = await createServer({
    configFile: false,
    resolve: { alias: { '@': fileURLToPath(new URL('../src', import.meta.url)) } },
    server: { middlewareMode: true, ws: false, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
    esbuild: { jsx: 'automatic' }
  })
  t.after(() => vite.close())
  async function render(screen, props) {
    const component = await vite.ssrLoadModule('/src/components/demos/mobile/screens/' + screen + '.tsx')
    return renderToStaticMarkup(createElement(component[screen], props))
  }

  for (const [locale, { mobile_showcase: copy }] of Object.entries({ zh, en })) {
    const data = getMobileData(copy, locale === 'zh')
    await t.test(locale + ' compact roots render icon-only docks and no back buttons', async () => {
      const roots = [
        ['ChatScreen', data.chat, 'chat'],
        ['DrawingScreen', data.drawing, 'drawings'],
        ['PluginsScreen', data.plugins, 'plugins']
      ]
      for (const [name, props, active] of roots) {
        const html = await render(name, props)
        assert.doesNotMatch(html, /lucide-arrow-left|lucide-folder/)
        const dock = html.split('data-dock="' + active + '"')[1]
        assert.ok(dock, name)
        const tabs = active === 'chat' ? ['chat', 'agents', 'more'] : ['chat', 'agents', active, 'more']
        assert.deepEqual([...dock.matchAll(/aria-label="([^"]+)"/g)].map((m) => m[1]), tabs.map((id) => props.tabs[id]))
        assert.equal(dock.replace(/^[^>]*>|<[^>]+>/g, '').trim(), '')
      }
    })

    await t.test(locale + ' provider detail filters models and keeps the sync action', async () => {
      for (const filter of ['all', 'chat', 'image']) {
        const html = await render('ModelsScreen', { ...data.models, filter })
        assert.ok(html.includes('CherryIN') && html.includes(copy.modelList.sync))
        assert.match(html, /lucide-chevron-down/)
        assert.match(html, /lucide-ellipsis/)
        for (const group of data.models.groups) {
          for (const model of group.models) {
            assert.equal(html.includes(model.name), filter === 'all' || filter === group.id)
          }
        }
      }
    })

    await t.test(locale + ' board and drawing use the painting composer and search shows a provider', async () => {
      const board = await render('BoardScreen', { ...data.board, active: data.board.branches[0].src })
      const drawing = await render('DrawingScreen', data.drawing)
      for (const html of [board, drawing]) assert.match(html, /lucide-settings-2/)
      assert.match(board, /lucide-plus.*lucide-ellipsis/)
      const plugins = await render('PluginsScreen', data.plugins)
      assert.ok(plugins.includes(copy.extensions.searchHint) && plugins.includes(data.plugins.searchProvider))
    })

    await t.test(locale + ' agent binds MCP without showing system permissions', async () => {
      const before = await render('AgentScreen', { ...data.agent, bound: false })
      const after = await render('AgentScreen', { ...data.agent, bound: true })
      for (const label of [copy.editor.addMcp, copy.editor.workspace, copy.editor.approval, copy.editor.addSkill]) {
        assert.ok(before.includes(label) && after.includes(label))
      }
      assert.doesNotMatch(before, />Fetch</)
      assert.match(after, />Fetch</)
      assert.doesNotMatch(after, /系统权限|管理权限|system permissions|lucide-heart-pulse/i)
    })

    await t.test(locale + ' share sheet has three format icons and a compact save action', async () => {
      const html = await render('ShareScreen', data.share)
      assert.match(html, /height:748px/)
      assert.doesNotMatch(html, /data-dock|lucide-arrow-left|lucide-x"/)
      for (const icon of ['image', 'code-xml', 'hash', 'download']) assert.ok(html.includes('lucide-' + icon), icon)
      assert.match(html, /shrink-0[^"]*"><svg[^>]*lucide-download/)
      assert.ok(html.includes(copy.share.save) && html.includes(copy.share.action))
    })
  }
})
