import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { test } from 'node:test'

import catalog from '../src/content/compare/catalog.json' with { type: 'json' }
import { AI_PPT_COPY } from '../src/content/use-cases/ai-ppt.ts'

function schemas(html) {
  return [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((match) => JSON.parse(match[1]))
}

for (const locale of ['zh', 'en']) {
  test(`Static ${locale} export includes the AI PPT article, breadcrumbs, FAQ and current subscription data`, (t) => {
    const cwd = mkdtempSync(join(tmpdir(), 'website-static-'))
    t.after(() => rmSync(cwd, { recursive: true, force: true }))
    const dist = join(cwd, 'dist')
    mkdirSync(dist)
    symlinkSync(resolve('src'), join(cwd, 'src'), 'junction')
    symlinkSync(resolve('public/images'), join(dist, 'images'), 'junction')
    copyFileSync('index.html', join(dist, 'index.html'))
    execFileSync(process.execPath, [resolve('scripts/finalize-static-site.mjs')], {
      cwd,
      env: { ...process.env, SITE_LOCALE: locale }
    })

    const page = path => readFileSync(join(dist, path + (locale === 'zh' ? '/index.html' : '.html')), 'utf8')
    const { path, lastmod } = catalog.pages['ai-ppt']
    const html = page(path)
    const copy = AI_PPT_COPY[locale]
    const data = schemas(html)
    const article = data.find(item => item['@type'] === 'Article')
    assert.match(html, /<div id="root"><div[^>]*><article/)
    assert.ok(html.includes(copy.stepsTitle))
    assert.equal(article.headline, copy.h1Lead + ' PPT')
    assert.equal(article.dateModified, lastmod)
    assert.equal(new URL(article.url).pathname, path)
    assert.equal(data.find(item => item['@type'] === 'BreadcrumbList').itemListElement.at(-1).item, article.url)
    const faq = data.find(item => item['@type'] === 'FAQPage')
    assert.deepEqual(faq.mainEntity.map(question => question.name), copy.faq.map(item => item.q))

    const subscription = page('/subscription')
    assert.doesNotMatch(subscription + page('/subscription/faq'), /Flash 1017/)
    if (locale === 'en') {
      const product = schemas(subscription).find(item => item['@type'] === 'Product')
      assert.match(product.description, /DeepSeek V4\.1 Flash 1214/)
      const llms = readFileSync(join(dist, 'llms-full.txt'), 'utf8')
      assert.match(llms, /Flash 1214:.*monthly allowance \$20/)
      assert.doesNotMatch(llms, /Flash 1017/)
    }
  })
}
