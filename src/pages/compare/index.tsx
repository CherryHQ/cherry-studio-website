import { type FC, lazy, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, Navigate, useLocation, useParams } from 'react-router-dom'

import PageParticles from '@/components/website/PageParticles'
import { isCompareSlug, publishedArticles } from '@/content/compare'
import style from '@/content/compare/article-style.json'
import {
  type CompareLocale,
  type CompareSlug,
  formatArticleDate,
  getArticle,
  getRelatedArticles
} from '@/content/compare/explore'
import { getReadingMinutes, renderArticle } from '@/content/compare/markdown'
import { hasLanding, isLandingSlug } from '@/content/use-cases/landing'
import { useArticleMeta } from '@/hooks/useArticleMeta'
import { cn } from '@/lib/utils'
import { productWidth } from '@/pages/home-agents/productStyles'
import UseCaseLanding from '@/pages/resources/use-cases/landing'

const files = import.meta.glob<string>('/src/content/compare/*/*.md', { query: '?raw', import: 'default', eager: true })
const NotFoundPage = lazy(() => import('@/pages/not-found'))

const CompareArticle: FC<{ slug: CompareSlug; locale: CompareLocale; markdown: string }> = ({
  slug,
  locale,
  markdown
}) => {
  const { t } = useTranslation()
  useArticleMeta(slug)

  const { header, body } = useMemo(() => renderArticle(markdown), [markdown])
  const { category, lastmod } = getArticle(slug)
  const related = getRelatedArticles(publishedArticles(locale), category, slug)

  return (
    <div className="relative isolate bg-background min-h-screen">
      <PageParticles reading />
      <article className={cn(productWidth, style.article)}>
        {/* 结构和 finalize-static-site.mjs 生成的静态 HTML、BreadcrumbList 结构化数据保持一致 */}
        <header className={style.header}>
          <nav aria-label={t('articles.breadcrumb')}>
            <ol className={style.breadcrumb}>
              <li>
                <Link to="/resources/articles/" className={style.breadcrumbLink}>
                  {t('articles.title')}
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li>
                <Link to={`/resources/articles/#${category}`} className={style.breadcrumbCategory}>
                  {t(`articles.categories.${category}.title`)}
                </Link>
              </li>
            </ol>
          </nav>
          {/* 正文来自仓库内的 Markdown，不含用户输入 */}
          <div dangerouslySetInnerHTML={{ __html: header }} />
          <p className={style.meta}>
            <time dateTime={lastmod}>{t('articles.updated', { date: formatArticleDate(locale, lastmod) })}</time>
            <span aria-hidden="true">·</span>
            <span>{t('articles.reading_time', { count: getReadingMinutes(locale, markdown) })}</span>
          </p>
        </header>
        <div className={style.body} dangerouslySetInnerHTML={{ __html: body }} />

        {related.length > 0 && (
          <nav className={style.related} aria-label={t('compare.related')}>
            <p className={style.relatedTitle}>{t('compare.related')}</p>
            <ul className={style.relatedList}>
              {related.map(({ id, path, category }) => (
                <li key={id}>
                  <Link to={path} className={style.relatedCard}>
                    <span className={style.relatedCategory}>{t(`articles.categories.${category}.title`)}</span>
                    <span className={style.relatedLinkTitle}>{t(`compare.links.${id}`)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </article>
    </div>
  )
}

const ComparePage: FC = () => {
  const { slug } = useParams()
  const { i18n } = useTranslation()
  const locale: CompareLocale = (i18n.resolvedLanguage || i18n.language).startsWith('en') ? 'en' : 'zh'
  if (slug && isLandingSlug(slug) && hasLanding(locale, slug))
    return <UseCaseLanding key={slug} slug={slug} locale={locale} />

  if (!isCompareSlug(slug)) return <NotFoundPage />
  const markdown = files[`/src/content/compare/${locale}/${slug}.md`]
  if (!markdown) return <NotFoundPage />

  return <CompareArticle key={slug} slug={slug} locale={locale} markdown={markdown} />
}

export default ComparePage

export function LegacyCompareRedirect() {
  const { slug } = useParams()
  const { search, hash } = useLocation()
  if (!isCompareSlug(slug)) return <NotFoundPage />
  return <Navigate replace to={`/resources/articles/${slug}${search}${hash}`} />
}
