import { useMemo } from 'react'

import { type CompareSlug, hasCompare } from '@/content/compare'
import { usePageMeta } from '@/hooks/usePageMeta'

// Keep article content and its locale checks out of the shared page metadata hook.
export function useArticleMeta(slug: CompareSlug) {
  const meta = useMemo(
    () => ({
      path: `/resources/articles/${slug}`,
      translationKey: `compare_${slug.replace(/-/g, '_')}`,
      chineseCounterpart: hasCompare('zh', slug),
      englishCounterpart: hasCompare('en', slug)
    }),
    [slug]
  )
  usePageMeta(meta)
}
