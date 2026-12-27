import { ChevronDown } from 'lucide-react'
import { useState } from 'react'
import { Trans, useTranslation } from 'react-i18next'

import { cn } from '@/lib/utils'
import { ProductFAQ } from '@/pages/home-agents/ProductSections'
import { previewLink } from '@/utils/urls'

const SUPPORT_EMAIL = 'support@cherry-ai.com'
const GATEWAY_TUTORIAL_URL = 'https://cherryai.com.cn/resources/articles/cherry-plus-gateway'
const PLUS_FAQ_KEYS = ['quota', 'accounts', 'remaining', 'peak', 'cancel', 'invoice', 'refund', 'gateway'] as const

interface FaqItem {
  id: string
  question: string
  answer: string
}

export default function SubscriptionFaq({
  variant,
  compact = false,
  language,
  headingLevel: QuestionHeading = 'h3'
}: {
  variant: 'plus' | 'flash'
  compact?: boolean
  language?: string
  headingLevel?: 'h2' | 'h3'
}) {
  const { i18n } = useTranslation()
  const t = i18n.getFixedT(language ?? i18n.language)
  const items: FaqItem[] =
    variant === 'plus'
      ? PLUS_FAQ_KEYS.map((id) => ({
          id,
          question: t(`plus_page.faq.${id}.question`),
          answer: t(`plus_page.faq.${id}.answer`)
        }))
      : (t('pricing.faq', { returnObjects: true }) as Omit<FaqItem, 'id'>[]).map((item, index) => ({
          ...item,
          id: String(index)
        }))
  const [openId, setOpenId] = useState<string | null>(items[0]?.id ?? null)

  function renderAnswer(item: FaqItem) {
    const emailIndex = item.answer.indexOf(SUPPORT_EMAIL)
    const emailLink = (
      <a href={`mailto:${SUPPORT_EMAIL}`} className="break-all text-primary hover:underline">
        {SUPPORT_EMAIL}
      </a>
    )

    const tutorialLink = (
      <a
        href={GATEWAY_TUTORIAL_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="text-primary underline underline-offset-4 hover:opacity-80">
        {GATEWAY_TUTORIAL_URL}
      </a>
    )

    return variant === 'plus' ? (
      <Trans
        t={t}
        i18nKey={`plus_page.faq.${item.id}.answer`}
        components={{ email: emailLink, tutorial: tutorialLink }}
      />
    ) : emailIndex < 0 ? (
      item.answer
    ) : (
      <>
        {item.answer.slice(0, emailIndex)}
        {emailLink}
        {item.answer.slice(emailIndex + SUPPORT_EMAIL.length)}
      </>
    )
  }

  if (compact) {
    return (
      <ProductFAQ
        variant={variant}
        href={previewLink('/subscription/faq', language ?? i18n.language)}
        lines={[t('subscription_page.faq'), t('subscription_page.faqDesc'), t('subscription_page.help')]}
        items={items.map((item) => ({ ...item, answer: renderAnswer(item) }))}
      />
    )
  }

  return (
    <div className="mt-10 grid gap-4">
      {items.map((item) => {
        const isOpen = openId === item.id
        const questionId = `${variant}-question-${item.id}`
        const answerId = `${variant}-answer-${item.id}`
        return (
          <article key={item.id} className="overflow-hidden rounded-2xl border border-border bg-secondary/20">
            <QuestionHeading>
              <button
                type="button"
                id={questionId}
                aria-expanded={isOpen}
                aria-controls={answerId}
                onClick={() => setOpenId(isOpen ? null : item.id)}
                className="flex w-full cursor-pointer items-center justify-between gap-6 p-6 text-left text-base font-medium leading-6 hover:bg-secondary/60 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring motion-safe:transition-[padding,color] motion-safe:duration-350">
                {item.question}
                <ChevronDown
                  aria-hidden="true"
                  className={cn(
                    'size-5 shrink-0 text-muted-foreground motion-safe:transition-transform',
                    isOpen && 'rotate-180'
                  )}
                />
              </button>
            </QuestionHeading>
            <div
              id={answerId}
              role="region"
              aria-labelledby={questionId}
              aria-hidden={!isOpen}
              className={cn(
                'grid motion-safe:transition-[grid-template-rows,opacity,visibility] motion-safe:duration-350 motion-safe:ease-in-out',
                isOpen ? 'visible grid-rows-[1fr] opacity-100' : 'invisible grid-rows-[0fr] opacity-0'
              )}>
              <div className="min-h-0 overflow-hidden">
                <p className="border-t border-border px-6 pb-6 pt-4 text-sm leading-6 text-muted-foreground">
                  {renderAnswer(item)}
                </p>
              </div>
            </div>
          </article>
        )
      })}
    </div>
  )
}
