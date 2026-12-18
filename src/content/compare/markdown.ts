import { marked } from 'marked'

import type { CompareLocale } from './explore'

// 中文按每分钟 400 字、英文按每分钟 220 词估算
export function getReadingMinutes(locale: CompareLocale, markdown: string): number {
  const text = markdown.replace(/!\[[^\]]*\]\([^)]*\)/g, '').replace(/\]\([^)]*\)/g, ']')
  const units = locale === 'zh' ? (text.match(/[\u4e00-\u9fff]/g) ?? []).length : text.split(/\s+/).length
  return Math.max(1, Math.round(units / (locale === 'zh' ? 400 : 220)))
}

// Keep wide tables scrollable and separate the title and intro from the first section.
export function renderArticle(markdown: string): { header: string; body: string } {
  const html = marked
    .parse(markdown, { async: false })
    .replace(/<table>/g, '<div class="overflow-x-auto"><table>')
    .replace(/<\/table>/g, '</table></div>')
  const index = html.indexOf('<h2')
  return index === -1 ? { header: '', body: html } : { header: html.slice(0, index), body: html.slice(index) }
}
