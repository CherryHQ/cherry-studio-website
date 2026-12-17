import { useLayoutEffect } from 'react'

import supportIcon from '@/assets/images/icons/subscription/support.svg'
import SubscriptionFaq from '@/components/website/SubscriptionFaq'
import { cn } from '@/lib/utils'
import { PaperNavigation } from '@/pages/home-agents/PaperNavigation'
import { ProductFooter, productTheme, useProductSettings } from '@/pages/home-agents/ProductLayout'
import { ctaPill, ProductBanner, productContent } from '@/pages/home-agents/ProductSections'
import PlanChoices, { type Offer, Subscribe } from './PlanChoices'
import { useSubscriptionCopy } from './SectionHeading'
import UsageSection, { type UsageProps } from './UsageSection'

interface Props extends UsageProps {
  offer: Offer
  ctaText: string
}

export default function SubscriptionLayout({ offer, limits, rates, ctaText }: Props) {
  const { c, language, dark, zh, toggle } = useProductSettings()
  const { t } = useSubscriptionCopy()
  const plus = offer.variant === 'plus'
  const mainId = `${offer.variant}-main`

  useLayoutEffect(() => {
    const id = window.location.hash.slice(1)
    if (id) document.getElementById(id)?.scrollIntoView({ behavior: 'instant' })
  }, [])

  return (
    <div lang={language} data-zh={zh} data-dark={dark} className={productTheme(dark)}>
      <PaperNavigation mainId={mainId} language={language} c={c} dark={dark} toggle={toggle} />
      <main id={mainId} tabIndex={-1}>
        <PlanChoices offer={offer} zh={zh} dark={dark} />
        <UsageSection limits={limits} rates={rates} plus={plus} />
        <div className={productContent}>
          <SubscriptionFaq variant={offer.variant} compact language={language} />
        </div>
        <ProductBanner title={t(plus ? 'plus_page.cta.title' : 'pricing.cta_title')} description={ctaText}>
          <Subscribe offer={offer} closing />
          <a href="mailto:support@cherry-ai.com" className={cn(ctaPill, 'border border-[#34353b] bg-[#1d1e23]')}>
            <img src={supportIcon} alt="" className="size-[1.1em]" />
            {t('plus_page.support.open')}
          </a>
        </ProductBanner>
      </main>
      <ProductFooter language={language} c={c} />
    </div>
  )
}
