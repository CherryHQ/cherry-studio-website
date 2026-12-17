import { useTranslation } from 'react-i18next'

import { useProductLanguage } from '@/pages/home-agents/ProductLayout'
import { Heading } from '@/pages/home-agents/ProductSections'

export const content = 'mx-auto w-[90%] max-w-[1280px] md:w-[85%]'

export function useSubscriptionCopy() {
  const { i18n } = useTranslation()
  const language = useProductLanguage()
  return { language, t: i18n.getFixedT(language) }
}

export default function SectionHeading({
  label,
  title,
  description
}: {
  label: string
  title: string
  description: string
}) {
  return <Heading tag={label.toUpperCase()} lines={[title, description]} />
}
