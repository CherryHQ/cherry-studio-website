import { motion, useReducedMotion } from 'framer-motion'
import { Download, Lightbulb, type LucideIcon, RotateCcw } from 'lucide-react'
import { type FC, Fragment, type ReactNode, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'

import Footer from '@/components/website/Footer'
import type { LandingCommon, LandingLocale } from '@/content/use-cases/landing'
import { cn } from '@/lib/utils'
import { CherrySteps } from '@/pages/resources/use-cases/cherry-steps'

// 应用场景落地页的共用骨架，样式和 AI PPT 页（ai-ppt.tsx）保持一致：
// 首屏（左边说明 + 选择，右边演示动画）→ 樱桃三步 → 各页自己的展示区 → 真实界面 → 能力 → 注意事项 → 常见问题 → 更多场景 → 下载
// 所有动画在系统开启「减少动态效果」时直接显示最终状态

const LABELS: Record<LandingLocale, { download: string; ctaButton: string }> = {
  zh: { download: '免费下载', ctaButton: '免费下载 Cherry Studio' },
  en: { download: 'Download free', ctaButton: 'Download Cherry Studio free' }
}

// 按时间表推进的演示阶段：返回当前阶段和重播函数；deps 变化时从头播放
export function usePhases(times: number[], deps: unknown[]) {
  const reduce = useReducedMotion() ?? false
  const final = times.length
  const [run, setRun] = useState(0)
  const [phase, setPhase] = useState(reduce ? final : 0)

  useEffect(() => {
    if (reduce) {
      setPhase(final)
      return
    }
    setPhase(0)
    const ids = times.map((time, index) => window.setTimeout(() => setPhase(index + 1), time))
    return () => {
      for (const id of ids) window.clearTimeout(id)
    }
  }, [run, reduce, final, ...deps])

  return { phase, final, run, replay: () => setRun((value) => value + 1), reduce }
}

// 文字逐字出现；减少动态效果时直接显示全文
export function useTyping(text: string, reduce: boolean) {
  const [count, setCount] = useState(reduce ? text.length : 0)
  useEffect(() => {
    if (reduce) {
      setCount(text.length)
      return
    }
    setCount(0)
    const step = Math.max(1, Math.ceil(text.length / 55))
    const id = window.setInterval(() => {
      setCount((value) => {
        if (value >= text.length) {
          window.clearInterval(id)
          return value
        }
        return Math.min(text.length, value + step)
      })
    }, 24)
    return () => window.clearInterval(id)
  }, [text, reduce])
  return { typed: text.slice(0, count), done: count >= text.length }
}

// 首屏右侧的应用窗口外框
export const DemoWindow: FC<{
  title: string
  replay: string
  replayLabel: string
  onReplay: () => void
  toolbar?: ReactNode
  children: ReactNode
}> = ({ title, replay, replayLabel, onReplay, toolbar, children }) => (
  <div className="border-border bg-card relative overflow-hidden rounded-2xl border shadow-[0_30px_80px_-40px_rgb(220_38_38/0.45)]">
    <div className="border-border flex items-center gap-2 border-b px-4 py-3">
      <span className="size-2.5 rounded-full bg-[#ff5f57]" />
      <span className="size-2.5 rounded-full bg-[#febc2e]" />
      <span className="size-2.5 rounded-full bg-[#28c840]" />
      <span className="text-muted-foreground ml-2 truncate text-xs">{title}</span>
      <button
        type="button"
        onClick={onReplay}
        className="text-muted-foreground hover:text-foreground ml-auto inline-flex shrink-0 items-center gap-1 text-xs transition-colors"
        aria-label={replayLabel}>
        <RotateCcw className="size-3.5" />
        {replay}
      </button>
    </div>
    {toolbar}
    <div className="relative min-h-[430px] p-4 sm:p-5">{children}</div>
  </div>
)

// 「正在处理」后面跳动的三个点
export const ThinkingDots: FC = () => {
  const reduce = useReducedMotion() ?? false
  return (
    <span className="inline-flex gap-0.5">
      {[0, 1, 2].map((dot) => (
        <motion.span
          key={dot}
          className="bg-primary inline-block size-1 rounded-full"
          animate={reduce ? undefined : { opacity: [0.2, 1, 0.2] }}
          transition={{ duration: 1, repeat: Number.POSITIVE_INFINITY, delay: dot * 0.2 }}
        />
      ))}
    </span>
  )
}

// 首屏左侧的选项卡（翻译方式、示例问题、办公任务……）
export function OptionTabs<T extends { id: string; label: string }>({
  label,
  options,
  active,
  onChange,
  className
}: {
  label: string
  options: T[]
  active: string
  onChange: (id: string) => void
  className?: string
}) {
  return (
    <div className={cn('flex flex-wrap gap-1 p-1', className)} role="tablist" aria-label={label}>
      {options.map(({ id, label: text }) => (
        <button
          key={id}
          type="button"
          role="tab"
          aria-selected={id === active}
          onClick={() => onChange(id)}
          className={cn(
            'rounded-lg px-3 py-1.5 text-sm transition-colors',
            id === active ? 'bg-primary/10 text-primary font-medium' : 'text-muted-foreground hover:text-foreground'
          )}>
          {text}
        </button>
      ))}
    </div>
  )
}

// 首屏左侧放选项的卡片
export const HeroCard: FC<{ children: ReactNode; className?: string }> = ({ children, className }) => (
  <div
    className={cn(
      'border-border bg-card mt-8 rounded-2xl border p-2 shadow-[0_24px_60px_-30px_rgb(220_38_38/0.35)]',
      className
    )}>
    {children}
  </div>
)

const ScreenshotGallery: FC<{ screenshots: LandingCommon['screenshots'] }> = ({ screenshots }) => {
  const [index, setIndex] = useState(0)
  const items = screenshots.items
  const current = items[index] ?? items[0]
  return (
    <section className="mx-auto max-w-5xl px-4 pt-20 sm:px-6">
      <figure className="border-primary/15 from-primary/10 rounded-3xl border bg-linear-to-b to-transparent p-3 sm:p-5">
        {items.length > 1 && (
          <div className="mb-3 flex flex-wrap justify-center gap-1" role="tablist" aria-label={screenshots.title}>
            {items.map(({ label }, itemIndex) => (
              <button
                key={label}
                type="button"
                role="tab"
                aria-selected={itemIndex === index}
                onClick={() => setIndex(itemIndex)}
                className={cn(
                  'rounded-full px-3.5 py-1.5 text-sm transition-colors',
                  itemIndex === index
                    ? 'bg-card text-foreground font-medium shadow-sm'
                    : 'text-muted-foreground hover:text-foreground'
                )}>
                {label}
              </button>
            ))}
          </div>
        )}
        <motion.img
          key={current.src}
          initial={{ opacity: 0.4 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3 }}
          src={current.src}
          alt={current.alt}
          className="border-border w-full rounded-xl border"
          loading="lazy"
        />
        <figcaption className="text-muted-foreground mt-3 text-center text-sm">{current.caption}</figcaption>
      </figure>
    </section>
  )
}

export const UseCaseLayout: FC<{
  copy: LandingCommon
  locale: LandingLocale
  featureIcons: LucideIcon[]
  heroAside: ReactNode
  heroDemo: ReactNode
  showcase?: ReactNode
}> = ({ copy, locale, featureIcons, heroAside, heroDemo, showcase }) => {
  const { t } = useTranslation()
  const labels = LABELS[locale]

  return (
    <div className="bg-background min-h-screen overflow-x-hidden">
      <main>
        {/* 首屏：左边说明和选项，右边演示 */}
        <section className="relative">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-[620px] bg-[radial-gradient(55%_60%_at_70%_10%,rgba(220,38,38,0.16),transparent_70%)]"
          />
          <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 pt-28 pb-16 sm:px-6 sm:pt-36 lg:grid-cols-[1fr_1.05fr] lg:px-8">
            <div className="min-w-0">
              <nav aria-label={t('articles.breadcrumb')} className="text-muted-foreground text-sm">
                <Link to="/resources/articles/" className="hover:text-foreground transition-colors">
                  {t('articles.title')}
                </Link>
                <span className="mx-2">/</span>
                <Link to="/resources/articles/#use-cases" className="hover:text-foreground transition-colors">
                  {t('articles.categories.use-cases.title')}
                </Link>
              </nav>
              <h1 className="text-foreground mt-5 text-4xl font-bold tracking-tight text-balance sm:text-5xl">
                {copy.h1.lead}
                <span className="text-primary">{copy.h1.highlight}</span>
                {/* tail 里的 \n 是建议的换行位置，只在宽屏生效 */}
                {copy.h1.tail.split('\n').map((part, index) => (
                  <Fragment key={part}>
                    {index > 0 && <br className="hidden sm:block" />}
                    {part}
                  </Fragment>
                ))}
              </h1>
              <p className="text-muted-foreground mt-5 max-w-xl text-lg leading-8 text-pretty">{copy.intro}</p>
              {heroAside}
            </div>
            <div className="min-w-0">{heroDemo}</div>
          </div>
        </section>

        <section className="mx-auto max-w-5xl px-4 pt-20 sm:px-6">
          <h2 className="text-foreground text-center text-3xl font-semibold tracking-tight">{copy.steps.title}</h2>
          <CherrySteps steps={copy.steps.items} />
        </section>

        {showcase}

        <ScreenshotGallery screenshots={copy.screenshots} />

        <section className="mx-auto max-w-5xl px-4 pt-24 sm:px-6">
          <h2 className="text-foreground text-3xl font-semibold tracking-tight">{copy.features.title}</h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {copy.features.items.map(({ title, body }, index) => {
              const Icon = featureIcons[index % featureIcons.length]
              return (
                <div
                  key={title}
                  className="border-border hover:border-primary/30 rounded-2xl border p-6 transition-colors">
                  <Icon className="text-primary size-5" />
                  <h3 className="text-foreground mt-4 font-semibold">{title}</h3>
                  <p className="text-muted-foreground mt-2 text-sm leading-6">{body}</p>
                </div>
              )
            })}
          </div>
          {copy.tips && (
            <div className="border-border bg-muted/40 mt-6 rounded-2xl border p-6">
              <p className="text-foreground flex items-center gap-2 font-semibold">
                <Lightbulb className="text-primary size-4" />
                {copy.tips.title}
              </p>
              <ul className="text-muted-foreground mt-3 space-y-2 text-sm leading-6">
                {copy.tips.items.map((item) => (
                  <li key={item} className="flex gap-2">
                    <span className="bg-primary/60 mt-2.5 size-1.5 shrink-0 rounded-full" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>

        <section className="mx-auto max-w-3xl px-4 pt-24 sm:px-6">
          <h2 className="text-foreground text-3xl font-semibold tracking-tight">{copy.faq.title}</h2>
          <div className="divide-border border-border mt-6 divide-y border-y">
            {copy.faq.items.map(({ q, a }) => (
              <details key={q} className="group py-5">
                <summary className="text-foreground flex cursor-pointer list-none items-center justify-between gap-4 font-medium">
                  {q}
                  <span className="text-primary transition-transform group-open:rotate-45">+</span>
                </summary>
                <p className="text-muted-foreground mt-3 leading-7">{a}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-5xl px-4 pt-24 pb-24 sm:px-6">
          <h2 className="text-foreground text-xl font-semibold">{copy.more.title}</h2>
          <ul className="mt-5 grid gap-3 sm:grid-cols-3">
            {copy.more.items.map(({ to, title, body }) => (
              <li key={to}>
                <Link
                  to={to}
                  className="border-border hover:border-primary/40 block rounded-xl border p-4 transition-colors">
                  <p className="text-foreground text-sm font-medium">{title}</p>
                  <p className="text-muted-foreground mt-1 text-xs">{body}</p>
                </Link>
              </li>
            ))}
          </ul>

          <div className="border-primary/20 from-primary/15 via-primary/5 mt-16 rounded-3xl border bg-linear-to-br to-transparent px-6 py-12 text-center sm:px-12">
            <h2 className="text-foreground text-2xl font-semibold tracking-tight sm:text-3xl">{copy.cta.title}</h2>
            <p className="text-muted-foreground mx-auto mt-3 max-w-xl leading-7">{copy.cta.body}</p>
            <Link
              to="/download"
              className="bg-primary text-primary-foreground mt-6 inline-flex items-center gap-1.5 rounded-full px-6 py-3 text-sm font-medium transition-opacity hover:opacity-90">
              <Download className="size-4" />
              {labels.ctaButton}
            </Link>
            <p className="text-muted-foreground mt-4 flex flex-wrap justify-center gap-x-4 gap-y-1 text-sm">
              {copy.cta.links.map(({ to, label }) => (
                <a key={to} href={to} className="hover:text-primary underline-offset-4 hover:underline">
                  {label} →
                </a>
              ))}
            </p>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  )
}

// 首屏左侧的下载按钮
export const DownloadButton: FC<{ locale: LandingLocale; className?: string }> = ({ locale, className }) => (
  <Link
    to="/download"
    className={cn(
      'bg-primary text-primary-foreground inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-sm font-medium transition-opacity hover:opacity-90',
      className
    )}>
    <Download className="size-4" />
    {LABELS[locale].download}
  </Link>
)
