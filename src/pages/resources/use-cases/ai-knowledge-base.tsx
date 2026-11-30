import { motion } from 'framer-motion'
import { Bot, Check, FileText, HardDrive, Library, Quote, Search, ShieldCheck } from 'lucide-react'
import { type FC, Fragment, useState } from 'react'

import { fill, getLanding, type LandingCommon, type LandingLocale } from '@/content/use-cases/landing'
import { usePageMeta } from '@/hooks/usePageMeta'
import { cn } from '@/lib/utils'
import { CherryDot } from '@/pages/resources/use-cases/cherry-steps'
import {
  DemoWindow,
  DownloadButton,
  HeroCard,
  OptionTabs,
  ThinkingDots,
  UseCaseLayout,
  usePhases,
  useTyping
} from '@/pages/resources/use-cases/layout'

// 「AI 知识库」落地页（/resources/articles/ai-knowledge-base，文案在 src/content/use-cases/ai-knowledge-base.json）：
// 首屏是「提问 → 检索知识库 → 带出处回答」动画（三个示例问题），展示区是召回测试的交互示意：
// 切换「关键词检索 / 加上嵌入模型」，看正确段落的排序怎么变。

const DATA = getLanding('ai-knowledge-base')
type Copy = (typeof DATA)['zh']
type Question = Copy['hero']['questions'][number]

const FEATURE_ICONS = [Quote, ShieldCheck, FileText, Bot]

// 把回答里的 [1] [2] 换成上标的引用标记
const Cited: FC<{ text: string }> = ({ text }) => (
  <>
    {text.split(/(\[\d+\])/).map((part, index) =>
      /^\[\d+\]$/.test(part) ? (
        <sup key={index} className="bg-primary/10 text-primary mx-0.5 rounded px-1 py-0.5 text-[10px] font-semibold">
          {part.slice(1, -1)}
        </sup>
      ) : (
        <Fragment key={index}>{part}</Fragment>
      )
    )}
  </>
)

// ---------- 首屏：带出处的回答 ----------

// 阶段：1 提问 → 2 检索 → 3 找到片段 → 4 回答逐字出现
const TIMES = [500, 1300, 2300, 3000]

const AnswerDemo: FC<{ copy: Copy; question: Question }> = ({ copy, question }) => {
  const t = copy.hero
  const { phase, final, replay, reduce } = usePhases(TIMES, [question.id])
  const { typed } = useTyping(phase >= final ? question.answer : '', reduce)
  const spring = { type: 'spring' as const, stiffness: 260, damping: 20 }

  return (
    <DemoWindow
      title={t.window}
      replay={t.replay}
      replayLabel={t.replayLabel}
      onReplay={replay}
      toolbar={
        <div className="border-border flex items-center gap-2 border-b px-4 py-2.5 text-xs">
          <Library className="text-primary size-3.5" />
          <span className="text-foreground/80">{question.kb}</span>
          <HardDrive className="text-muted-foreground ml-auto size-3.5" />
        </div>
      }>
      <div className="flex flex-col gap-3">
        {phase >= 1 && (
          <motion.div
            key={`q-${question.id}`}
            initial={reduce ? false : { opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={spring}
            className="bg-primary text-primary-foreground ml-auto max-w-[85%] rounded-2xl rounded-br-sm px-3.5 py-2 text-sm">
            {question.question}
          </motion.div>
        )}

        {phase >= 2 && (
          <div className="text-muted-foreground flex items-center gap-1.5 text-xs" aria-live="polite">
            <CherryDot className="size-4" />
            {phase < 3 ? (
              <span className="inline-flex items-center gap-1.5">
                <Search className="size-3.5" />
                {t.searching}
                <ThinkingDots />
              </span>
            ) : (
              <span className="text-foreground/80 inline-flex items-center gap-1">
                <Check className="text-primary size-3.5" />
                {fill(t.found, { count: question.sources.length })}
              </span>
            )}
          </div>
        )}

        {phase >= 3 && (
          <div className="grid gap-2 sm:grid-cols-2">
            {question.sources.map(({ file, loc }, index) => (
              <motion.div
                key={file}
                initial={reduce ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: reduce ? 0 : index * 0.15 }}
                className="border-border bg-card flex items-center gap-2 rounded-lg border px-2.5 py-2 text-xs">
                <span className="bg-primary/10 text-primary flex size-5 shrink-0 items-center justify-center rounded text-[10px] font-semibold">
                  {index + 1}
                </span>
                <span className="min-w-0">
                  <span className="text-foreground block truncate">{file}</span>
                  <span className="text-muted-foreground block">{loc}</span>
                </span>
              </motion.div>
            ))}
          </div>
        )}

        {phase >= final && (
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="border-border bg-card rounded-2xl rounded-bl-sm border px-4 py-3 text-sm leading-7 shadow-lg">
            {/* 隐形全文撑住高度，打字效果叠在上面 */}
            <p className="relative">
              <span className="invisible">
                <Cited text={question.answer} />
              </span>
              <span className="absolute inset-0">
                <Cited text={typed} />
              </span>
            </p>
          </motion.div>
        )}
      </div>
    </DemoWindow>
  )
}

// ---------- 展示区：召回测试 ----------

const RecallTest: FC<{ copy: Copy }> = ({ copy }) => {
  const t = copy.showcase
  const [mode, setMode] = useState(t.modes[0].id)
  const key = mode as 'bm25' | 'embedding'
  const ranked = [...t.chunks].sort((a, b) => b[key] - a[key])
  const note = t.modes.find(({ id }) => id === mode)?.note

  return (
    <div className="border-border bg-card mx-auto mt-10 max-w-3xl rounded-2xl border p-4 shadow-[0_24px_60px_-30px_rgb(15_23_42/0.35)] sm:p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <label className="border-border bg-muted/40 flex flex-1 items-center gap-2 rounded-xl border px-3 py-2.5 text-sm">
          <Search className="text-muted-foreground size-4" />
          <span className="sr-only">{t.queryLabel}</span>
          <span className="text-foreground">{t.query}</span>
        </label>
        <OptionTabs
          label={t.modesLabel}
          options={t.modes}
          active={mode}
          onChange={setMode}
          className="bg-muted/50 shrink-0 rounded-xl"
        />
      </div>
      <p className="text-muted-foreground mt-3 text-xs leading-5">{note}</p>

      <ol className="mt-4 space-y-2">
        {ranked.map((chunk, index) => {
          const correct = 'correct' in chunk && chunk.correct
          const score = chunk[key]
          return (
            <motion.li
              layout
              key={chunk.id}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              className={cn(
                'flex items-start gap-3 rounded-xl border px-3 py-3',
                correct ? 'border-primary/40 bg-primary/5' : 'border-border'
              )}>
              <span
                className={cn(
                  'flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold',
                  index === 0 ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
                )}>
                {index + 1}
              </span>
              <span className="min-w-0 flex-1">
                <span className="text-muted-foreground flex flex-wrap items-center gap-2 text-xs">
                  {chunk.file}
                  {correct && (
                    <span className="text-primary inline-flex items-center gap-0.5 font-medium">
                      <Check className="size-3" />
                      {t.correct}
                    </span>
                  )}
                </span>
                <span className="text-foreground mt-1 block text-sm">{chunk.text}</span>
              </span>
              <span className="w-16 shrink-0 text-right">
                <span className="text-foreground block text-xs tabular-nums">{score.toFixed(2)}</span>
                <span className="bg-muted mt-1 block h-1 overflow-hidden rounded-full">
                  <motion.span
                    className={cn('block h-full rounded-full', correct ? 'bg-primary' : 'bg-foreground/30')}
                    animate={{ width: `${score * 100}%` }}
                    transition={{ duration: 0.5 }}
                  />
                </span>
              </span>
            </motion.li>
          )
        })}
      </ol>

      <ul className="border-border mt-6 grid gap-4 border-t pt-5 sm:grid-cols-2">
        {t.items.map(({ title, body }) => (
          <li key={title}>
            <p className="text-foreground text-sm font-semibold">{title}</p>
            <p className="text-muted-foreground mt-1 text-sm leading-6">{body}</p>
          </li>
        ))}
      </ul>
    </div>
  )
}

// ---------- 页面 ----------

export default function AiKnowledgeBaseLanding({ locale }: { locale: LandingLocale }) {
  usePageMeta('article:ai-knowledge-base')
  const copy: Copy = DATA[locale]
  const [active, setActive] = useState(copy.hero.questions[0].id)
  const question = copy.hero.questions.find(({ id }) => id === active) ?? copy.hero.questions[0]

  const heroAside = (
    <>
      <HeroCard>
        <p className="text-muted-foreground px-3 pt-2 text-xs">{copy.hero.questionsTitle}</p>
        <OptionTabs
          label={copy.hero.questionsLabel}
          options={copy.hero.questions}
          active={active}
          onChange={setActive}
        />
        <p className="text-foreground/85 px-4 pt-1 pb-3 text-sm leading-6">
          {locale === 'zh' ? `「${question.question}」` : `“${question.question}”`}
        </p>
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
        <p className="text-muted-foreground mx-auto mt-2 max-w-2xl text-sm">{copy.showcase.hint}</p>
      </div>
      <RecallTest copy={copy} />
    </section>
  )

  return (
    <UseCaseLayout
      copy={copy as LandingCommon}
      locale={locale}
      featureIcons={FEATURE_ICONS}
      heroAside={heroAside}
      heroDemo={<AnswerDemo copy={copy} question={question} />}
      showcase={showcase}
    />
  )
}
