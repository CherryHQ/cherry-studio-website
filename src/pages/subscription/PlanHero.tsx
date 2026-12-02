import { Check } from 'lucide-react'
import type { ReactNode } from 'react'

import HeroBackdrop from '@/components/website/HeroBackdrop'
import { cn } from '@/lib/utils'
import { ModelMark, PLAN_BUTTON } from './planStyles'

interface PlanHeroProps {
  title: string
  subtitle: string
  plan: string
  /** Optional pill beside the plan name, e.g. a limited-time offer. */
  badge?: string
  pricingLabel: string
  price: ReactNode
  priceNote?: ReactNode
  cta: { href: string; label: string; newTab?: boolean }
  finePrint: string
  modelsLabel: string
  models: string[]
  benefitsLabel: string
  benefits: { key: string; title: ReactNode; description: ReactNode }[]
}

/**
 * The subscription hero on the site's coral silk, like every other page: the plan lives in one frosted-glass card,
 * so the offer reads as part of the scene rather than a box pasted on top of it.
 */
export default function PlanHero(props: PlanHeroProps) {
  return (
    <section aria-labelledby="plan-title" className="site-container site-page-top pb-20 sm:pb-28">
      <HeroBackdrop className="inset-x-0 top-0 -z-10 h-[1180px] sm:h-[1240px]" fade={74} />
      <div className="on-silk mx-auto max-w-2xl text-center">
        <h1 id="plan-title" className="font-display text-5xl leading-tight sm:text-7xl">
          {props.title}
        </h1>
        <p className="mt-4 text-lg text-muted-foreground">{props.subtitle}</p>
      </div>

      <section
        aria-label={props.pricingLabel}
        className="mx-auto mt-12 max-w-[520px] rounded-[32px] bg-white/[0.13] p-8 text-white shadow-[0_40px_80px_-40px_rgb(40_8_16/0.7),inset_0_1px_0_rgb(255_255_255/0.35),inset_0_0_0_1px_rgb(255_255_255/0.18)] backdrop-blur-2xl sm:p-10">
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm font-medium text-white/80">{props.plan}</p>
          {props.badge && (
            <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-medium ring-1 ring-white/25">
              {props.badge}
            </span>
          )}
        </div>

        <div className="mt-6 flex flex-wrap items-baseline gap-x-3 gap-y-1">{props.price}</div>
        {props.priceNote && <p className="mt-3 text-xs leading-5 text-white/65">{props.priceNote}</p>}

        <a
          href={props.cta.href}
          {...(props.cta.newTab ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
          className={cn(PLAN_BUTTON, 'mt-8 flex w-full bg-white text-neutral-950 hover:bg-white/90')}>
          {props.cta.label}
        </a>
        <p className="mt-3 text-center text-xs text-white/60">{props.finePrint}</p>

        <div className="mt-8 border-t border-white/15 pt-7">
          <p className="text-xs font-medium text-white/60">{props.modelsLabel}</p>
          <ul className="mt-3 flex flex-wrap gap-2">
            {props.models.map((model) => (
              <li
                key={model}
                className="flex items-center gap-2 rounded-full bg-white/10 py-1 pr-3 pl-1 text-sm ring-1 ring-white/15">
                <ModelMark model={model} />
                {model}
              </li>
            ))}
          </ul>
          <ul aria-label={props.benefitsLabel} className="mt-7 space-y-4">
            {props.benefits.map((benefit) => (
              <li key={benefit.key} className="flex gap-3">
                <Check className="mt-0.5 size-4 shrink-0 text-white/85" aria-hidden="true" />
                <div>
                  <h2 className="text-[15px] font-semibold">{benefit.title}</h2>
                  <p className="mt-1 text-sm leading-6 text-pretty text-white/70">{benefit.description}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </section>
  )
}

/** Price, struck list price and period, as every plan card shows them. */
export function PlanPrice({
  amount,
  list,
  period,
  listLabel
}: {
  amount: string
  list: string
  period: string
  listLabel: string
}) {
  return (
    <>
      <strong className="font-display text-7xl leading-none font-normal tabular-nums">{amount}</strong>
      <span className="sr-only">{listLabel}</span>
      <del className="text-xl text-white/55 tabular-nums decoration-1">{list}</del>
      <span className="text-base text-white/70">{period}</span>
    </>
  )
}
