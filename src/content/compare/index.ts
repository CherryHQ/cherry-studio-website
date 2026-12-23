import { hasLanding } from '@/content/use-cases/landing'
import { COMPARE_SLUGS, type CompareLocale, type CompareSlug } from './explore'

// Vite enumerates filenames without loading article bodies on the Explore listing.
const markdownPaths = new Set(Object.keys(import.meta.glob('./*/*.md', { query: '?raw' })))

export function isCompareSlug(value: string | undefined): value is CompareSlug {
  return value !== undefined && COMPARE_SLUGS.some((slug) => slug === value)
}

export function hasCompare(locale: CompareLocale, slug: CompareSlug): boolean {
  return markdownPaths.has(`./${locale}/${slug}.md`) || hasLanding(locale, slug)
}

export function publishedArticles(locale: CompareLocale): CompareSlug[] {
  return COMPARE_SLUGS.filter((slug) => hasCompare(locale, slug))
}
