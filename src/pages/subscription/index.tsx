import type { FC } from 'react'

import { usePageMeta } from '@/hooks/usePageMeta'
import { isEnglishSite } from '@/utils/urls'
import ChinaPricingPage from './china'
import { useSubscriptionCopy } from './SectionHeading'
import SubscriptionLayout from './SubscriptionLayout'
import type { ModelRate } from './UsageSection'

const PRICE = { price: 8, list: 10 }
const FLASH_PLANS_URL = 'https://cloud.cherryai.com/account/plans'
const RATE_KEYS = ['input', 'output', 'cache_read', 'cache_write'] as const

interface PricingModel {
  id: string
  name: string
  input: string
  output: string
  cache_read: string
  cache_write: string
  allowance: number
  tokens: string
  free?: string[]
}

function FlashContent() {
  const { t } = useSubscriptionCopy()
  usePageMeta('flash')
  const models = (t('pricing.models', { returnObjects: true }) as PricingModel[])
    .slice()
    .sort((a, b) => b.allowance - a.allowance)
  // The international prices already include currency and time-of-day labels.
  const rates: ModelRate[] = models.flatMap((model) => {
    const periods: ModelRate['period'][] = model.input.includes(' / ') ? ['off_peak', 'peak'] : [null]
    return periods.map((period, i) => ({
      model: model.name,
      period,
      values: RATE_KEYS.map((key) => {
        if (model.free?.includes(key)) return t('pricing.table.free')
        const parts = model[key].split(' / ')
        return parts.length === 1 ? model[key] : parts[i].replace(/^(Off-peak|Peak) /i, '')
      })
    }))
  })
  return (
    <SubscriptionLayout
      offer={{
        variant: 'flash',
        price: `$${PRICE.price}`,
        list: t('pricing.list_price', { list: PRICE.list }),
        url: FLASH_PLANS_URL
      }}
      limits={models.map(({ name, allowance }) => ({ model: name, allowance: `$${allowance}` }))}
      rates={rates}
      ctaText={t('pricing.cta_body', PRICE)}
    />
  )
}

const SubscriptionPage: FC = () => {
  const { language } = useSubscriptionCopy()

  if (!isEnglishSite(language)) return <ChinaPricingPage />

  return <FlashContent />
}

export default SubscriptionPage
