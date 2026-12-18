import { type FC, lazy } from 'react'

import type { LandingLocale, LandingSlug } from '@/content/use-cases/landing'

// /resources/articles/<slug> 是应用场景落地页时，由 src/pages/compare 转到这里渲染
const PAGES: Record<LandingSlug, FC<{ locale: LandingLocale }>> = {
  'ai-translation': lazy(() => import('@/pages/resources/use-cases/ai-translation')),
  mcp: lazy(() => import('@/pages/resources/use-cases/mcp')),
  'ai-knowledge-base': lazy(() => import('@/pages/resources/use-cases/ai-knowledge-base')),
  'ai-office-assistant': lazy(() => import('@/pages/resources/use-cases/ai-office-assistant'))
}

const UseCaseLanding: FC<{ slug: LandingSlug; locale: LandingLocale }> = ({ slug, locale }) => {
  const Page = PAGES[slug]
  return <Page locale={locale} />
}

export default UseCaseLanding
