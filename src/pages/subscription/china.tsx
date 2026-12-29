import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'

import PageParticles from '@/components/website/PageParticles'
import { usePageMeta } from '@/hooks/usePageMeta'
import { useSiteDark } from '@/hooks/useSiteDark'
import { cn } from '@/lib/utils'
import { productTheme, productWidth } from '@/pages/home-agents/productStyles'
import { useSubscriptionCopy } from './SectionHeading'
import SubscriptionLayout from './SubscriptionLayout'
import UsageSection, { type ModelRate } from './UsageSection'

const SUBSCRIPTION_URL = 'https://cloud.cherryai.com.cn/account/plans'
const monthlyPrice = '¥19.9'
const firstMonthPrice = '¥9.9'
const deepSeekLimits = [{ model: 'DeepSeek V4.1 Flash 1214', amount: 100 }]
const usageLimits = [
  ...deepSeekLimits,
  { model: 'GLM 5.3 Flash', amount: 30 },
  { model: 'Qwen 3.8 Flash', amount: 30 }
].sort((a, b) => b.amount - a.amount)
const modelOrder = usageLimits.map(({ model }) => model)
const rates = [
  ...deepSeekLimits.flatMap(({ model }) => [
    { model, period: 'off_peak' as const, input: '1.00', output: '4.00', read: '0.02', write: null },
    { model, period: 'peak' as const, input: '2.00', output: '8.00', read: '0.04', write: null }
  ]),
  { model: 'Qwen 3.8 Flash', period: null, input: '0.80', output: '2.70', read: '0.10', write: '1.25' },
  { model: 'GLM 5.3 Flash', period: null, input: '0.80', output: '2.80', read: '0.23', write: null }
].sort((a, b) => modelOrder.indexOf(a.model) - modelOrder.indexOf(b.model))

function usePlusUsage() {
  const { t } = useSubscriptionCopy()
  const rows: ModelRate[] = rates.map((rate) => ({
    model: rate.model,
    period: rate.period,
    values: [rate.input, rate.output, rate.read, rate.write].map((cost) =>
      cost ? `¥${cost}` : t('plus_page.rates.free')
    )
  }))
  return { limits: usageLimits.map(({ model, amount }) => ({ model, allowance: `¥${amount}` })), rates: rows }
}

export default function ChinaPricingPage() {
  const { t } = useSubscriptionCopy()
  const usage = usePlusUsage()
  usePageMeta('plus')
  return (
    <SubscriptionLayout
      offer={{ variant: 'plus', price: monthlyPrice, firstMonthPrice, url: SUBSCRIPTION_URL }}
      {...usage}
      ctaText={t('plus_page.cta.description', { price: firstMonthPrice, list: monthlyPrice })}
    />
  )
}

export function PlusUsagePage() {
  const { t } = useTranslation()
  const dark = useSiteDark()
  const usage = usePlusUsage()
  usePageMeta('plusUsage')
  return (
    <main data-dark={dark} className={cn(productTheme(dark), 'relative isolate min-h-dvh pt-28 pb-20')}>
      <PageParticles reading />
      <div className={productWidth}>
        <Link className="text-sm hover:underline" to="/subscription">
          ← {t('faq_page.back')}
        </Link>
        <h1 className="mt-6 text-3xl font-semibold">{t('page_title.plus_usage')}</h1>
        <p className="mt-4 text-muted-foreground">{t('plus_page.usage.note')}</p>
      </div>
      <UsageSection plus standalone {...usage} />
      <div className={cn(productWidth, 'grid gap-6')}>
        {['remaining', 'quota', 'cancel'].map((key) => (
          <section key={key}>
            <h2 className="text-xl font-medium">{t(`plus_page.faq.${key}.question`)}</h2>
            <p className="mt-2 text-muted-foreground">{t(`plus_page.faq.${key}.answer`)}</p>
          </section>
        ))}
        <Link to="/subscription/faq" className="w-fit hover:underline">
          {t('subscription_page.help')} →
        </Link>
      </div>
    </main>
  )
}
