import type { FC } from 'react'

import type { LandingLocale, LandingSlug } from '@/content/use-cases/landing'
import AiKnowledgeBaseLanding from '@/pages/resources/use-cases/ai-knowledge-base'
import AiOfficeAssistantLanding from '@/pages/resources/use-cases/ai-office-assistant'
import AiTranslationLanding from '@/pages/resources/use-cases/ai-translation'
import McpLanding from '@/pages/resources/use-cases/mcp'

// /resources/articles/<slug> 是应用场景落地页时，由 src/pages/compare 转到这里渲染
const PAGES: Record<LandingSlug, FC<{ locale: LandingLocale }>> = {
  'ai-translation': AiTranslationLanding,
  mcp: McpLanding,
  'ai-knowledge-base': AiKnowledgeBaseLanding,
  'ai-office-assistant': AiOfficeAssistantLanding
}

const UseCaseLanding: FC<{ slug: LandingSlug; locale: LandingLocale }> = ({ slug, locale }) => {
  const Page = PAGES[slug]
  return <Page locale={locale} />
}

export default UseCaseLanding
