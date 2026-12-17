import { Zap } from 'lucide-react'
import { useLayoutEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'

import badgeIcon from '@/assets/images/icons/subscription/badge.svg'
import checkIcon from '@/assets/images/icons/subscription/check.svg'
import compareIcon from '@/assets/images/icons/subscription/compare.svg'
import enterpriseIcon from '@/assets/images/icons/subscription/enterprise.svg'
import enterpriseArrowIcon from '@/assets/images/icons/subscription/enterprise-arrow.svg'
import freeIcon from '@/assets/images/icons/subscription/free.svg'
import plusIcon from '@/assets/images/icons/subscription/plus.svg'
import subscribeIcon from '@/assets/images/icons/subscription/subscribe.svg'
import { cn } from '@/lib/utils'
import ParticleFlow from '@/pages/home-agents/ParticleFlow'
import { pill, primary, productHeadline } from '@/pages/home-agents/ProductLayout'
import { ctaPill, invert, linkLabel, productContent, productLink, section } from '@/pages/home-agents/ProductSections'
import { getEnterprisePortalUrl, trackEnterpriseNavigation } from '@/utils/analytics'
import { previewLink } from '@/utils/urls'
import { isRemoteControlBenefitEnabled, type SubscriptionPlanKey } from './RemoteControlBenefit'
import SectionHeading, { useSubscriptionCopy } from './SectionHeading'

export interface Offer {
  variant: SubscriptionPlanKey
  url: string
  price: string
  firstMonthPrice?: string
  list?: string
}

const button = cn(
  pill,
  'h-[min(3.23vw,62px)] text-[clamp(14px,.94vw,18px)] focus-visible:outline-2 focus-visible:outline-offset-4'
)
const secondary = cn(button, 'bg-[var(--tint)]')
const muted = 'text-[var(--sub)]'

export function Subscribe({ offer, closing = false }: { offer: Offer; closing?: boolean }) {
  const { t } = useSubscriptionCopy()
  return (
    <a
      className={closing ? cn(ctaPill, 'bg-white text-[#15161a]') : cn(button, primary)}
      href={offer.url}
      target="_blank"
      rel="noopener noreferrer">
      <img src={closing ? subscribeIcon : badgeIcon} alt="" className={cn('size-[1.1em]', !closing && invert)} />
      {t(offer.variant === 'plus' ? 'plus_page.subscribe' : 'pricing.subscribe')}
    </a>
  )
}

function Comparison({ names }: { names: string[] }) {
  const { t } = useSubscriptionCopy()
  const rows = t('subscription_page.comparison', { returnObjects: true }) as string[]
  return (
    <div className={cn(productContent, section, 'pt-4')}>
      <SectionHeading
        label={t('subscription_page.compareLabel')}
        title={t('subscription_page.compareTitle')}
        description={t('subscription_page.compareDesc')}
      />
      <table className="w-full table-fixed overflow-hidden rounded-[clamp(14px,1.1vw,21px)] text-left text-[clamp(14px,.89vw,17px)] leading-[1.6] max-md:block">
        <thead className="bg-[var(--tint)] max-md:sr-only">
          <tr>
            {[t('subscription_page.item'), ...names].map((name) => (
              <th key={name} scope="col" className="px-[1em] py-[1em] font-semibold md:w-1/4">
                {name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="max-md:block">
          {rows.map((label, i) => (
            <tr
              key={label}
              className="border-b border-[var(--edge)] transition-colors hover:bg-[var(--panel)] max-md:grid max-md:pb-3">
              <th scope="row" className="px-[1em] py-[.95em] font-medium max-md:rounded-lg max-md:bg-[var(--tint)]">
                {label}
              </th>
              {names.map((name, j) => (
                <td
                  key={name}
                  className={cn(
                    'px-[1em] max-md:flex max-md:justify-between max-md:gap-4 max-md:py-2 max-md:text-right',
                    j !== 1 && muted
                  )}>
                  <span aria-hidden className="shrink-0 md:hidden">
                    {name}
                  </span>
                  {t(`subscription_page.values.${j}.${i}`)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default function PlanChoices({ offer, zh, dark }: { offer: Offer; zh: boolean; dark: boolean }) {
  const { t, language } = useSubscriptionCopy()
  const { hash, search } = useLocation()
  const [expanded, setExpanded] = useState(hash === '#plan-comparison')
  useLayoutEffect(() => {
    setExpanded(hash === '#plan-comparison')
  }, [hash])

  const remote = isRemoteControlBenefitEnabled(offer.variant, search)
  const names = [
    t('subscription_page.free'),
    t(`subscription_page.${offer.variant}.plan`),
    t('subscription_page.company')
  ]
  const notes = [
    t('subscription_page.meta.0'),
    offer.firstMonthPrice
      ? t('plus_page.offer.renewal', { list: offer.price })
      : t(offer.variant === 'plus' ? 'plus_page.fine_print' : 'pricing.cancel_note'),
    t('subscription_page.meta.1')
  ]
  const prices = [
    offer.variant === 'plus' ? '¥0' : '$0',
    offer.firstMonthPrice ?? offer.price,
    t('subscription_page.quote')
  ]
  return (
    <>
      <section
        className="relative isolate overflow-clip pt-[clamp(48px,5.21vw,100px)] pb-[clamp(16px,2.34vw,45px)]"
        aria-labelledby="plan-title">
        <ParticleFlow dark={dark} className="h-[clamp(260px,24vw,450px)] max-md:opacity-65" />
        <div className={productContent}>
          <div className="text-center text-balance">
            <h1 id="plan-title" className={cn(productHeadline(zh), 'text-[var(--ink)]')}>
              {t('subscription_page.title')}
            </h1>
            <p
              className={cn(
                muted,
                'mx-auto mt-[clamp(12px,1vw,19px)] max-w-[48em] text-[clamp(15px,1vw,19px)] leading-[1.74]'
              )}>
              {t('subscription_page.sub', { plan: names[1] })}
            </p>
          </div>
          <div className="mx-auto mt-[clamp(40px,4.8vw,92px)] grid max-w-[530px] gap-[clamp(16px,1.15vw,22px)] lg:max-w-none lg:grid-cols-3 lg:grid-rows-[repeat(6,auto)_1fr] lg:gap-y-0">
            {[freeIcon, plusIcon, enterpriseIcon].map((icon, j) => {
              const paid = j === 1
              const promo = paid && offer.firstMonthPrice
              const included = t(`subscription_page.features.${j}`, { returnObjects: true }) as [string, string][]
              const features =
                paid && remote
                  ? [...included, t('subscription_page.remoteControl', { returnObjects: true }) as [string, string]]
                  : included
              return (
                <article
                  key={names[j]}
                  className={cn(
                    'relative min-w-0 overflow-clip rounded-[clamp(20px,1.67vw,32px)] bg-[var(--paper)] px-[clamp(18px,1.6vw,31px)] py-[clamp(22px,1.77vw,34px)] text-[clamp(14px,.89vw,17px)] text-[var(--ink)] ring-1 ring-inset ring-[var(--edge)] lg:row-span-7 lg:grid lg:grid-rows-subgrid',
                    paid &&
                      'bg-[linear-gradient(160deg,#e7e8ff_3%,#f3f5ff_26%,white_50%,#fbfbff)] shadow-[0_12px_46px_#1c172b14] ring-[#d3d6e6] max-lg:order-first lg:-my-[1em] lg:pt-[calc(clamp(22px,1.77vw,34px)+1em)] group-data-[dark=true]/site:bg-[linear-gradient(160deg,#323148,#18181b)] group-data-[dark=true]/site:ring-white/25'
                  )}>
                  {paid && (
                    <span className="absolute inset-x-0 top-0 h-1 bg-linear-to-r from-[#aecdfb] via-[#b9aaff] via-[57%] to-[#f4c6d8]" />
                  )}
                  <div className="flex min-h-[2.3em] flex-wrap items-center justify-between gap-1">
                    <h2 className="flex items-center gap-[.45em] text-[clamp(18px,1.31vw,25px)] leading-[1.48] font-semibold">
                      <img src={icon} alt="" className={cn(invert, 'size-[1em]')} />
                      {names[j]}
                    </h2>
                    {paid && (
                      <span
                        className={cn(
                          muted,
                          'rounded-full bg-white/75 px-[.85em] text-center text-[clamp(11px,.7vw,13px)] leading-[2.1] font-medium group-data-[dark=true]/site:bg-white/10'
                        )}>
                        {t('subscription_page.chip')}
                      </span>
                    )}
                  </div>
                  <p className={cn(muted, 'pt-[.45em] leading-[1.6]')}>{t(`subscription_page.desc.${j}`)}</p>
                  <p className="flex min-h-[5.8em] flex-wrap items-baseline gap-x-2 pt-[1.1em] pb-[.5em]">
                    {promo && <span className="text-base font-medium">{t('plus_page.offer.first_month')}</span>}
                    <strong
                      className={cn(
                        'font-medium leading-[1.3] tracking-[-.02em]',
                        j === 2 ? 'text-[clamp(28px,2.1vw,40px)]' : 'text-[clamp(40px,3.1vw,60px)]'
                      )}>
                      {prices[j]}
                    </strong>
                    {paid && offer.list && <del className={cn(muted, 'text-[1.2em]')}>{offer.list}</del>}
                    {j < 2 && !promo && (
                      <span className={cn(muted, 'text-[.94em]')}>{t('subscription_page.monthly')}</span>
                    )}
                    {promo && (
                      <span className="ml-1 inline-flex items-center gap-1 self-center rounded-full bg-[#ffe5e7] px-2.5 py-1 text-xs font-semibold whitespace-nowrap text-[#b62843] ring-1 ring-inset ring-[#eb536a]/15 group-data-[dark=true]/site:bg-[#ff657e]/15 group-data-[dark=true]/site:text-[#ff9eaa]">
                        <Zap aria-hidden="true" className="size-3.5 fill-current" />
                        {t('plus_page.offer.title')}
                      </span>
                    )}
                  </p>
                  <p className={cn(muted, 'text-[clamp(13px,.76vw,15px)] leading-[1.6]')}>{notes[j]}</p>
                  <div className="grid pt-[1.45em] pb-[1.65em]">
                    {paid ? (
                      <Subscribe offer={offer} />
                    ) : j === 0 ? (
                      <a
                        href={previewLink('/download', language)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={secondary}>
                        {t('subscription_page.download')}
                      </a>
                    ) : (
                      <a
                        className={secondary}
                        href={getEnterprisePortalUrl(language)}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => trackEnterpriseNavigation('subscription', language)}>
                        {t('subscription_page.business')}
                        <img src={enterpriseArrowIcon} alt="" className={cn(invert, 'size-[1em]')} />
                      </a>
                    )}
                  </div>
                  <p
                    className={cn(
                      muted,
                      'border-t border-[var(--edge)] pt-[1.4em] text-[clamp(13px,.76vw,15px)] leading-[1.5] font-medium'
                    )}>
                    {t(`subscription_page.included.${j}`)}
                  </p>
                  <ul className="grid content-start gap-[1.05em] pt-[1.05em]">
                    {features.map(([label, detail]) => (
                      <li key={label} className="flex gap-[.625em]">
                        <img
                          alt=""
                          src={checkIcon}
                          className={cn(invert, 'mt-[.22em] size-[1em] shrink-0 self-start')}
                        />
                        <div>
                          <h3 className="font-medium leading-[1.48]">{label}</h3>
                          <p className={cn(muted, 'mt-[.2em] text-[clamp(13px,.76vw,15px)] leading-[1.6]')}>{detail}</p>
                        </div>
                      </li>
                    ))}
                  </ul>
                </article>
              )
            })}
          </div>
          <button
            type="button"
            id="compare-plans"
            aria-controls="plan-comparison"
            aria-expanded={expanded}
            onClick={() => setExpanded((open) => !open)}
            className={cn(
              productLink,
              'mx-auto mt-[clamp(24px,2.65vw,51px)] flex min-h-11 scroll-mt-24 cursor-pointer'
            )}>
            <span className={linkLabel}>{t(expanded ? 'subscription_page.hide' : 'subscription_page.compare')}</span>
            <img
              src={compareIcon}
              alt=""
              className={cn(
                invert,
                'size-[1em] motion-safe:transition-transform motion-safe:duration-350 motion-safe:ease-in-out',
                expanded && 'rotate-180'
              )}
            />
          </button>
        </div>
      </section>
      <section
        id="plan-comparison"
        aria-label={t('subscription_page.compare')}
        aria-hidden={!expanded}
        className={cn(
          'grid scroll-mt-[180px] motion-safe:transition-[grid-template-rows,opacity,visibility] motion-safe:duration-350 motion-safe:ease-in-out',
          expanded ? 'grid-rows-[1fr] opacity-100' : 'invisible grid-rows-[0fr] opacity-0'
        )}>
        <div className="min-h-0 overflow-hidden">
          <Comparison names={names} />
        </div>
      </section>
    </>
  )
}
