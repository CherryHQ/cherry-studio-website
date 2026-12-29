import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'

import ARTICLE_CATALOG from '../src/content/compare/catalog.json' with { type: 'json' }
import { COMPARE_SLUGS, exploreCoverSizes, formatArticleDate, getArticle, getExploreItems, getRelatedArticles } from '../src/content/compare/explore.ts'
import { getReadingMinutes, renderArticle } from '../src/content/compare/markdown.ts'
import { cn } from '../src/lib/utils.ts'
import { cardTitle, productTheme, productWidth, small } from '../src/pages/home-agents/productStyles.ts'
import videoSeries from '../src/pages/resources/videos/catalog.json' with { type: 'json' }
import { landingMarkdown, pageMarkdown, readLanding } from './landing-markdown.mjs'

const distDir = join(process.cwd(), 'dist')
const target = process.env.SITE_LOCALE || process.argv[2] || 'zh'

const configs = {
  zh: {
    lang: 'zh-CN',
    domain: 'https://cherryai.com.cn',
    title: 'Cherry Studio 官方网站 - 开源桌面 AI 工作台',
    ogTitle: 'Cherry Studio 官方网站 - 开源桌面 AI 工作台 | 免费开源',
    shareTitle: 'Cherry Studio - 开源多模型 AI 客户端',
    description:
      'Cherry Studio 是开源免费的桌面 AI 客户端，支持 Windows、macOS 和 Linux。在一个应用里使用 Agent、AI 对话、AI 绘图和知识库，接入 DeepSeek、通义千问、Kimi、智谱 GLM 等主流模型，数据保存在本地。',
    keywords:
      'Cherry Studio, AI 助手, AI 客户端, LLM, ChatGPT, Claude, Gemini, DeepSeek, 人工智能, AI 对话, AI 知识库, AI 绘图, AI 翻译, AI agent, AI智能体, macOS, Windows, Linux, 开源 AI, 多模型 AI, Ollama, LM Studio, 本地大模型',
    ogLocale: 'zh_CN',
    ogLocaleAlternate: 'en_US',
    imageAlt: 'Cherry Studio - 多模型 AI 助手桌面客户端',
    rssTitle: 'Cherry Studio 更新日志',
    websiteAlternateName: 'Cherry Studio 官方网站',
    publisherName: '上海千彗科技有限公司',
    baiduAnalytics: true,
    // 中文站 sitemap 额外带的站点
    extraSitemapEntries: [
      { url: 'https://cherryai.com.cn/docs/zh-cn/', priority: '0.8' },
      { url: 'https://enterprise.cherryai.com.cn/', priority: '0.7' }
    ]
  },
  en: {
    lang: 'en',
    domain: 'https://cherryai.com',
    title: 'Cherry Studio - Open Source AI Desktop Workspace',
    ogTitle: 'Cherry Studio - Open Source AI Desktop Workspace | Free',
    shareTitle: 'Cherry Studio - Open Source Multi-Model AI Client',
    description:
      'Open-source AI desktop client for Mac, Windows and Linux. Use models from DeepSeek, Qwen, GLM and more, with your data stored locally.',
    keywords:
      'Cherry Studio, AI assistant, AI client, LLM, ChatGPT, Claude, Gemini, DeepSeek, artificial intelligence, AI chat, AI knowledge base, AI image generation, AI translation, AI agent, macOS, Windows, Linux, open-source AI, multi-model AI, Ollama, LM Studio, local LLM',
    ogLocale: 'en_US',
    ogLocaleAlternate: 'zh_CN',
    imageAlt: 'Cherry Studio - Multi-model AI assistant desktop client',
    rssTitle: 'Cherry Studio Updates',
    websiteAlternateName: 'Cherry Studio Official Website',
    publisherName: 'Cherry Studio Team',
    baiduAnalytics: false,
    extraSitemapEntries: [
      { url: 'https://cherryai.com/docs/en/', priority: '0.8' },
      { url: 'https://enterprise.cherryai.com/', priority: '0.7' }
    ]
  }
}

const config = configs[target]

if (!config) {
  throw new Error(`Unsupported SITE_LOCALE "${target}". Expected "zh" or "en".`)
}

const PRODUCT_STATS = JSON.parse(readFileSync(join(process.cwd(), 'src/content/product-stats.json'), 'utf8')).labels
// Mirrors i18next defaultVariables so static HTML shows the same product numbers as the hydrated page.
const interpolateStats = (value) => {
  if (typeof value === 'string') return value.replace(/\{\{(\w+)\}\}/g, (match, key) => PRODUCT_STATS[key] ?? match)
  if (Array.isArray(value)) return value.map(interpolateStats)
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, interpolateStats(item)]))
  }
  return value
}
const translations = interpolateStats(
  JSON.parse(readFileSync(join(process.cwd(), `src/i18n/lang/${target}.json`), 'utf8'))
)

const DEFAULT_ROBOTS = 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'
const NOINDEX_ROBOTS = 'noindex, follow'

// 与 src/hooks/usePageMeta.ts 的页面表保持一致；canonicalPath 指回正式页面。
// 为公开页面生成对应语言的静态 HTML。
const ROUTES = {
  en: [
    { path: '/download', key: 'download' },
    { path: '/download/v1', key: 'download_v1', canonicalPath: '/download', noindex: true },
    { path: '/download/v2', key: 'download_v2', canonicalPath: '/download' },
    { path: '/subscription', key: 'flash', flashPlan: true },
    { path: '/subscription/usage', key: 'flash_usage', dropSoftwareApplication: true },
    { path: '/subscription/faq', key: 'faq', subscriptionFaq: true, dropSoftwareApplication: true },
    { path: '/theme', key: 'theme', dropSoftwareApplication: true }
  ],
  zh: [
    { path: '/subscription', key: 'plus', dropSoftwareApplication: true },
    { path: '/subscription/usage', key: 'plus_usage', dropSoftwareApplication: true },
    { path: '/subscription/faq', key: 'faq', subscriptionFaq: true, dropSoftwareApplication: true }
  ]
}

// 只为目录中已登记的文章生成页面，避免把本地副本或草稿发布到网站。
// 某种语言审核通过前不放文件，该语言站点就不会生成也不会进 sitemap，另一种语言的页面也不输出指向它的 hreflang。
const COMPARE_DIR = join(process.cwd(), 'src/content/compare')
// 只有最早三篇用过 /compare/<slug> 地址，需要保留旧地址跳转
const LEGACY_COMPARE_SLUGS = new Set(['manus', 'chatgpt-desktop-app', 'lm-studio'])
const style = JSON.parse(readFileSync(join(COMPARE_DIR, 'article-style.json'), 'utf8'))

function hasArticle(locale, slug) {
  return existsSync(join(COMPARE_DIR, locale, `${slug}.md`)) || Boolean(readLanding(slug)?.[locale])
}

const published = COMPARE_SLUGS.filter((slug) => hasArticle(target, slug))
const compareRoutes = [...published]
  .sort()
  .map((slug) => ({
    ...getArticle(slug),
    chineseCounterpart: hasArticle('zh', slug),
    englishCounterpart: hasArticle('en', slug),
    dropSoftwareApplication: true
  }))

const videosIndex = { path: '/resources/videos/', key: 'videos', dropSoftwareApplication: true }
const articlesIndex = { path: '/resources/articles/', key: 'articles', articlesIndex: true, dropSoftwareApplication: true }
// 应用场景页：中英文都有，一起上线
const useCaseRoutes = Object.entries(ARTICLE_CATALOG.pages).map(([id, page]) => {
  const markdown = pageMarkdown(id, target)
  if (!markdown) throw new Error(`Missing static content for ${page.path} (${target})`)
  return { ...page, markdown, dropSoftwareApplication: true }
})

ROUTES[target].push(videosIndex, articlesIndex, ...compareRoutes, ...useCaseRoutes)

const NOT_FOUND = { path: '/404', key: 'not_found', noindex: true }

// lastmod 是页面正文最后一次实质修改的日期（YYYY-MM-DD）。Google 用它决定先重新
// 抓哪些页面，所以只在正文、结构化数据或链接真正变化时才改；改样式、改页脚不要动。
// 每次部署都刷新的话，Google 会学会无视这个日期。不填则不输出 lastmod。
const SITEMAP = {
  en: [
    { path: '/', priority: '1.0', lastmod: '2026-10-19' },
    { path: '/download', priority: '0.9', lastmod: '2026-10-20' },
    { path: '/mobile', priority: '0.9', lastmod: '2026-09-22' },
    { path: '/subscription', priority: '0.9', lastmod: '2026-12-25' },
    { path: '/subscription/usage', priority: '0.6', lastmod: '2026-12-25' },
    { path: '/subscription/faq', priority: '0.6', lastmod: '2026-11-03' },
    { path: '/theme', priority: '0.7', lastmod: '2026-02-13' }
  ],
  zh: [
    { path: '/', priority: '1.0' },
    { path: '/download', priority: '0.9' },
    { path: '/mobile', priority: '0.9' },
    { path: '/subscription', priority: '0.9', lastmod: '2026-12-29' },
    { path: '/subscription/usage', priority: '0.6', lastmod: '2026-12-29' },
    { path: '/subscription/faq', priority: '0.6', lastmod: '2026-12-24' }
  ]
}

SITEMAP[target].push(
  { path: videosIndex.path, priority: '0.7' },
  {
    path: articlesIndex.path,
    priority: '0.7',
    lastmod: ['2026-11-01', ...[...compareRoutes, ...useCaseRoutes].map(({ lastmod }) => lastmod)].sort().at(-1)
  },
  ...compareRoutes.map(({ path, lastmod }) => ({ path, priority: '0.7', lastmod })),
  ...useCaseRoutes.map(({ path, lastmod }) => ({ path, priority: '0.7', lastmod }))
)

function replaceTagAttribute(html, tagPattern, attribute, value) {
  return html.replace(tagPattern, (tag) => {
    const escapedValue = value.replace(/"/g, '&quot;')
    const attrPattern = new RegExp(`\\s${attribute}="[^"]*"`)

    if (attrPattern.test(tag)) {
      return tag.replace(attrPattern, ` ${attribute}="${escapedValue}"`)
    }

    return tag.replace(/\/?>$/, ` ${attribute}="${escapedValue}"$&`)
  })
}

function replaceMetaContent(html, attribute, attributeValue, content) {
  const escapedAttributeValue = attributeValue.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const pattern = new RegExp(`<meta\\s+${attribute}="${escapedAttributeValue}"[^>]*>`, 'g')
  return replaceTagAttribute(html, pattern, 'content', content)
}

function replaceLinkHref(html, rel, extraSelector, href) {
  const pattern = new RegExp(`<link\\s+rel="${rel}"${extraSelector}[^>]*>`, 'g')
  return replaceTagAttribute(html, pattern, 'href', href)
}

function replaceJsonLd(html, type, updater) {
  return html.replace(
    /<script type="application\/ld\+json">\s*([\s\S]*?)\s*<\/script>/g,
    (fullMatch, jsonText) => {
      const data = JSON.parse(jsonText)

      if (data['@type'] !== type) return fullMatch

      const nextData = updater(data)
      const nextJson = JSON.stringify(nextData, null, 2)

      return `<script type="application/ld+json">\n${nextJson}\n  </script>`
    }
  )
}

function dropJsonLd(html, type) {
  return html.replace(
    /<script type="application\/ld\+json">\s*([\s\S]*?)\s*<\/script>/g,
    (fullMatch, jsonText) => (JSON.parse(jsonText)['@type'] === type ? '' : fullMatch)
  )
}

function appendJsonLd(html, data) {
  const block = `<script type="application/ld+json">\n${JSON.stringify(data, null, 2)}\n  </script>`
  return html.replace('</head>', `  ${block}\n</head>`)
}

function escapeHtml(value) {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

// 英文站的 llms.txt / 404 页与中文站共用同一套 meta 生成逻辑
function buildRouteHtml(route) {
  const title = translations.page_title[route.key]
  const description = translations.page_description[route.key]
  const canonicalPath = route.canonicalPath ?? route.path
  const canonicalUrl = `${config.domain}${canonicalPath}`
  const englishUrl = `https://cherryai.com${canonicalPath}`
  let html = readFileSync(join(distDir, 'index.html'), 'utf8')

  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${title}</title>`)
  html = replaceMetaContent(html, 'name', 'description', description)
  html = replaceMetaContent(
    html,
    'name',
    'robots',
    route.noindex ? NOINDEX_ROBOTS : DEFAULT_ROBOTS
  )
  html = replaceLinkHref(html, 'canonical', '', canonicalUrl)

  if (route.englishCounterpart === false) {
    // 只有中文版的文章：不指向不存在的英文页，x-default 指回中文页本身
    html = html.replace(/<link\s+rel="alternate"\s+hreflang="en"[^>]*>/g, '')
    html = replaceLinkHref(html, 'alternate', '\\s+hreflang="x-default"', canonicalUrl)
  } else {
    for (const language of ['en', 'x-default']) {
      html = replaceLinkHref(html, 'alternate', `\\s+hreflang="${language}"`, englishUrl)
    }
  }
  if (route.chineseCounterpart === false) {
    html = html.replace(/<link\s+rel="alternate"\s+hreflang="zh-CN"[^>]*>/g, '')
  } else {
    html = replaceLinkHref(html, 'alternate', '\\s+hreflang="zh-CN"', `https://cherryai.com.cn${canonicalPath}`)
  }

  for (const [attribute, name, content] of [
    ['property', 'og:url', canonicalUrl],
    ['property', 'og:title', title],
    ['property', 'og:description', description],
    ['name', 'twitter:title', title],
    ['name', 'twitter:description', description],
    ['itemprop', 'name', title],
    ['itemprop', 'description', description],
    ['name', 'qq:title', title],
    ['name', 'qq:description', description]
  ]) {
    html = replaceMetaContent(html, attribute, name, content)
  }

  if (route.dropSoftwareApplication) {
    // 桌面客户端的免费说明不描述这些页面
    html = dropJsonLd(html, 'SoftwareApplication')
  }

  if (route.redirectTo) {
    // Portable fallback for hosts that do not consume nginx.conf or _redirects.
    html = html.replace(
      '</head>',
      `<meta http-equiv="refresh" content="0;url=${route.redirectTo}"/><script>location.replace(${JSON.stringify(route.redirectTo)}+location.search+location.hash)</script></head>`
    )
    return html.replace(
      '<div id="root"></div>',
      `<div id="root"><a href="${route.redirectTo}">${escapeHtml(title)}</a></div>`
    )
  }

  if (route.articlesIndex) {
    const manifest = join(distDir, 'image-srcsets.json')
    const srcSets = existsSync(manifest) ? JSON.parse(readFileSync(manifest, 'utf8')) : {}
    const items = getExploreItems(published, translations)
    const pageClass = (dark) => cn(productTheme(dark), 'pt-[65px] md:pt-[73px] xl:pt-[81px]')
    const { articles, videos, nav } = translations
    const categoryTitle = (category) => category === 'tutorials' ? articles.guides : articles.categories[category].title
    const filters = ARTICLE_CATALOG.categories
      .filter((category) => items.some((item) => item.category === category))
      .map(
        (category) =>
          `<a href="#${category}" class="${style.indexFilter} ${style.indexInactive}">${escapeHtml(categoryTitle(category))}</a>`
      )
      .join('')
    const cards = items.map(({ cover, title, description, category, lastmod, path }, i) => {
      if (!existsSync(join(distDir, cover))) throw new Error(`Missing article cover: ${cover}`)
      const responsive = srcSets[cover] ? ` sizes="${exploreCoverSizes}" srcset="${escapeHtml(srcSets[cover])}"` : ''
      const anchor = items.findIndex((item) => item.category === category) === i ? ` id="${category}"` : ''
      return `<li${anchor}><a href="${path}" class="${style.indexCard}">
        <div class="${style.indexCover}"><img class="${style.indexImage}"${responsive} src="${cover}" width="960" height="540" loading="${i < 3 ? 'eager' : 'lazy'}" alt=""></div>
        <div class="${style.indexMeta}"><span>${escapeHtml(categoryTitle(category))}</span><time class="${style.indexDate}" datetime="${lastmod}">${formatArticleDate(target, lastmod)}</time></div>
        <h2 class="${cn(cardTitle, style.indexCardTitle, style.indexSplitTitle)}">${escapeHtml(title)}</h2>
        <p class="${small} line-clamp-2">${escapeHtml(description)}</p>
      </a></li>`
    }).join('')
    const playlists = videoSeries.map(({ key, videos: episodes }) => {
      const rows = episodes.map(({ bvid, title, duration }, index) => {
        const name = videos.titles[bvid] ?? title.replace(/^第[0-9一二三四五六七八九十百]+集[-\s]*/, '')
        const time = `${Math.floor(duration / 60)}:${String(duration % 60).padStart(2, '0')}`
        return `<li><a class="${style.indexVideoLink}" href="https://www.bilibili.com/video/${bvid}/" target="_blank" rel="noopener noreferrer">
          <div class="${style.indexThumb}"><div class="${style.indexCover} relative">
            <img class="${style.indexImage}" src="/images/videos/${bvid}.webp" width="800" height="450" alt="" loading="${index < 3 ? 'eager' : 'lazy'}">
            <span class="absolute right-1 bottom-1 rounded bg-black/75 px-1.5 py-0.5 text-[11px] text-white">${time}</span>
          </div></div>
          <div><p class="mb-1 text-[13px] text-[var(--sub)]">${escapeHtml(videos.episode.replace('{{count}}', index + 1))}</p>
          <h4 class="${style.indexVideoTitle}">${escapeHtml(name)}</h4></div>
        </a></li>`
      }).join('')
      return `<div><h3 class="mb-4 flex items-center gap-2 text-[17px] font-medium">${escapeHtml(videos[key])}
        <span class="text-sm font-normal text-[var(--sub)]">${escapeHtml(videos.count.replace('{{count}}', episodes.length))}</span>
        </h3><ol class="grid gap-4 xl:gap-5">${rows}</ol></div>`
    }).join('')
    html = html.replace(
      '<div id="root"></div>',
      `<div id="root"><div class="${pageClass(false)}" data-dark="false" data-zh="${target === 'zh'}">
      <script>
        if (document.documentElement.classList.contains('dark')) {
          const page = document.currentScript.parentElement
          page.className = ${JSON.stringify(pageClass(true))}
          page.dataset.dark = 'true'
        }
      </script>
      <main id="explore-content" class="${style.index}">
        <div class="${style.indexToolbar}">
          <h1 class="${style.indexTitle}">${escapeHtml(articles.title)}</h1>
          <a class="flex min-h-11 items-center text-sm lg:hidden" href="#explore-videos">${escapeHtml(articles.jump)}</a>
          <div class="${style.indexSearch} text-[var(--sub)]">${escapeHtml(articles.find)}</div>
        </div>
        <div class="grid items-start gap-y-10 ${style.indexSplit}">
          <div class="min-w-0">
            <nav class="${style.indexFilters} mb-6"><a href="${route.path}" class="${style.indexFilter} ${style.indexActive}">${escapeHtml(articles.back)}</a>${filters}</nav>
            <ul class="${cn(style.indexList, style.indexSplitList)}">${cards}</ul>
          </div>
          <section id="explore-videos" class="min-w-0 scroll-mt-24 ${style.indexSidebar}">
            <div class="mb-6 flex min-h-11 items-center justify-between gap-3">
              <h2 class="text-xl font-semibold xl:text-2xl">${escapeHtml(nav.videos)}</h2>
              <a class="${small}" href="${videosIndex.path}">${escapeHtml(articles.allVideos)}</a>
            </div>
            <div class="grid gap-x-10 gap-y-9 md:grid-cols-2 lg:grid-cols-1">${playlists}</div>
          </section>
        </div>
      </main></div></div>`
    )
    html = appendJsonLd(html, {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: articles.title,
      description,
      url: canonicalUrl,
      mainEntity: {
        '@type': 'ItemList',
        itemListElement: items.map(({ path, title }, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          name: title,
          url: `${config.domain}${path}`
        }))
      }
    })
  }

  if (route.id || route.markdown) {
    const markdown =
      route.markdown ?? landingMarkdown(route.id, target) ?? readFileSync(join(COMPARE_DIR, target, `${route.id}.md`), 'utf8')
    const { header, body } = renderArticle(markdown)
    // 正文直接写进 #root：不跑 JS 的爬虫也能读到全文，createRoot 挂载后会整块替换掉
    html = html.replace(
      '<div id="root"></div>',
      `<div id="root"><div class="bg-background min-h-screen"><article class="${cn(productWidth, style.article)}">${buildArticleHeaderHtml(route, markdown, header)}<div class="${style.body}">${body}</div>${buildRelatedHtml(route)}</article></div></div>`
    )
    html = appendJsonLd(html, buildCompareArticleJsonLd(markdown, canonicalUrl, description, route.lastmod))
    html = appendJsonLd(html, buildArticleBreadcrumbJsonLd(route, markdown, canonicalUrl))
    const faq = extractFaq(markdown)
    if (faq.length > 0) html = appendJsonLd(html, buildFaqJsonLd(faq))
  }

  if (route.flashPlan) {
    html = dropJsonLd(html, 'SoftwareApplication')
    html = appendJsonLd(html, buildFlashProductJsonLd(canonicalUrl))
    html = appendJsonLd(html, buildFaqJsonLd(translations.pricing.faq))
  }

  if (route.subscriptionFaq) {
    const items = target === 'zh'
      ? Object.values(translations.plus_page.faq).filter((item) => typeof item === 'object')
      : translations.pricing.faq
    const plainItems = items.map((item) => ({ ...item, answer: item.answer.replace(/<\/?(?:email|tutorial)>/g, '') }))
    const questions = items.map((item) => {
      const answer = escapeHtml(item.answer)
        .replace(/&lt;email&gt;(.*?)&lt;\/email&gt;/g, '<a href="mailto:support@cherry-ai.com" class="text-primary hover:underline">$1</a>')
        .replace(
          /&lt;tutorial&gt;(.*?)&lt;\/tutorial&gt;/g,
          '<a href="https://cherryai.com.cn/resources/articles/cherry-plus-gateway" target="_blank" rel="noopener noreferrer" class="text-primary underline underline-offset-4 hover:opacity-80">$1</a>'
        )
      return `<section class="mt-8"><h2 class="text-lg font-semibold">${escapeHtml(item.question)}</h2><p class="mt-3 leading-7">${answer}</p></section>`
    }).join('')
    html = html.replace(
      '<div id="root"></div>',
      `<div id="root"><main class="mx-auto max-w-3xl px-4 pt-32 pb-20"><a href="/subscription">${escapeHtml(translations.faq_page.back)}</a><h1 class="mt-8 text-3xl font-bold">${escapeHtml(translations.faq_page.title)}</h1><p class="mt-4">${escapeHtml(translations.faq_page.description)}</p>${questions}</main></div>`
    )
    html = appendJsonLd(html, buildFaqJsonLd(plainItems))
  }

  return html
}

function buildFlashProductJsonLd(url) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: 'Cherry Studio Flash',
    description:
      'Monthly subscription bundling DeepSeek V4.1 Flash 1214, Qwen 3.8 Flash and GLM 5.3 Flash inside Cherry Studio, with no separate provider accounts.',
    brand: {
      '@type': 'Brand',
      name: 'Cherry Studio'
    },
    offers: {
      '@type': 'Offer',
      price: '8',
      priceCurrency: 'USD',
      url,
      availability: 'https://schema.org/InStock',
      priceSpecification: {
        '@type': 'UnitPriceSpecification',
        price: '8',
        priceCurrency: 'USD',
        billingDuration: 1,
        billingIncrement: 1,
        unitCode: 'MON'
      }
    }
  }
}

function markdownToPlainText(text) {
  return text
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\s+/g, ' ')
    .trim()
}

// FAQ 写法约定：「## FAQ」之后每个问题是一个三级标题，下面是答案段落
function extractFaq(markdown) {
  const section = markdown.split(/^## (?:FAQ|常见问题)\s*$/m)[1]
  if (!section) return []

  return section
    .split(/^### /m)
    .slice(1)
    .map((block) => {
      const [question, ...answer] = block.split('\n')
      return { question: question.trim(), answer: markdownToPlainText(answer.join('\n')) }
    })
    .filter((item) => item.question && item.answer)
}

function buildFaqJsonLd(items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer
      }
    }))
  }
}

// 与 src/pages/compare/index.tsx 的文章头部、面包屑和相关文章保持同样的结构和样式
function buildArticleHeaderHtml(route, markdown, headerHtml) {
  const { articles } = translations
  const breadcrumb = `<nav aria-label="${escapeHtml(articles.breadcrumb)}"><ol class="${style.breadcrumb}"><li><a href="/resources/articles/" class="${style.breadcrumbLink}">${escapeHtml(articles.title)}</a></li><li aria-hidden="true">/</li><li><a href="/resources/articles/#${route.category}" class="${style.breadcrumbCategory}">${escapeHtml(articles.categories[route.category].title)}</a></li></ol></nav>`
  const updated = articles.updated.replace('{{date}}', formatArticleDate(target, route.lastmod))
  const readingTime = articles.reading_time.replace('{{count}}', String(getReadingMinutes(target, markdown)))
  const meta = `<p class="${style.meta}"><time datetime="${route.lastmod}">${escapeHtml(updated)}</time><span aria-hidden="true">·</span><span>${escapeHtml(readingTime)}</span></p>`
  return `<header class="${style.header}">${breadcrumb}<div>${headerHtml}</div>${meta}</header>`
}

function buildRelatedHtml(route) {
  const related = getRelatedArticles(published, route.category, route.id)
  if (related.length === 0) return ''
  const items = related
    .map(
      ({ id, path, category }) =>
        `<li><a href="${path}" class="${style.relatedCard}"><span class="${style.relatedCategory}">${escapeHtml(translations.articles.categories[category].title)}</span><span class="${style.relatedLinkTitle}">${escapeHtml(translations.compare.links[id])}</span></a></li>`
    )
    .join('')
  return `<nav class="${style.related}" aria-label="${escapeHtml(translations.compare.related)}"><p class="${style.relatedTitle}">${escapeHtml(translations.compare.related)}</p><ul class="${style.relatedList}">${items}</ul></nav>`
}

function buildArticleBreadcrumbJsonLd(route, markdown, url) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: translations.articles.title,
        item: `${config.domain}/resources/articles/`
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: translations.articles.categories[route.category].title,
        item: `${config.domain}/resources/articles/#${route.category}`
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: markdown.match(/^# (.+)$/m)?.[1].trim() ?? translations.compare.links[route.id],
        item: url
      }
    ]
  }
}

function buildCompareArticleJsonLd(markdown, url, description, lastmod) {
  const headline = markdown.match(/^# (.+)$/m)?.[1].trim()
  const image = markdown.match(/!\[[^\]]*\]\((\/[^)]+)\)/)?.[1]

  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline,
    description,
    inLanguage: config.lang,
    url,
    mainEntityOfPage: url,
    ...(image ? { image: `${config.domain}${image}` } : {}),
    datePublished: lastmod,
    dateModified: lastmod,
    author: {
      '@type': 'Organization',
      name: 'Cherry Studio',
      url: config.domain
    },
    publisher: {
      '@type': 'Organization',
      name: config.publisherName,
      logo: {
        '@type': 'ImageObject',
        url: `${config.domain}/images/favicon.png`
      }
    }
  }
}

function writeRouteHtml(route) {
  const html = buildRouteHtml(route)

  // 英文站跑在 Cloudflare Workers 静态资源上，默认 html_handling 是 auto-trailing-slash：
  // /download/index.html 会让 /download 被 307 到 /download/，和不带斜杠的 canonical、
  // sitemap 互相矛盾，拖慢收录。写成 /download.html 后 /download 直接返回 200，
  // /download/ 反过来跳到 /download。不全局改成 drop-trailing-slash，是因为文档站
  // 的 canonical 带斜杠，那样会把文档页搞反。中文站走 nginx，保持目录 + index.html。
  if (target === 'en' && !route.path.endsWith('/')) {
    const file = join(distDir, `${route.path}.html`)
    mkdirSync(dirname(file), { recursive: true })
    writeFileSync(file, html)
    return
  }

  const dir = join(distDir, route.path)
  mkdirSync(dir, { recursive: true })
  writeFileSync(join(dir, 'index.html'), html)
}

function applyIndexTarget() {
  const indexPath = join(distDir, 'index.html')
  let html = readFileSync(indexPath, 'utf8')
  const currentUrl = `${config.domain}/`
  const socialImage = `${config.domain}/images/social-card.png`

  html = html.replace(/<html lang="[^"]*"/, `<html lang="${config.lang}"`)
  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${config.title}</title>`)
  html = replaceLinkHref(html, 'canonical', '', currentUrl)
  html = replaceLinkHref(html, 'alternate', '\\s+hreflang="zh-CN"', 'https://cherryai.com.cn/')
  html = replaceLinkHref(html, 'alternate', '\\s+hreflang="en"', 'https://cherryai.com/')
  html = replaceLinkHref(html, 'alternate', '\\s+hreflang="x-default"', currentUrl)
  html = replaceMetaContent(html, 'name', 'description', config.description)
  html = replaceMetaContent(html, 'name', 'keywords', config.keywords)
  html = replaceMetaContent(html, 'property', 'og:url', currentUrl)
  html = replaceMetaContent(html, 'property', 'og:title', config.ogTitle)
  html = replaceMetaContent(html, 'property', 'og:description', config.description)
  html = replaceMetaContent(html, 'property', 'og:image', socialImage)
  html = replaceMetaContent(html, 'property', 'og:locale', config.ogLocale)
  html = replaceMetaContent(html, 'property', 'og:locale:alternate', config.ogLocaleAlternate)
  html = replaceMetaContent(html, 'property', 'og:image:alt', config.imageAlt)
  html = replaceMetaContent(html, 'name', 'twitter:title', config.shareTitle)
  html = replaceMetaContent(html, 'name', 'twitter:description', config.description)
  html = replaceMetaContent(html, 'name', 'twitter:image', socialImage)
  html = replaceMetaContent(html, 'name', 'twitter:image:alt', config.imageAlt)
  html = replaceMetaContent(html, 'name', 'twitter:domain', config.domain.replace('https://', ''))
  html = replaceMetaContent(html, 'itemprop', 'name', config.shareTitle)
  html = replaceMetaContent(html, 'itemprop', 'description', config.description)
  html = replaceMetaContent(html, 'itemprop', 'image', socialImage)
  html = replaceMetaContent(html, 'name', 'qq:title', config.shareTitle)
  html = replaceMetaContent(html, 'name', 'qq:description', config.description)
  html = replaceMetaContent(html, 'name', 'qq:image', socialImage)
  html = html.replace(
    /<link rel="alternate" type="application\/rss\+xml" title="[^"]*" href="[^"]*" \/>/,
    `<link rel="alternate" type="application/rss+xml" title="${config.rssTitle}" href="https://cherry-rss.ocool.online/" />`
  )

  html = replaceJsonLd(html, 'Organization', (data) => ({
    ...data,
    url: config.domain,
    logo: `${config.domain}/images/favicon.png`,
    description: config.description
  }))

  html = replaceJsonLd(html, 'SoftwareApplication', (data) => ({
    ...data,
    description: config.description,
    downloadUrl: `${config.domain}/download`,
    featureList:
      target === 'zh'
        ? data.featureList
        : [
            `${PRODUCT_STATS.providers} AI providers`,
            `${PRODUCT_STATS.models} AI models`,
            'Local LLM support with Ollama and LM Studio',
            'AI chat, knowledge base, image generation, and translation',
            `${PRODUCT_STATS.assistants} built-in assistants`,
            'Cross-platform support for Windows, macOS, and Linux',
            'Free and open source'
          ]
  }))

  html = replaceJsonLd(html, 'WebSite', (data) => ({
    ...data,
    alternateName: config.websiteAlternateName,
    url: config.domain,
    description: config.description,
    publisher: {
      ...data.publisher,
      name: config.publisherName
    }
  }))

  html = html.replace(/\s*<script>\s*var _hmt[\s\S]*?hm\.src = "https:\/\/hm\.baidu\.com\/hm\.js\?449345f4fcbd338fc35a4ca7c70922d4";[\s\S]*?<\/script>/, (match) =>
    config.baiduAnalytics ? match : ''
  )

  if (target === 'en') {
    html = html.replace(/\s*<!--[\s\S]*?-->/g, '')
  }

  writeFileSync(indexPath, html)
}

function applyRobotsTarget() {
  const robots =
    target === 'en'
      ? `User-agent: *
Allow: /
Content-Signal: search=yes, ai-input=yes, use=reference

# 显式放行 AI 检索与训练爬虫
User-agent: GPTBot
Allow: /

User-agent: OAI-SearchBot
Allow: /

User-agent: ChatGPT-User
Allow: /

User-agent: ClaudeBot
Allow: /

User-agent: Claude-SearchBot
Allow: /

User-agent: Google-Extended
Allow: /

User-agent: PerplexityBot
Allow: /

Sitemap: ${config.domain}/sitemap.xml
`
      : `User-agent: *\nAllow: /\n\nSitemap: ${config.domain}/sitemap.xml\n`

  writeFileSync(join(distDir, 'robots.txt'), robots)
}

function applySitemapTarget() {
  const entries = SITEMAP[target]
    .map(
      ({ path, priority, lastmod }) => `  <url>
    <loc>${config.domain}${path === '/' ? '/' : path}</loc>${lastmod ? `\n    <lastmod>${lastmod}</lastmod>` : ''}
    <priority>${priority}</priority>
  </url>`
    )
    .join('\n')

  const extras = config.extraSitemapEntries
    .map(
      ({ url, priority }) => `  <url>
    <loc>${url}</loc>
    <priority>${priority}</priority>
  </url>`
    )
    .join('\n')

  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries}${extras ? `\n${extras}` : ''}
</urlset>
`

  writeFileSync(join(distDir, 'sitemap.xml'), sitemap)
}

const LLMS_INTRO =
  `Open-source AI desktop client for macOS, Windows and Linux. Run ${PRODUCT_STATS.models} models from ${PRODUCT_STATS.providers} providers in one app, with conversations stored locally.`

const LLMS_PAGES = ['home', 'download', 'flash', 'flash_usage', 'theme', 'articles', ...compareRoutes.map(({ key }) => key)]
const LLMS_PATH_BY_KEY = {
  home: '/',
  download: '/download',
  flash: '/subscription',
  flash_usage: '/subscription/usage',
  theme: '/theme',
  articles: '/resources/articles/',
  ...Object.fromEntries(compareRoutes.map(({ key, path }) => [key, path]))
}

const LLMS_FULL = `# Cherry Studio

Cherry Studio is a free, open-source AI desktop client for macOS, Windows and Linux,
released under the AGPL-3.0 licence.

## What it does

- AI chat and autonomous agents
- Image generation across multiple drawing models
- Inline and full-page translation
- Knowledge base built from local files and web pages
- Works with text, images, Office documents and PDFs
- ${PRODUCT_STATS.assistants} built-in assistants, no prompt engineering required

## Models and providers

- ${PRODUCT_STATS.models} models from ${PRODUCT_STATS.providers} providers, including OpenAI, Anthropic, Google, DeepSeek, Qwen and GLM
- Local models via Ollama and LM Studio
- Bring your own API keys, or subscribe to the Flash plan

## Data ownership

- Conversations are stored on the user's own machine
- Providers are reached with the user's own API keys
- Local and cloud backup, including WebDAV
- Free and open source under AGPL-3.0

## Pricing

Cherry Studio itself is free and open source.

Flash is an optional subscription at $8 per month (regular price $10) that bundles
frontier models with no separate provider accounts:

- DeepSeek V4.1 Flash 1214: input Off-peak $0.15 / Peak $0.30, output Off-peak $0.60 / Peak $1.20, monthly allowance $30
- Qwen 3.8 Flash: input $0.15, output $0.47, monthly allowance $15
- GLM 5.3 Flash: input $0.15, output $0.50, monthly allowance $15

Full pricing: https://cherryai.com/subscription

## Frequently asked questions

${translations.pricing.faq.map((item) => `Q: ${item.question}\nA: ${item.answer}`).join('\n\n')}

## Links

- Website: https://cherryai.com
- Download: https://cherryai.com/download
- Flash: https://cherryai.com/subscription
- GitHub: https://github.com/CherryHQ/cherry-studio
- Discord: https://discord.gg/wez8HtpxqQ
`

function applyLlmsTarget() {
  if (target !== 'en') return

  const pages = LLMS_PAGES.map(
    (key) =>
      `- [${translations.page_title[key]}](${config.domain}${LLMS_PATH_BY_KEY[key]}): ${translations.page_description[key]}`
  ).join('\n')

  const llms = `# Cherry Studio

> ${LLMS_INTRO}

## Pages

${pages}

## Links

- [Download](${config.domain}/download)
- [Flash](${config.domain}/subscription)
- [GitHub](https://github.com/CherryHQ/cherry-studio)
- [Discord](https://discord.gg/wez8HtpxqQ)
`

  writeFileSync(join(distDir, 'llms.txt'), llms)
  writeFileSync(join(distDir, 'llms-full.txt'), LLMS_FULL)
}

applyIndexTarget()

for (const route of ROUTES[target]) {
  writeRouteHtml(route)
}

// Keep previously shared pricing links working on static hosts as well as in the SPA.
for (const [path, key] of [
  ['/flash', target === 'zh' ? 'plus' : 'flash'],
  ['/flash/usage', target === 'zh' ? 'plus_usage' : 'flash_usage']
]) {
  const destination = path.replace('/flash', '/subscription')
  writeRouteHtml({
    path,
    key,
    canonicalPath: destination,
    redirectTo: destination,
    noindex: true,
    dropSoftwareApplication: true
  })
}

for (const route of compareRoutes.filter(({ id }) => LEGACY_COMPARE_SLUGS.has(id))) {
  writeRouteHtml({
    path: `/compare/${route.id}`,
    key: route.key,
    canonicalPath: route.path,
    redirectTo: route.path,
    noindex: true,
    chineseCounterpart: route.chineseCounterpart,
    dropSoftwareApplication: true
  })
}

// 404 页面：中英文站都输出，供静态托管直接使用
writeFileSync(join(distDir, '404.html'), buildRouteHtml(NOT_FOUND))

applyRobotsTarget()
applySitemapTarget()
applyLlmsTarget()

console.log(`Finalized ${target} static site for ${config.domain}`)
