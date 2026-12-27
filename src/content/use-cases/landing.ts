// 应用场景落地页：/resources/articles/<slug> 下有 src/content/use-cases/<slug>.json 时，
// 页面用落地页样式渲染，不再读 Markdown。JSON 按语言分 zh / en，某种语言没有就不在那个站点上线。
// scripts/landing-markdown.mjs 把同一份 JSON 转成 Markdown，构建时预渲染正文和结构化数据，不跑 JS 的爬虫也能读到全文。

import aiKnowledgeBase from './ai-knowledge-base.json'
import aiOfficeAssistant from './ai-office-assistant.json'
import aiTranslation from './ai-translation.json'
import mcp from './mcp.json'

export type LandingLocale = 'zh' | 'en'

export type TitleBody = { title: string; body: string }

// 每个落地页都有的部分；hero 和 showcase 里各页自己的字段由页面组件定义
export type LandingCommon = {
  h1: { lead: string; highlight: string; tail: string }
  intro: string
  steps: { title: string; items: TitleBody[] }
  screenshots: { title: string; items: { label: string; src: string; alt: string; caption: string }[] }
  features: { title: string; items: TitleBody[] }
  tips?: { title: string; items: string[] }
  faq: { title: string; items: { q: string; a: string }[] }
  more: { title: string; items: { to: string; title: string; body: string }[] }
  cta: { title: string; body: string; links: { to: string; label: string }[] }
}

const LANDINGS = {
  'ai-translation': aiTranslation,
  mcp,
  'ai-knowledge-base': aiKnowledgeBase,
  'ai-office-assistant': aiOfficeAssistant
} as const

export type LandingSlug = keyof typeof LANDINGS

export function isLandingSlug(slug: string): slug is LandingSlug {
  return slug in LANDINGS
}

export function hasLanding(locale: LandingLocale, slug: string): boolean {
  return isLandingSlug(slug) && locale in LANDINGS[slug]
}

export function getLanding<S extends LandingSlug>(slug: S): (typeof LANDINGS)[S] {
  return LANDINGS[slug]
}

// 文案里的 {name} 占位符
export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key) => (key in values ? String(values[key]) : match))
}
