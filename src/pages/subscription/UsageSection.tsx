import clockIcon from '@/assets/images/icons/subscription/clock.svg'
import deepseekIcon from '@/assets/images/icons/subscription/deepseek.svg'
import deepseekRate from '@/assets/images/icons/subscription/deepseek-rate.svg'
import qwenIcon from '@/assets/images/icons/subscription/qwen.svg'
import qwenRate from '@/assets/images/icons/subscription/qwen-rate.svg'
import rulesArrow from '@/assets/images/icons/subscription/rules-arrow.svg'
import usageStarIcon from '@/assets/images/icons/subscription/usage-star.svg'
import zhipuIcon from '@/assets/images/icons/subscription/zhipu.svg'
import zhipuRate from '@/assets/images/icons/subscription/zhipu-rate.svg'
import { cn } from '@/lib/utils'
import { productTheme } from '@/pages/home-agents/ProductLayout'
import { invert, linkLabel, productContent, productLink, section, small } from '@/pages/home-agents/ProductSections'
import SectionHeading, { useSubscriptionCopy } from './SectionHeading'

export interface ModelUsage {
  model: string
  allowance: string
}
export interface ModelRate {
  model: string
  period?: 'peak' | 'off_peak' | null
  values: string[]
}
export interface UsageProps {
  limits: ModelUsage[]
  rates: ModelRate[]
}

const heading = 'text-[clamp(20px,1.36vw,26px)] leading-[1.385] font-semibold'
const columns = 'md:grid-cols-[minmax(245px,2.58fr)_repeat(4,minmax(0,1fr))] md:gap-x-2 md:px-[1.25rem]'

function ModelName({ model, rate = false }: { model: string; rate?: boolean }) {
  const provider = model.startsWith('DeepSeek') ? 'deepseek' : model.startsWith('Qwen') ? 'qwen' : 'zhipu'
  const icons = rate
    ? { deepseek: deepseekRate, qwen: qwenRate, zhipu: zhipuRate }
    : { deepseek: deepseekIcon, qwen: qwenIcon, zhipu: zhipuIcon }
  return (
    <span className="inline-flex items-center gap-2 sm:gap-3">
      <span className="grid size-[2em] shrink-0 place-items-center rounded-full bg-white">
        <img src={icons[provider]} className="size-[1.3em] object-contain" alt="" />
      </span>
      {model}
    </span>
  )
}

function Allowances({ limits, plus }: { limits: ModelUsage[]; plus: boolean }) {
  const { t } = useSubscriptionCopy()
  const amounts = limits.map(({ allowance }) => Number(allowance.replace(/^[¥$]/, '')))
  const highest = Math.max(...amounts)
  return (
    <div className="rounded-[clamp(20px,1.67vw,32px)] bg-[var(--tint)] p-[clamp(16px,2.4vw,46px)]">
      <div className="mb-[clamp(12px,1vw,19px)] flex flex-wrap items-center justify-between gap-2">
        <h3 className={heading}>{t(plus ? 'plus_page.usage.title' : 'pricing.models_title')}</h3>
        <span className="inline-flex min-h-[2.6em] items-center gap-[.5em] rounded-full bg-[var(--paper)] px-[1em] text-[clamp(13px,.85vw,16px)] font-medium">
          <img src={usageStarIcon} alt="" className={cn(invert, 'size-[1.1em]')} />
          {t(plus ? 'subscription_page.plus.plan' : 'subscription_page.flash.plan')}
        </span>
      </div>
      <ul className="divide-y divide-[var(--edge)]" aria-label={t('subscription_page.single')}>
        {limits.map(({ model, allowance }, i) => (
          <li
            key={model}
            className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2 gap-y-3 py-[1.15em] text-[clamp(14px,1vw,19px)] font-medium md:grid-cols-[minmax(230px,30.61%)_1fr_auto] md:gap-x-[4%]">
            <ModelName model={model} />
            <span
              aria-hidden
              className="col-span-2 row-start-2 h-[.65em] overflow-hidden rounded-full bg-[#e3e6ee] group-data-[dark=true]/site:bg-zinc-700 md:col-auto md:row-auto">
              <span
                className="block h-full rounded-full bg-linear-to-r from-[#484a56] to-[#191a21] group-data-[dark=true]/site:from-zinc-400 group-data-[dark=true]/site:to-white"
                style={{ width: `${(amounts[i] / highest) * 100}%` }}
              />
            </span>
            <span className="flex items-center justify-end gap-2 text-[clamp(17px,1.36vw,26px)] tabular-nums">
              <span className="text-[clamp(13px,.78vw,15px)] font-normal text-[var(--sub)] max-sm:sr-only">
                {t(plus ? 'plus_page.usage.up_to' : 'pricing.usage.up_to')}{' '}
              </span>
              {allowance}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}

function RateTable({ rates, plus }: { rates: ModelRate[]; plus: boolean }) {
  const { t } = useSubscriptionCopy()
  const labels = ['model', 'input', 'output', 'cache_read', 'cache_write'].map((key) =>
    t(`${plus ? 'plus_page.rates' : 'pricing.table'}.${key}`)
  )
  return (
    <div className="text-[clamp(14px,1vw,19px)]">
      <div className="mb-[clamp(16px,1.3vw,25px)] flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-5">
        <h3 className={heading}>{t('subscription_page.price')}</h3>
        <p className={small}>{t(plus ? 'subscription_page.plus.unit' : 'subscription_page.flash.unit')}</p>
      </div>
      <table className="block w-full text-left tabular-nums">
        <caption className="sr-only">{t(plus ? 'plus_page.rates.caption' : 'pricing.rates.caption')}</caption>
        <thead className="block max-md:sr-only">
          <tr
            className={cn(
              columns,
              'grid min-h-[3.7em] items-center rounded-xl bg-[var(--tint)] text-[clamp(14px,.89vw,17px)] leading-snug text-[var(--sub)]'
            )}>
            {labels.map((label) => (
              <th key={label} scope="col" className="text-right font-medium first:text-left">
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="block">
          {rates.map(({ model, period, values }) => (
            <tr
              key={model + (period ?? '')}
              className={cn(
                columns,
                'grid grid-cols-2 items-center gap-y-3.5 border-b border-[var(--edge)] py-[1.4em] transition-colors hover:bg-[var(--panel)] min-[480px]:max-md:grid-cols-4'
              )}>
              <th scope="row" className="col-span-full flex flex-wrap items-center gap-2 font-medium md:col-span-1">
                <ModelName model={model} rate />
                {period && (
                  <span className="inline-flex min-h-[2em] items-center justify-center rounded-full bg-[var(--tint)] px-[.7em] text-[clamp(12px,.76vw,15px)]">
                    {t(period === 'peak' ? 'subscription_page.peak' : 'subscription_page.off')}
                  </span>
                )}
              </th>
              {values.map((value, i) => (
                <td key={labels[i + 1]} className="font-medium max-md:self-end max-sm:text-[13px] md:text-right">
                  <span aria-hidden className="mb-1 block text-xs font-normal text-[var(--sub)] md:hidden">
                    {labels[i + 1]}
                  </span>
                  {value}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <aside className="mt-[clamp(16px,1.3vw,25px)]">
        <h3 className="flex items-center gap-2 text-[clamp(16px,.94vw,18px)] leading-[1.56] font-medium">
          <img src={clockIcon} alt="" className={cn(invert, 'size-[1.1em]')} />
          {t(plus ? 'plus_page.peak.title' : 'pricing.peak_title')}
        </h3>
        <p className={cn(small, 'mt-2')}>{t(plus ? 'plus_page.peak.description' : 'pricing.peak_body')}</p>
      </aside>
    </div>
  )
}

export default function UsageSection({
  limits,
  rates,
  plus,
  standalone = false
}: UsageProps & { plus: boolean; standalone?: boolean }) {
  const { t } = useSubscriptionCopy()
  return (
    <section
      data-dark={standalone || undefined}
      className={cn(productContent, section, standalone && productTheme(true))}>
      <SectionHeading
        label={t(plus ? 'subscription_page.plus.plan' : 'subscription_page.flash.plan')}
        title={t('subscription_page.usage')}
        description={t('subscription_page.usageDesc')}
      />
      <Allowances limits={limits} plus={plus} />
      <RateTable rates={rates} plus={plus} />
      {!standalone && (
        <a href="/subscription/usage" target="_blank" rel="noopener noreferrer" className={productLink}>
          <span className={linkLabel}>{t(plus ? 'plus_page.usage.rules' : 'pricing.rules_link')}</span>
          <img src={rulesArrow} alt="" className={cn(invert, 'size-[1.1em]')} />
        </a>
      )}
    </section>
  )
}
