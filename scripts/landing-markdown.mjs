// 把应用场景落地页的 JSON（src/content/use-cases/<slug>.json）转成和文章一样的 Markdown，
// finalize-static-site.mjs 用它预渲染正文、生成 Article / FAQPage / BreadcrumbList 结构化数据和阅读时长。
// 页面上的可视化（演示动画、对比滑块等）只是同一份内容的展示方式，这里输出的是全部文字内容。

import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

export const LANDING_DIR = join(process.cwd(), 'src/content/use-cases')

export function readLanding(slug) {
  const file = join(LANDING_DIR, `${slug}.json`)
  return existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : undefined
}

export function landingMarkdown(slug, locale) {
  const copy = readLanding(slug)?.[locale]
  if (!copy) return undefined

  const colon = locale === 'zh' ? '：' : ': '
  const pair = (title, body) => `**${title}**${colon}${body}`
  const lines = [`# ${copy.h1.lead}${copy.h1.highlight}${copy.h1.tail.replace(/\n/g, '')}`, '', copy.intro, '']
  const section = (title, body) => lines.push(`## ${title}`, '', ...body, '')

  const hero = copy.hero
  if (hero.modes) section(hero.modesTitle, hero.modes.map(({ label, situation, how }) => `- ${pair(label, `${situation}${locale === 'zh' ? '。' : '. '}${how}`)}`))
  if (hero.examples) section(hero.examplesTitle, hero.examples.map(({ label, body }) => `- ${pair(label, body)}`))
  if (hero.questions)
    section(
      hero.questionsTitle,
      hero.questions.flatMap(({ question, answer }) => [`- ${pair(question, answer.replace(/\[\d+\]/g, ''))}`])
    )
  if (hero.tasks) section(hero.tasksTitle, hero.tasks.map(({ label, prompt }) => `- ${pair(label, prompt)}`))

  section(
    copy.steps.title,
    copy.steps.items.map(({ title, body }, index) => `${index + 1}. ${pair(title, body)}`)
  )

  // 展示区在页面上没有出现时（AI 知识库页没有这一节；AI 翻译页只用它给 PDF 演示提供文档名，不写 hint），，这里也不输出
  const showcase = copy.showcase
  if (showcase?.hint)
    section(showcase.title, [
      `${showcase.hint}${locale === 'zh' ? '。' : '.'}`,
      '',
      ...showcase.items.map((item) =>
        item.give ? `- ${pair(item.title, `${item.give} → ${item.get}`)}` : `- ${pair(item.title, item.body)}`
      )
    ])

  section(
    copy.screenshots.title,
    copy.screenshots.items.flatMap(({ src, alt, caption }) => [`![${alt}](${src})`, '', caption, ''])
  )
  section(copy.features.title, copy.features.items.map(({ title, body }) => `- ${pair(title, body)}`))
  if (copy.tips) section(copy.tips.title, copy.tips.items.map((item) => `- ${item}`))

  lines.push(
    `> **${copy.cta.title}**`,
    '>',
    `> ${copy.cta.body}`,
    '>',
    `> ${[{ to: '/download', label: locale === 'zh' ? '立即免费下载 →' : 'Download free →' }, ...copy.cta.links].map(({ to, label }) => `[${label}](${to})`).join(' · ')}`,
    ''
  )

  // 标题必须是「常见问题」或「FAQ」，finalize 靠它抽取 FAQPage 结构化数据
  section(copy.faq.title, copy.faq.items.flatMap(({ q, a }) => [`### ${q}`, '', a, '']))
  return lines.join('\n')
}

// 独立页面（catalog.json 的 pages）的正文。AI PPT 页的文案是 TypeScript（里面有函数），
// 构建用的 Node 24 能直接去掉类型导入它；新的独立页面在这里加一个分支即可
const { AI_PPT_COPY } = await import('../src/content/use-cases/ai-ppt.ts')

export function pageMarkdown(id, locale) {
  if (id !== 'ai-ppt') return undefined
  const copy = AI_PPT_COPY[locale]
  const colon = locale === 'zh' ? '：' : ': '
  const pair = (title, body) => `**${title}**${colon}${body}`
  const lines = [`# ${copy.h1Lead} PPT`, '', copy.intro, '']
  const section = (title, body) => lines.push(`## ${title}`, '', ...body, '')

  section(
    copy.stepsTitle,
    copy.steps.map(({ title, body }, index) => `${index + 1}. ${pair(title, body)}`)
  )
  section(copy.deckTitle, [
    `${copy.deckHint}${locale === 'zh' ? '。' : '.'}`,
    '',
    ...copy.templates.map(({ label, style, styleHint, prompt }) =>
      `- ${pair(`${label} · ${style}`, copy.card.withStyle(prompt, styleHint))}`
    )
  ])
  section(locale === 'zh' ? '真实界面' : 'The real app', [
    `![${copy.screenshot.alt}](${copy.screenshot.src})`,
    '',
    copy.screenshot.caption
  ])
  section(copy.featuresTitle, copy.features.map(({ title, body }) => `- ${pair(title, body)}`))
  lines.push(
    `> **${copy.cta.title}**`,
    '>',
    `> ${copy.cta.body}`,
    '>',
    `> [${copy.cta.button} →](/download)`,
    ''
  )
  section(copy.faqTitle, copy.faq.flatMap(({ q, a }) => [`### ${q}`, '', a, '']))
  return lines.join('\n')
}
