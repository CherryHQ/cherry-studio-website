import { marked } from 'marked'

import { hasLanding } from '@/content/use-cases/landing'
import catalog from './catalog.json'

// 文章正文：每种语言一个 Markdown 文件，文件名就是 URL slug（/resources/articles/<slug>）。
// scripts/finalize-static-site.mjs 读取同一批文件和 catalog.json 生成静态 HTML、sitemap 和结构化数据，
// 所以新增或删除页面只需要改这里的列表、catalog.json 和对应的 Markdown 文件。

export const COMPARE_SLUGS = [
  'manus',
  'chatgpt-desktop-app',
  'lm-studio',
  'chatbox',
  'claude-code',
  'claude-desktop-app',
  'workbuddy',
  'deepseek-local',
  'deepseek-api',
  'kimi-api',
  'remote-control-from-phone',
  'ai-translation',
  'mcp',
  'ai-knowledge-base',
  'ai-office-assistant'
] as const

export type CompareSlug = (typeof COMPARE_SLUGS)[number]
export type CompareLocale = 'en' | 'zh'
export type ArticleCategory = 'compare' | 'tutorials' | 'use-cases'

export const ARTICLE_CATEGORIES = catalog.categories as ArticleCategory[]

const files = import.meta.glob<string>('./*/*.md', { query: '?raw', import: 'default', eager: true })

export function isCompareSlug(value: string | undefined): value is CompareSlug {
  return COMPARE_SLUGS.includes(value as CompareSlug)
}

export function getCompareMarkdown(locale: CompareLocale, slug: CompareSlug): string | undefined {
  return files[`./${locale}/${slug}.md`]
}

// 文章有 Markdown 正文，或者是 src/content/use-cases 下的应用场景落地页
export function hasCompare(locale: CompareLocale, slug: CompareSlug): boolean {
  return getCompareMarkdown(locale, slug) !== undefined || hasLanding(locale, slug)
}

type ArticleMeta = { category: ArticleCategory; lastmod: string }

export function getArticleCategory(slug: CompareSlug): ArticleCategory {
  return (catalog.articles as Record<string, ArticleMeta>)[slug].category
}

export function getArticleLastmod(slug: CompareSlug): string {
  return (catalog.articles as Record<string, ArticleMeta>)[slug].lastmod
}

// 以下三个函数在 finalize-static-site.mjs 里有同样的实现，改这里时两边一起改
export function formatArticleDate(locale: CompareLocale, date: string): string {
  return new Intl.DateTimeFormat(locale === 'zh' ? 'zh-CN' : 'en-US', { dateStyle: 'long', timeZone: 'UTC' }).format(
    new Date(`${date}T00:00:00Z`)
  )
}

// 中文按每分钟 400 字、英文按每分钟 220 词估算
export function getReadingMinutes(locale: CompareLocale, markdown: string): number {
  const text = markdown.replace(/!\[[^\]]*\]\([^)]*\)/g, '').replace(/\]\([^)]*\)/g, ']')
  const units = locale === 'zh' ? (text.match(/[\u4e00-\u9fff]/g) ?? []).length : text.split(/\s+/).length
  return Math.max(1, Math.round(units / (locale === 'zh' ? 400 : 220)))
}

// 在第一个 h2 处拆开：H1 和导语放进文章头部，其余是正文
export function splitArticleHtml(html: string): { header: string; body: string } {
  const index = html.indexOf('<h2')
  return index === -1 ? { header: '', body: html } : { header: html.slice(0, index), body: html.slice(index) }
}

// 相关文章：同分类在前，其他分类补足，让每篇文章都链到不同类型的内容
export function getRelatedArticles(locale: CompareLocale, slug: CompareSlug, limit = 6): CompareSlug[] {
  const others = COMPARE_SLUGS.filter((other) => other !== slug && hasCompare(locale, other))
  const category = getArticleCategory(slug)
  return [
    ...others.filter((other) => getArticleCategory(other) === category),
    ...others.filter((other) => getArticleCategory(other) !== category)
  ].slice(0, limit)
}

// marked 输出的表格外面包一层可横向滚动的容器，窄屏上不撑破页面。
// finalize-static-site.mjs 里有同样的处理，改这里时两边一起改。
export function renderCompareMarkdown(markdown: string): string {
  const html = marked.parse(markdown, { async: false })
  return html.replace(/<table>/g, '<div class="overflow-x-auto"><table>').replace(/<\/table>/g, '</table></div>')
}
