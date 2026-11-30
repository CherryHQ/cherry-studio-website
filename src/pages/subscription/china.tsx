import { ArrowRight, Clock3, Gauge, MessageCircle, Sparkles, Wallet, X } from 'lucide-react'
import { useRef } from 'react'
import { Trans, useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'

import { Button } from '@/components/ui/button'
import Footer from '@/components/website/Footer'
import HeroBackdrop from '@/components/website/HeroBackdrop'
import SubscriptionFaq from '@/components/website/SubscriptionFaq'
import { usePageMeta } from '@/hooks/usePageMeta'
import { cn } from '@/lib/utils'
import { ModelMark, PLAN_BUTTON, PLAN_SURFACE, TABLE_LABEL } from './planStyles'

const SUBSCRIPTION_URL = 'https://cloud.cherryai.com.cn/account/plans'
const SUPPORT_EMAIL = 'support@cherry-ai.com'
const benefits = [
  { key: 'cost', icon: Wallet },
  { key: 'freedom', icon: Clock3 },
  { key: 'transparency', icon: Gauge }
] as const
const usageLimits = [
  { model: 'DeepSeek V4.1 Flash', amount: 40 },
  { model: 'Qwen 3.8 Flash', amount: 30 },
  { model: 'GLM 5.3 Flash', amount: 30 }
]
const rates = [
  { model: 'DeepSeek V4.1 Flash', period: 'off_peak', input: '1.00', output: '4.00', read: '0.02', write: null },
  { model: 'DeepSeek V4.1 Flash', period: 'peak', input: '2.00', output: '8.00', read: '0.04', write: null },
  { model: 'Qwen 3.8 Flash', period: null, input: '0.80', output: '2.70', read: '0.10', write: '1.25' },
  { model: 'GLM 5.3 Flash', period: null, input: '0.80', output: '2.80', read: '0.23', write: null }
]

export default function ChinaPricingPage() {
  const { t } = useTranslation()
  const supportDialog = useRef<HTMLDialogElement>(null)
  usePageMeta('plus')

  return (
    <>
      <a
        href="#plus-main"
        className="fixed left-4 top-4 z-[60] -translate-y-24 rounded-lg bg-foreground px-4 py-2 text-background focus:translate-y-0">
        {t('plus_page.skip_link')}
      </a>
      <main id="plus-main" className="relative isolate overflow-hidden bg-background text-foreground">
        <HeroBackdrop className="inset-x-0 top-0 -z-10 h-[760px] sm:h-[860px]" fade={62} />
        <section aria-labelledby="plus-title" className="site-container site-page-top pb-20 sm:pb-28">
          {/* Title, then the price card, then the benefits on a phone; on wide screens the card spans both rows. */}
          <div className="grid items-center gap-x-20 gap-y-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,440px)]">
            <div className="on-silk text-center lg:col-start-1 lg:row-start-1 lg:self-end lg:text-left">
              <h1 id="plus-title" className="font-display text-6xl leading-none text-balance sm:text-8xl">
                <span>Cherry</span> <span className="font-accent text-muted-foreground">Plus</span>
              </h1>
              <p className="mt-6 text-lg text-pretty text-muted-foreground">{t('plus_page.subtitle')}</p>
            </div>
            {/* A slowly turning light runs around the card's rim; the card itself stays still and readable. */}
            <section
              aria-label={t('plus_page.pricing_label')}
              className="relative mx-auto w-full max-w-md lg:col-start-2 lg:row-span-2 lg:row-start-1">
              <span
                aria-hidden="true"
                className="absolute -inset-8 rounded-[48px] bg-[radial-gradient(closest-side,rgb(255_143_153/0.45),transparent)] blur-2xl"
              />
              <div className="relative overflow-hidden rounded-[30px] p-px">
                <span
                  aria-hidden="true"
                  className="absolute -inset-[60%] bg-[conic-gradient(from_0deg,transparent_0deg,#ff8f99_60deg,#ffd6a8_110deg,transparent_170deg,transparent_360deg)] motion-safe:animate-[spin_7s_linear_infinite]"
                />
                <div className="relative rounded-[29px] bg-card p-8 text-left sm:p-10">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#ff5f5f]/10 px-3 py-1 text-xs font-semibold text-[#e5484d] dark:text-[#ff8f87]">
                    <Sparkles className="size-3.5" aria-hidden="true" />
                    {t('plus_page.offer.title')}
                  </span>
                  <div className="mt-5 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <strong className="font-display text-8xl leading-none font-normal tabular-nums">¥9.9</strong>
                    <span className="sr-only">{t('plus_page.offer.original_price')}</span>
                    <del className="text-2xl text-muted-foreground tabular-nums decoration-1">¥19.9</del>
                    <span className="text-lg text-muted-foreground">/ {t('plus_page.offer.first_month')}</span>
                  </div>
                  <p className="mt-3 text-xs leading-5 text-muted-foreground">
                    {t('plus_page.offer.renewal')} · {t('plus_page.offer.ends_on')}{' '}
                    <time dateTime="2026-11-30">2026/11/30</time>
                  </p>
                  <div className="mt-7 border-t border-border pt-5">
                    <p className="text-xs font-medium text-muted-foreground">{t('plus_page.offer.includes')}</p>
                    <ul className="mt-3 flex flex-wrap gap-2">
                      {usageLimits.map(({ model }) => (
                        <li
                          key={model}
                          className="flex items-center gap-2 rounded-full py-1 pr-3 pl-1 text-sm shadow-[inset_0_0_0_1px_var(--color-border)]">
                          <ModelMark model={model} />
                          {model}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <a
                    href={SUBSCRIPTION_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={cn(PLAN_BUTTON, 'mt-8 flex w-full')}>
                    {t('plus_page.subscribe')}
                  </a>
                  <p className="mt-4 text-center text-xs leading-5 text-muted-foreground">
                    {t('plus_page.fine_print')}
                  </p>
                </div>
              </div>
            </section>
            <div className="on-silk lg:col-start-1 lg:row-start-2 lg:self-start">
              <ul aria-label={t('plus_page.benefits_label')} className="mx-auto max-w-lg space-y-5 text-left lg:mx-0">
                {benefits.map(({ key, icon: Icon }) => (
                  <li key={key} className="flex gap-4">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-white/15 ring-1 ring-white/25 backdrop-blur">
                      <Icon className="size-[18px]" aria-hidden="true" />
                    </span>
                    <div>
                      <h2 className="text-base font-semibold">
                        <Trans
                          i18nKey={`plus_page.benefits.${key}.title`}
                          components={{
                            limited: <span className="text-xs font-normal whitespace-nowrap text-muted-foreground" />
                          }}
                        />
                      </h2>
                      <p className="mt-1 text-sm leading-6 text-pretty text-muted-foreground">
                        {t(`plus_page.benefits.${key}.description`)}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section aria-labelledby="plus-usage-title" className="py-16 sm:py-24">
          <div className="site-container max-w-5xl">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2 id="plus-usage-title" className="font-display text-4xl sm:text-5xl">
                {t('plus_page.usage.title')}
              </h2>
              <span className="rounded-full px-3 py-1 text-sm font-medium text-muted-foreground shadow-[inset_0_0_0_1px_var(--color-border)]">
                Plus
              </span>
            </div>

            <ul
              aria-label={t('plus_page.usage.table_label')}
              aria-describedby="plus-usage-note"
              className="mt-10 grid gap-4 md:grid-cols-3">
              {usageLimits.map(({ model, amount }) => (
                <li key={model} className={cn(PLAN_SURFACE, 'relative overflow-hidden p-6')}>
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-16 -right-16 size-40 rounded-full bg-[radial-gradient(closest-side,rgb(255_143_153/0.22),transparent)]"
                  />
                  <p className="flex items-center gap-3 text-base font-medium">
                    <ModelMark model={model} />
                    {model}
                  </p>
                  <p className="mt-8 flex items-baseline gap-2">
                    <span className="text-xs text-muted-foreground">{t('plus_page.usage.up_to')}</span>
                    <span className="font-display text-5xl tabular-nums">¥{amount}</span>
                  </p>
                  {/* Bar length is relative to the largest single-model allowance. */}
                  <span className="mt-5 block h-1.5 overflow-hidden rounded-full bg-secondary" aria-hidden="true">
                    <span
                      className="block h-full rounded-full bg-linear-to-r from-[#ff8f99] to-[#ffb86b]"
                      style={{ width: `${(amount / 40) * 100}%` }}
                    />
                  </span>
                  <p className="mt-3 text-xs text-muted-foreground">{t('plus_page.usage.exclusive_model')}</p>
                </li>
              ))}
            </ul>
            <p id="plus-usage-note" className="mt-5 px-6 text-[13px] leading-6 text-muted-foreground">
              {t('plus_page.usage.note')}
            </p>

            <section aria-labelledby="plus-rates-title" className="mt-24">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <h3 id="plus-rates-title" className="font-display text-4xl sm:text-5xl">
                    {t('plus_page.rates.title')}
                  </h3>
                  <p id="plus-rates-description" className="mt-3 text-[15px] text-muted-foreground">
                    {t('plus_page.rates.description')}
                  </p>
                </div>
                <span className="inline-flex rounded-full bg-secondary p-1">
                  <span className="rounded-full bg-background px-4 py-1.5 text-sm font-medium shadow-[inset_0_0_0_1px_var(--color-border)]">
                    Plus
                  </span>
                </span>
              </div>
              <p className="mt-4 text-xs text-muted-foreground lg:hidden">{t('plus_page.rates.scroll_hint')}</p>
              <div
                role="region"
                aria-label={t('plus_page.rates.table_label')}
                aria-describedby="plus-rates-description"
                // biome-ignore lint/a11y/noNoninteractiveTabindex: Keyboard users need to scroll the pricing table horizontally.
                tabIndex={0}
                className={cn(
                  PLAN_SURFACE,
                  'mt-8 overflow-x-auto overscroll-x-contain px-6 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring'
                )}>
                <table className="w-full min-w-[720px] border-collapse text-[15px] tabular-nums [&_td]:border-t [&_td]:border-border [&_td]:px-4 [&_td]:py-5 [&_td]:whitespace-nowrap [&_td:last-child]:pr-0 [&_th]:px-4 [&_th]:text-left [&_th]:whitespace-nowrap [&_th:first-child]:pl-0">
                  <caption className="sr-only">{t('plus_page.rates.caption')}</caption>
                  <thead>
                    <tr>
                      {['model', 'input', 'output', 'cache_read', 'cache_write'].map((key) => (
                        <th scope="col" key={key} className={cn(TABLE_LABEL, 'py-4')}>
                          {t(`plus_page.rates.${key}`)}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {rates.map((rate) => (
                      <tr key={`${rate.model}-${rate.period}`}>
                        <th scope="row" className="border-t border-border py-5 font-medium">
                          <span className="flex items-center gap-3">
                            <ModelMark model={rate.model} />
                            {rate.model}
                            {rate.period && (
                              <span className="rounded-full px-2 py-0.5 text-[11px] font-normal text-muted-foreground shadow-[inset_0_0_0_1px_var(--color-border)]">
                                {t(`plus_page.rates.${rate.period}`)}
                              </span>
                            )}
                          </span>
                        </th>
                        <td className="text-foreground/85">¥{rate.input}</td>
                        <td className="text-foreground/85">¥{rate.output}</td>
                        <td className="text-foreground/85">¥{rate.read}</td>
                        <td className="text-foreground/85">
                          {rate.write ? `¥${rate.write}` : t('plus_page.rates.free')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
            <aside className={cn(PLAN_SURFACE, 'mt-6 p-6')}>
              <h3 className="text-sm font-semibold leading-5">{t('plus_page.peak.title')}</h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">{t('plus_page.peak.description')}</p>
            </aside>
          </div>
        </section>

        <section id="plus-faq" aria-labelledby="plus-faq-title" className="scroll-mt-24 px-4 py-16 sm:px-8 sm:py-24">
          <div className="mx-auto max-w-3xl">
            <h2 id="plus-faq-title" tabIndex={-1} className="font-display text-center text-4xl sm:text-5xl">
              {t('plus_page.faq.title')}
            </h2>
            <SubscriptionFaq variant="plus" />
          </div>
        </section>

        <section
          aria-labelledby="plus-cta-title"
          className="relative isolate overflow-hidden px-4 py-24 text-center sm:px-8 sm:py-32">
          <h2 id="plus-cta-title" className="font-display text-4xl text-balance sm:text-6xl">
            {t('plus_page.cta.title')}
          </h2>
          <p className="mt-4 text-base leading-7 text-muted-foreground">{t('plus_page.cta.description')}</p>
          <a href={SUBSCRIPTION_URL} target="_blank" rel="noopener noreferrer" className={cn(PLAN_BUTTON, 'mt-8')}>
            {t('plus_page.subscribe')}
          </a>
          <p className="mt-4 text-xs leading-5 text-muted-foreground">{t('plus_page.fine_print')}</p>
        </section>
      </main>
      <Footer />

      <button
        type="button"
        aria-label={t('plus_page.support.open')}
        aria-haspopup="dialog"
        aria-controls="plus-support-dialog"
        onClick={() => supportDialog.current?.showModal()}
        className="fixed bottom-5 right-4 z-40 flex size-12 cursor-pointer items-center justify-center rounded-full border border-border bg-card text-foreground shadow-md hover:bg-accent motion-safe:transition-transform hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring">
        <MessageCircle className="size-6" aria-hidden="true" />
      </button>
      <dialog
        ref={supportDialog}
        id="plus-support-dialog"
        aria-labelledby="plus-support-title"
        aria-describedby="plus-support-description"
        className="fixed inset-0 m-auto w-[calc(100%-2rem)] max-w-[400px] rounded-[20px] border border-border bg-background p-6 text-foreground shadow-2xl backdrop:bg-black/35 backdrop:backdrop-blur-sm"
        onClick={(event) => {
          if (event.target === event.currentTarget) {
            const bounds = event.currentTarget.getBoundingClientRect()
            if (
              event.clientX < bounds.left ||
              event.clientX > bounds.right ||
              event.clientY < bounds.top ||
              event.clientY > bounds.bottom
            ) {
              supportDialog.current?.close()
            }
          }
        }}>
        <div className="flex items-center justify-between gap-3">
          <h2 id="plus-support-title" className="text-xl font-semibold">
            {t('plus_page.support.title')}
          </h2>
          <Button
            variant="ghost"
            size="icon"
            aria-label={t('plus_page.support.close')}
            onClick={() => supportDialog.current?.close()}>
            <X aria-hidden="true" />
          </Button>
        </div>
        <p id="plus-support-description" className="mb-6 mt-4 text-sm leading-6 text-muted-foreground">
          {t('plus_page.support.description')}
        </p>
        <Button asChild className="w-full">
          <a href={`mailto:${SUPPORT_EMAIL}`}>{t('plus_page.support.email')}</a>
        </Button>
        <Link
          to="/subscription/faq"
          onClick={() => supportDialog.current?.close()}
          className="mt-4 flex items-center justify-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          {t('plus_page.support.faq')}
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </dialog>
    </>
  )
}
