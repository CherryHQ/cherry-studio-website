import { motion } from 'framer-motion'
import {
  BookOpen,
  Bot,
  Check,
  Database,
  FolderOpen,
  Github,
  Globe,
  Network,
  NotebookText,
  Plug,
  Repeat2,
  Wrench
} from 'lucide-react'
import { type FC, useState } from 'react'

import { getLanding, type LandingCommon, type LandingLocale } from '@/content/use-cases/landing'
import { useArticleMeta } from '@/hooks/useArticleMeta'
import { cn } from '@/lib/utils'
import { CherryDot } from '@/pages/resources/use-cases/cherry-steps'
import {
  DemoWindow,
  DownloadButton,
  HeroCard,
  OptionTabs,
  ThinkingDots,
  UseCaseLayout,
  usePhases
} from '@/pages/resources/use-cases/layout'

// 「MCP」落地页（/resources/articles/mcp，文案在 src/content/use-cases/mcp.json）：
// 首屏是一段智能体调用 MCP 工具的对话动画（三个示例可切换），展示区是「AI 世界的 USB 接口」连接图。

const DATA = getLanding('mcp')
type Copy = (typeof DATA)['zh']
type Example = Copy['hero']['examples'][number]

const FEATURE_ICONS = [Plug, Repeat2, BookOpen, Network]
const SERVER_ICONS: Record<string, typeof Github> = {
  github: Github,
  notion: NotebookText,
  database: Database,
  browser: Globe,
  files: FolderOpen
}

// ---------- 首屏：调用工具的对话 ----------

// 阶段：1 用户消息 → 2/3/4 三次工具调用依次完成 → 5 回答
const TIMES = [500, 1400, 2200, 3000, 3900]

const ToolCallDemo: FC<{ copy: Copy; example: Example }> = ({ copy, example }) => {
  const t = copy.hero
  const { phase, final, replay, reduce } = usePhases(TIMES, [example.id])
  const Icon = SERVER_ICONS[example.id] ?? Wrench
  const spring = { type: 'spring' as const, stiffness: 260, damping: 20 }

  return (
    <DemoWindow title={t.window} replay={t.replay} replayLabel={t.replayLabel} onReplay={replay}>
      <div className="flex flex-col gap-3">
        {phase >= 1 && (
          <motion.div
            key={`prompt-${example.id}`}
            initial={reduce ? false : { opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={spring}
            className="bg-primary text-primary-foreground ml-auto max-w-[85%] rounded-2xl rounded-br-sm px-3.5 py-2 text-sm">
            {example.prompt}
          </motion.div>
        )}

        {phase >= 2 && (
          <motion.div
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            className="border-border bg-muted/30 rounded-xl border p-3">
            <p className="text-muted-foreground flex items-center gap-1.5 text-xs">
              <CherryDot className="size-4" />
              {t.calling}
              <span className="border-border bg-card text-foreground/80 ml-1 inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5">
                <Icon className="size-3" />
                {example.server}
              </span>
            </p>
            <ul className="mt-2.5 space-y-1.5">
              {example.calls.map(({ tool, detail }, index) => {
                const started = phase >= 2 + index
                const done = phase >= 3 + index
                return started ? (
                  <motion.li
                    key={tool}
                    initial={reduce ? false : { opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="bg-card border-border flex items-center gap-2 rounded-lg border px-2.5 py-1.5 text-xs">
                    <span
                      className={cn(
                        'flex size-4 shrink-0 items-center justify-center rounded-full',
                        done ? 'bg-primary text-primary-foreground' : 'bg-muted'
                      )}>
                      {done ? <Check className="size-2.5" /> : <ThinkingDots />}
                    </span>
                    <code className="text-foreground font-mono">{tool}</code>
                    <span className="text-muted-foreground truncate">{detail}</span>
                  </motion.li>
                ) : null
              })}
            </ul>
          </motion.div>
        )}

        {phase >= 4 && phase < final && (
          <p className="text-muted-foreground inline-flex items-center gap-1.5 text-xs">
            {t.answering}
            <ThinkingDots />
          </p>
        )}

        {phase >= final && (
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={spring}
            className="border-border bg-card max-w-[92%] space-y-2 rounded-2xl rounded-bl-sm border px-4 py-3 text-sm leading-6 shadow-lg">
            {example.answer.map((line) => (
              <p key={line} className="text-foreground/90">
                {line}
              </p>
            ))}
          </motion.div>
        )}
      </div>
    </DemoWindow>
  )
}

// ---------- 展示区：USB 接口连接图 ----------

const Hub: FC<{ copy: Copy }> = ({ copy }) => {
  const t = copy.showcase
  const [active, setActive] = useState(t.servers[0].id)
  const current = t.servers.find(({ id }) => id === active) ?? t.servers[0]
  // 连接线的纵坐标（viewBox 0-100），和两侧列表的位置对应
  const serverY = t.servers.map((_, index) => 10 + (index * 80) / (t.servers.length - 1))
  const modelY = t.models.map((_, index) => 20 + (index * 60) / (t.models.length - 1))

  return (
    <div className="mt-10">
      <div className="relative grid grid-cols-[1fr_1.1fr_1fr] items-center gap-2 sm:gap-6">
        <svg
          className="pointer-events-none absolute inset-0 size-full"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden="true">
          {modelY.map((y) => (
            <path
              key={`m-${y}`}
              d={`M 30 ${y} C 38 ${y}, 38 50, 44 50`}
              fill="none"
              stroke="currentColor"
              className="text-border"
              strokeWidth="0.4"
              vectorEffect="non-scaling-stroke"
            />
          ))}
          {serverY.map((y, index) => {
            const on = t.servers[index].id === active
            return (
              <motion.path
                key={`s-${y}`}
                d={`M 56 50 C 62 50, 62 ${y}, 70 ${y}`}
                fill="none"
                stroke={on ? '#dc2626' : 'currentColor'}
                className={on ? undefined : 'text-border'}
                strokeWidth={on ? 2 : 1}
                strokeDasharray={on ? '4 4' : undefined}
                vectorEffect="non-scaling-stroke"
                animate={on ? { strokeDashoffset: [0, -16] } : undefined}
                transition={{ duration: 0.8, repeat: Number.POSITIVE_INFINITY, ease: 'linear' }}
              />
            )
          })}
        </svg>

        <div className="relative space-y-2">
          <p className="text-muted-foreground mb-2 text-xs">{t.modelsLabel}</p>
          {t.models.map((model) => (
            <div
              key={model}
              className="border-border bg-card flex items-center gap-2 rounded-lg border px-2.5 py-2 text-xs sm:text-sm">
              <Bot className="text-muted-foreground size-4 shrink-0" />
              <span className="truncate">{model}</span>
            </div>
          ))}
        </div>

        <div className="relative flex justify-center">
          <div className="border-primary/30 from-primary/15 to-card flex flex-col items-center rounded-2xl border bg-linear-to-b px-3 py-6 text-center shadow-[0_24px_60px_-30px_rgb(220_38_38/0.5)] sm:px-6">
            <CherryDot className="size-10" />
            <p className="text-foreground mt-2 text-sm font-semibold sm:text-base">{t.client}</p>
            <p className="text-muted-foreground text-xs">{t.clientRole}</p>
          </div>
        </div>

        <div className="relative space-y-2">
          <p className="text-muted-foreground mb-2 text-right text-xs">{t.serversLabel}</p>
          {t.servers.map(({ id, name }) => {
            const Icon = SERVER_ICONS[id] ?? Wrench
            const on = id === active
            return (
              <button
                key={id}
                type="button"
                aria-pressed={on}
                onClick={() => setActive(id)}
                onMouseEnter={() => setActive(id)}
                className={cn(
                  'flex w-full items-center gap-2 rounded-lg border px-2.5 py-2 text-left text-xs transition-colors sm:text-sm',
                  on ? 'border-primary/50 bg-primary/10 text-primary' : 'border-border bg-card hover:border-primary/30'
                )}>
                <Icon className="size-4 shrink-0" />
                <span className="truncate">{name}</span>
              </button>
            )
          })}
        </div>
      </div>

      <motion.p
        key={current.id}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-foreground mx-auto mt-6 w-fit rounded-full border border-dashed border-current/20 px-4 py-2 text-center text-sm">
        <span className="text-primary font-medium">{current.name}</span>
        <span className="text-muted-foreground mx-2">→</span>
        {current.body}
      </motion.p>

      <ul className="mt-10 grid gap-4 sm:grid-cols-3">
        {t.items.map(({ title, body }) => (
          <li key={title} className="border-border rounded-2xl border p-5">
            <p className="text-foreground font-semibold">{title}</p>
            <p className="text-muted-foreground mt-2 text-sm leading-6">{body}</p>
          </li>
        ))}
      </ul>
    </div>
  )
}

// ---------- 页面 ----------

export default function McpLanding({ locale }: { locale: LandingLocale }) {
  useArticleMeta('mcp')
  const copy: Copy = DATA[locale]
  const [active, setActive] = useState(copy.hero.examples[0].id)
  const example = copy.hero.examples.find(({ id }) => id === active) ?? copy.hero.examples[0]

  const heroAside = (
    <>
      <HeroCard>
        <OptionTabs label={copy.hero.examplesLabel} options={copy.hero.examples} active={active} onChange={setActive} />
        <p className="text-foreground/85 px-4 pt-2 pb-3 text-sm leading-6">{example.body}</p>
      </HeroCard>
      <div className="mt-6">
        <DownloadButton locale={locale} />
      </div>
    </>
  )

  const showcase = (
    <section className="mx-auto max-w-5xl px-4 pt-24 sm:px-6">
      <div className="text-center">
        <h2 className="text-foreground text-3xl font-semibold tracking-tight">{copy.showcase.title}</h2>
        <p className="text-muted-foreground mt-2 text-sm">{copy.showcase.hint}</p>
      </div>
      <Hub copy={copy} />
    </section>
  )

  return (
    <UseCaseLayout
      copy={copy as LandingCommon}
      locale={locale}
      featureIcons={FEATURE_ICONS}
      heroAside={heroAside}
      heroDemo={<ToolCallDemo copy={copy} example={example} />}
      showcase={showcase}
    />
  )
}
