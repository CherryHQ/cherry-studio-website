import { useMemo } from 'react'

import { hasCompare } from '@/content/compare'
import { type CompareSlug, getArticle } from '@/content/compare/explore'
import { usePageMeta } from '@/hooks/usePageMeta'

// Keep article content and its locale checks out of the shared page metadata hook.
export function useArticleMeta(slug: CompareSlug) {
  const meta = useMemo(() => {
    const { path, key } = getArticle(slug)
    return {
      path,
      translationKey: key,
      chineseCounterpart: hasCompare('zh', slug),
      englishCounterpart: hasCompare('en', slug)
    }
  }, [slug])
  usePageMeta(meta)
}
