import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { marked } from 'marked'
import type { Plugin } from 'vite'

import en from '../src/i18n/lang/en.json'
import zh from '../src/i18n/lang/zh.json'

type Locale = 'zh' | 'en'
type LegalCopy = (typeof zh)['legal']
type Product = 'studio' | 'flash' | 'enterprise'
const categories = ['studio', 'account', 'subscription'] as const
const enterpriseEditions = ['team', 'enterprise', 'flagship'] as const
type EnterpriseEdition = (typeof enterpriseEditions)[number]
type DocumentSource = { file: string; versionDate: string; pendingUpdate?: boolean; aliasSlug?: string }
type DocumentCategory =
  | { category: (typeof categories)[number]; edition?: never }
  | { category: 'enterprise_saas'; edition: EnterpriseEdition }

const sites = {
  zh: { lang: 'zh-CN', origin: 'https://cherryai.com.cn', copy: zh.legal },
  en: { lang: 'en', origin: 'https://cherryai.com', copy: en.legal }
}

const documents: Array<
  DocumentCategory & {
    legacyPath?: string
    slug: string
    product: Product | Record<Locale, Product>
    key: keyof LegalCopy['documents']
    sources: Partial<Record<Locale, DocumentSource>>
  }
> = [
  {
    legacyPath: '/terms',
    slug: 'terms',
    product: 'studio',
    category: 'account',
    key: 'terms',
    sources: {
      zh: { file: 'zh/terms.html', versionDate: '2026-12-01' },
      en: { file: 'en/terms.html', versionDate: '2026-08-25', pendingUpdate: true }
    }
  },
  {
    legacyPath: '/privacy',
    slug: 'privacy',
    product: 'studio',
    category: 'studio',
    key: 'client_privacy',
    sources: {
      zh: { file: 'zh/privacy.md', versionDate: '2026-11-26' },
      en: { file: 'en/privacy.md', versionDate: '2026-11-26' }
    }
  },
  {
    legacyPath: '/privacy/account',
    slug: 'account-privacy',
    product: 'studio',
    category: 'account',
    key: 'account_privacy',
    sources: {
      zh: { file: 'zh/account-privacy.html', versionDate: '2026-12-12' },
      en: { file: 'en/account-privacy.html', versionDate: '2026-08-25', pendingUpdate: true }
    }
  },
  {
    legacyPath: '/terms/subscription',
    slug: 'subscription-terms',
    product: { zh: 'studio', en: 'flash' },
    category: 'subscription',
    key: 'subscription',
    sources: {
      zh: { file: 'zh/subscription.html', versionDate: '2026-11-16' },
      en: { file: 'en/subscription.html', versionDate: '2026-11-16' }
    }
  },
  {
    slug: 'saas-team',
    product: 'enterprise',
    category: 'enterprise_saas',
    edition: 'team',
    key: 'saas_team',
    sources: { zh: { file: 'zh/enterprise/saas-team.html', versionDate: '2026-12-14' } }
  },
  {
    slug: 'saas-team-compliance',
    product: 'enterprise',
    category: 'enterprise_saas',
    edition: 'team',
    key: 'saas_team_compliance',
    sources: { zh: { file: 'zh/enterprise/saas-team-compliance.html', versionDate: '2026-12-14' } }
  },
  {
    legacyPath: '/terms/enterprise/saas-flagship',
    slug: 'saas-flagship',
    product: 'enterprise',
    category: 'enterprise_saas',
    edition: 'flagship',
    key: 'saas_flagship',
    sources: { zh: { file: 'zh/enterprise/saas-flagship.html', versionDate: '2026-12-14' } }
  },
  {
    legacyPath: '/terms/enterprise/saas-express',
    slug: 'saas-express',
    product: 'enterprise',
    category: 'enterprise_saas',
    edition: 'enterprise',
    key: 'saas_express',
    sources: {
      zh: { file: 'zh/enterprise/saas-express.html', versionDate: '2026-12-14', aliasSlug: 'saas-enterprise' },
      en: { file: 'en/enterprise/saas-express.html', versionDate: '2026-09-20' }
    }
  },
  {
    slug: 'saas-flagship-compliance',
    product: 'enterprise',
    category: 'enterprise_saas',
    edition: 'flagship',
    key: 'saas_flagship_compliance',
    sources: { zh: { file: 'zh/enterprise/saas-flagship-compliance.html', versionDate: '2026-12-14' } }
  },
  {
    slug: 'saas-express-compliance',
    product: 'enterprise',
    category: 'enterprise_saas',
    edition: 'enterprise',
    key: 'saas_express_compliance',
    sources: { zh: { file: 'zh/enterprise/saas-express-compliance.html', versionDate: '2026-12-14' } }
  }
]

const agreementFields = [
  ['[客户全称]', 'companyName'],
  ['[乙方名称]', 'companyName'],
  ['[Customer Legal Name]', 'companyName'],
  ['[统一社会信用代码]', 'unifiedSocialCreditCode'],
  ['[身份证件号码]', 'idNumber'],
  ['[客户邮箱]', 'email'],
  ['[Customer Address]', 'customerAddress']
] as const

const indexPath = '/legal'
const products = {
  studio: 'cherrystudio',
  flash: 'flash',
  enterprise: 'cherrystudio-enterprise'
} satisfies Record<Product, string>
const templateFile = 'legal.html'
const titleClass = 'text-balance text-3xl font-semibold tracking-tight sm:text-4xl'
const bodyClass = [
  'mt-6 text-base/7 text-zinc-800 wrap-anywhere',
  '[&_p]:my-3 [&_strong]:font-bold',
  '[&_h2]:mt-8 [&_h2]:mb-3 [&_h2]:text-xl [&_h2]:font-semibold',
  '[&_h3]:mt-6 [&_h3]:mb-2 [&_h3]:text-lg [&_h3]:font-semibold',
  '[&_hr]:my-6 [&_hr]:border-border',
  '[&_ul]:my-3 [&_ul]:list-disc [&_ol]:my-3 [&_ol]:list-decimal [&_li]:my-2 [&_ol]:ps-6 [&_ul]:ps-6 [&_li>p]:my-0',
  '[&_a]:text-primary [&_a]:underline [&_a]:underline-offset-4',
  '[&_blockquote]:my-4 [&_blockquote]:rounded-md [&_blockquote]:bg-secondary [&_blockquote]:px-4 [&_blockquote]:py-1',
  '[&_table]:w-full [&_table]:min-w-[32rem] [&_table]:text-sm [&_table]:leading-6',
  '[&_td]:border [&_th]:border [&_td]:border-border [&_th]:border-border [&_td]:p-3 [&_th]:p-3',
  '[&_td]:align-top [&_th]:bg-secondary [&_th]:text-start [&_td>p]:my-0 [&_th>p]:my-0'
].join(' ')

function escapeHtml(value: string) {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
}

function readDocument(root: string, source: DocumentSource) {
  const content = readFileSync(resolve(root, 'src/content/legal', source.file), 'utf8')
  return source.file.endsWith('.md') ? marked.parse(content, { async: false }) : content
}

function listDocuments(locale: Locale) {
  return documents.flatMap(({ legacyPath, slug, product, category, edition, key, sources }) => {
    const source = sources[locale]
    if (!source) return []
    const productKey = typeof product === 'string' ? product : product[locale]
    const productPath = `${indexPath}/${products[productKey]}`
    const redirectPaths = legacyPath ? [legacyPath] : []
    if (source.aliasSlug) redirectPaths.push(`${productPath}/${source.aliasSlug}`)
    const copy = sites[locale].copy.documents[key]
    return [{ path: `${productPath}/${slug}`, redirectPaths, category, edition, source, ...copy }]
  })
}

type LegalDocument = ReturnType<typeof listDocuments>[number]

function renderVersionDate(locale: Locale, versionDate: string) {
  const { lang, copy } = sites[locale]
  const date = new Intl.DateTimeFormat(lang, { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(versionDate))
  return `<dl class="grid grid-cols-[auto_auto] justify-end gap-x-2 text-right text-xs tabular-nums">
    <dt class="text-zinc-600">${escapeHtml(copy.version_date)}</dt>
    <dd class="font-medium text-zinc-800"><time datetime="${versionDate}">${escapeHtml(date)}</time></dd>
  </dl>`
}

function renderDocumentList(locale: Locale, items: LegalDocument[]) {
  const { copy } = sites[locale]
  const links = items.map(
    ({ path, title, description, source, category }) => `<li>
      <a href="${path}" class="grid items-center gap-y-2 rounded-sm px-3 py-3 hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 sm:grid-cols-[minmax(0,1fr)_auto] sm:gap-x-6 sm:px-4">
        <div class="min-w-0">
          <span class="font-semibold${category === 'enterprise_saas' ? ' block text-balance' : ''}">${escapeHtml(title)}</span>
          ${source.pendingUpdate ? `<span class="ms-2 text-xs text-zinc-600">${escapeHtml(copy.pending_update)}</span>` : ''}
          ${category === 'enterprise_saas' ? '' : `<span class="mt-1 block text-sm text-zinc-600">${escapeHtml(description)}</span>`}
        </div>
        ${renderVersionDate(locale, source.versionDate)}
      </a>
    </li>`
  )
  return `<ul class="divide-y divide-border rounded-md border border-border">${links.join('')}</ul>`
}

function renderIndex(template: string, locale: Locale, preview: boolean) {
  const { copy } = sites[locale]
  const entries = listDocuments(locale)

  const renderSection = (id: string, title: string, items: LegalDocument[]) => {
    if (!items.length) return ''
    return `<section id="${id}" class="mt-10">
      <h2 class="mb-3 text-xl font-semibold">${escapeHtml(title)}</h2>
      ${renderDocumentList(locale, items)}
    </section>`
  }

  const sections = categories.map((category) =>
    renderSection(
      category,
      copy.categories[category],
      entries.filter((entry) => entry.category === category)
    )
  )
  const enterpriseSections = enterpriseEditions
    .map((edition) =>
      renderSection(
        `enterprise-${edition}`,
        copy.enterprise_editions[edition],
        entries.filter((entry) => entry.edition === edition)
      )
    )
    .join('')
  const content = `<h1 class="${titleClass}">${escapeHtml(copy.index_title)}</h1>${sections.join('')}${
    enterpriseSections ? `<div id="enterprise-saas">${enterpriseSections}</div>` : ''
  }`
  return fillTemplate(template, locale, indexPath, copy.index_title, copy.index_description, content, preview)
}

function renderDocument(body: string, copy: LegalCopy) {
  let section = 0
  const clauses = body.replace(/<h2>/g, () => {
    section += 1
    return `<h2 id="section-${section}">`
  })
  // Keep wide tables within the reading column on narrow screens.
  return clauses.replace(
    /<table>[\s\S]*?<\/table>/g,
    (table) =>
      `<div class="my-4 overflow-x-auto rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4" tabindex="0" role="region" aria-label="${escapeHtml(copy.table)}">${table}</div>`
  )
}

function renderPage(root: string, template: string, locale: Locale, document: LegalDocument, preview = false) {
  const { copy } = sites[locale]
  const notice = document.source.pendingUpdate
    ? `<p class="mt-4 text-sm text-zinc-600">${escapeHtml(copy.pending_update)}</p>`
    : ''
  let body = readDocument(root, document.source)
  if (document.category === 'enterprise_saas') {
    for (const [placeholder, key] of agreementFields) {
      if (!body.includes(placeholder)) continue
      body = body.replaceAll(
        placeholder,
        `<span data-legal-field="${key}" data-placeholder="${placeholder}">${placeholder}</span>`
      )
    }
  }
  const fieldsScript = body.includes('data-legal-field=') ? '<script defer src="/legal-fields.js"></script>' : ''
  const content = `<article>
    <h1 class="${titleClass}">${escapeHtml(document.title)}</h1>
    ${notice}
    <div class="${bodyClass}">${renderDocument(body, copy)}</div>
  </article>${fieldsScript}`

  return fillTemplate(
    template,
    locale,
    document.path,
    document.title,
    document.description,
    content,
    preview || Boolean(document.source.pendingUpdate)
  )
}

function fillTemplate(
  template: string,
  locale: Locale,
  path: string,
  title: string,
  description: string,
  content: string,
  noindex: boolean
) {
  const { lang, origin } = sites[locale]
  const fields: Record<string, string> = {
    lang,
    title: escapeHtml(title),
    description: escapeHtml(description),
    canonical: `${origin}${path}`,
    robots: noindex ? 'noindex, follow' : 'index, follow',
    content
  }
  return template.replace(/\{\{([a-z]+)\}\}/g, (_, key: string) => fields[key] ?? '')
}

function outputFile(path: string, locale: Locale) {
  return locale === 'zh' ? `${path.slice(1)}/index.html` : `${path.slice(1)}.html`
}

function redirectPage(path: string) {
  // A standalone fallback also works on hosts without the dev middleware.
  return `<!doctype html><html><head><meta charset="utf-8">
    <link rel="canonical" href="${path}"><meta name="robots" content="noindex">
    <script>location.replace(${JSON.stringify(path)} + location.search + location.hash)</script>
    <meta http-equiv="refresh" content="0; url=${path}"></head><body><a href="${path}">${path}</a></body></html>`
}

export function legalPages(): Plugin {
  let root: string
  let locale: Locale

  return {
    name: 'legal-pages',
    configResolved(config) {
      root = config.root
      locale = config.env.VITE_SITE_LOCALE === 'en' ? 'en' : 'zh'
    },
    configureServer(server) {
      server.middlewares.use(async (request, response, next) => {
        const url = new URL(request.url || '/', 'http://localhost')
        const pathname = url.pathname.replace(/\/$/, '')
        const document = listDocuments(locale).find(
          ({ path, redirectPaths }) => path === pathname || redirectPaths.includes(pathname)
        )
        if (!document && pathname !== indexPath) return next()
        if (document?.redirectPaths.includes(pathname)) {
          response.writeHead(308, { Location: document.path + url.search })
          return response.end()
        }
        try {
          const template = readFileSync(resolve(root, templateFile), 'utf8')
          const page = document
            ? renderPage(root, template, locale, document, true)
            : renderIndex(template, locale, true)

          const html = await server.transformIndexHtml(pathname, page, request.url)
          response.setHeader('Content-Type', 'text/html; charset=utf-8')
          response.end(request.method === 'HEAD' ? undefined : html)
        } catch (error) {
          next(error)
        }
      })
    },
    generateBundle: {
      order: 'post',
      handler(_, bundle) {
        const template = bundle[templateFile]
        if (template?.type !== 'asset') this.error(`Missing ${templateFile} build output`)
        const html = template.source.toString()
        delete bundle[templateFile]

        const emitPage = (path: string, source: string) => {
          this.emitFile({ type: 'asset', fileName: outputFile(path, locale), source })
        }
        emitPage(indexPath, renderIndex(html, locale, false))
        for (const document of listDocuments(locale)) {
          emitPage(document.path, renderPage(root, html, locale, document))
          for (const path of document.redirectPaths) emitPage(path, redirectPage(document.path))
        }
      }
    }
  }
}
