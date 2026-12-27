import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { test } from 'node:test'
import sharp from 'sharp'
import { build } from 'vite'

import catalog from '../src/content/compare/catalog.json' with { type: 'json' }
import { exploreCoverSizes } from '../src/content/compare/explore.ts'
import videoSeries from '../src/pages/resources/videos/catalog.json' with { type: 'json' }
import { AI_PPT_COPY } from '../src/content/use-cases/ai-ppt.ts'
import { responsiveImage } from '../src/lib/images.ts'
import { websiteImages } from './website-images.ts'

function schemas(html) {
  return [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((match) => JSON.parse(match[1]))
}

// Exercise the production image plugin without building the whole application.
const { output } = await build({
  configFile: false,
  publicDir: false,
  logLevel: 'silent',
  plugins: [websiteImages()],
  build: { write: false, rollupOptions: { input: 'src/lib/images.ts' } }
})
const assets = new Map(output.filter(item => item.type === 'asset').map(item => [item.fileName, item.source]))
const manifest = assets.get('image-srcsets.json')
const srcSets = JSON.parse(manifest)

test('Responsive previews have the advertised width and never exceed the original file size', async () => {
  for (const [url, candidates] of Object.entries(srcSets)) {
    const original = readFileSync('public' + url)
    for (const item of candidates.split(', ')) {
      const [path, width] = item.split(' ')
      const bytes = path === url ? original : assets.get(path.slice(1))
      assert.ok(bytes && bytes.length <= original.length, path)
      assert.equal((await sharp(bytes).metadata()).width + 'w', width, path)
    }
  }
})

for (const locale of ['zh', 'en']) {
  test(`Static ${locale} export includes the AI PPT article, breadcrumbs, FAQ and current subscription data`, (t) => {
    const cwd = mkdtempSync(join(tmpdir(), 'website-static-'))
    t.after(() => rmSync(cwd, { recursive: true, force: true }))
    const dist = join(cwd, 'dist')
    mkdirSync(dist)
    symlinkSync(resolve('src'), join(cwd, 'src'), 'junction')
    symlinkSync(resolve('public/images'), join(dist, 'images'), 'junction')
    copyFileSync('index.html', join(dist, 'index.html'))
    const cover = '/images/explore/ai-ppt.webp'
    const candidates = srcSets[cover]
    writeFileSync(join(dist, 'image-srcsets.json'), manifest)
    execFileSync(process.execPath, [resolve('scripts/finalize-static-site.mjs')], {
      cwd,
      env: { ...process.env, SITE_LOCALE: locale }
    })

    const page = path => readFileSync(join(dist, path + (locale === 'zh' ? '/index.html' : '.html')), 'utf8')
    const videos = readFileSync(join(dist, 'resources/videos/index.html'), 'utf8')
    const domain = locale === 'zh' ? 'https://cherryai.com.cn' : 'https://cherryai.com'
    assert.ok(videos.includes(`<title>${locale === 'zh' ? '视频教程' : 'Video tutorials'} | Cherry Studio</title>`))
    assert.ok(videos.includes(`rel="canonical" href="${domain}/resources/videos/"`))
    assert.ok(readFileSync(join(dist, 'sitemap.xml'), 'utf8').includes(`<loc>${domain}/resources/videos/</loc>`))
    const listing = readFileSync(join(dist, 'resources/articles/index.html'), 'utf8')
    assert.ok(listing.includes(`sizes="${exploreCoverSizes}" srcset="${candidates}" src="${cover}"`))
    const episodes = videoSeries.flatMap(series => series.videos)
    const linked = [...listing.matchAll(/href="https:\/\/www\.bilibili\.com\/video\/(BV\w+)\/"/g)]
    assert.deepEqual(linked.map(match => match[1]), episodes.map(video => video.bvid))
    for (const { bvid } of episodes) assert.ok(listing.includes(`src="/images/videos/${bvid}.webp"`))
    assert.ok(!listing.includes('srcset="undefined"'))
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
    const subscriptionFaq = page('/subscription/faq')
    assert.doesNotMatch(subscription + subscriptionFaq, /Flash 1017/)
    if (locale === 'zh') {
      const question = 'Cherry Plus 是否可以给其他 Agent 使用？'
      assert.ok(subscriptionFaq.includes(`>${question}</h2>`))
      assert.match(
        subscriptionFaq,
        /<a href="https:\/\/cherryai\.com\.cn\/resources\/articles\/cherry-plus-gateway" target="_blank" rel="noopener noreferrer"[^>]*>查看教程<\/a>/
      )
      assert.match(subscriptionFaq, /<a href="mailto:support@cherry-ai\.com"[^>]*>support@cherry-ai\.com<\/a>/)
      const schema = schemas(subscriptionFaq).find(item => item['@type'] === 'FAQPage')
      const gateway = schema.mainEntity.find(item => item.name === question)
      assert.match(gateway.acceptedAnswer.text, /保持开启。查看教程$/)
      assert.doesNotMatch(JSON.stringify(schema), /<\/?(?:tutorial|email)>/)
    } else {
      assert.doesNotMatch(subscriptionFaq, /cherry-plus-gateway/)
      const product = schemas(subscription).find(item => item['@type'] === 'Product')
      assert.match(product.description, /DeepSeek V4\.1 Flash 1214/)
      const llms = readFileSync(join(dist, 'llms-full.txt'), 'utf8')
      assert.match(llms, /Flash 1214:.*monthly allowance \$30/)
      assert.doesNotMatch(llms, /Flash 1017/)
    }
  })
}

test('A missing preview retries the original once and preserves the final error handler', () => {
  const src = 'https://example.com/original.webp'
  const srcSet = 'https://example.com/preview.webp 480w'
  let failures = 0
  const props = responsiveImage(src, { srcSet, onError: () => failures++ })
  const image = {
    src, srcset: srcSet, currentSrc: 'https://example.com/preview.webp',
    removeAttribute(name) { this[name] = '' }
  }
  props.onError({ currentTarget: image })
  assert.equal(image.srcset, '')
  assert.equal(failures, 0)
  image.currentSrc = src
  props.onError({ currentTarget: image })
  assert.equal(failures, 1)
  // The largest candidate may already be the original.
  image.srcset = srcSet + ', ' + src + ' 960w'
  props.onError({ currentTarget: image })
  assert.equal(failures, 2)
})
