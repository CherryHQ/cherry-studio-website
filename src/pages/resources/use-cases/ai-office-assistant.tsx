import { motion, useReducedMotion } from 'framer-motion'
import {
  ArrowRight,
  CalendarClock,
  Check,
  ClipboardList,
  Copy as CopyIcon,
  Eye,
  FileSpreadsheet,
  FileText,
  FolderOpen,
  Languages,
  NotebookPen,
  Presentation,
  ScanSearch,
  Wrench
} from 'lucide-react'
import { type FC, useState } from 'react'

import { fill, getLanding, type LandingCommon, type LandingLocale } from '@/content/use-cases/landing'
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
  usePhases,
  useTyping
} from '@/pages/resources/use-cases/layout'

// 「AI 办公助手」落地页（/resources/articles/ai-office-assistant，文案在 src/content/use-cases/ai-office-assistant.json）：
// 首屏和 AI PPT 页一样是「提示词 → 读文件 → 交付文件」动画（四个任务可切换，右侧按文件类型画出预览），
// 展示区是六类办公任务的「交给它 → 拿回来」卡片。

const DATA = getLanding('ai-office-assistant')
type Copy = (typeof DATA)['zh']
type Task = Copy['hero']['tasks'][number]

const FEATURE_ICONS = [FolderOpen, Eye, CalendarClock, Wrench]
const TASK_ICONS = [NotebookPen, FileText, ScanSearch, FileSpreadsheet, Presentation, Languages]
const OUTPUT_ICONS: Record<string, typeof FileText> = {
  list: ClipboardList,
  doc: FileText,
  review: ScanSearch,
  sheet: FileSpreadsheet
}

// 生成文件的预览：按 kind 画成待办清单、文档、审阅意见或表格
const OutputPreview: FC<{ output: Task['output']; reduce: boolean }> = ({ output, reduce }) => {
  const item = (index: number) => ({
    initial: reduce ? false : { opacity: 0, x: -8 },
    animate: { opacity: 1, x: 0 },
    transition: { delay: reduce ? 0 : 0.15 + index * 0.12 }
  })

  if (output.kind === 'sheet') {
    const [head, ...rows] = output.lines.map((line) => line.split('|'))
    const max = Math.max(...rows.slice(0, -1).flatMap((row) => row.slice(1).map(Number)))
    return (
      <div className="overflow-hidden rounded-lg border border-[#cfe3d6] bg-white text-[11px] text-[#2b3138]">
        <div className="grid grid-cols-4 bg-[#2f6b4f] font-semibold text-white">
          {head.map((cell) => (
            <span key={cell} className="px-2 py-1.5">
              {cell}
            </span>
          ))}
        </div>
        {rows.map((row, index) => (
          <motion.div
            key={row[0]}
            {...item(index)}
            className={cn(
              'grid grid-cols-4 border-t border-[#e3ece6]',
              index === rows.length - 1 && 'bg-[#eef5f0] font-semibold'
            )}>
            {row.map((cell, cellIndex) => (
              <span key={`${row[0]}-${cellIndex}`} className={cn('px-2 py-1.5', cellIndex > 0 && 'tabular-nums')}>
                {cell}
              </span>
            ))}
          </motion.div>
        ))}
        {/* 月度趋势小图 */}
        <div className="flex h-14 items-end gap-3 border-t border-[#e3ece6] px-3 pt-2 pb-1.5">
          {rows.slice(0, -1).map((row) => (
            <div key={row[0]} className="flex flex-1 items-end gap-0.5">
              {row.slice(1).map((cell, cellIndex) => (
                <motion.span
                  key={`${row[0]}-bar-${cellIndex}`}
                  className="flex-1 rounded-t-sm bg-[#4f8f6f]"
                  style={{ opacity: 0.5 + cellIndex * 0.25 }}
                  initial={reduce ? false : { height: 0 }}
                  animate={{ height: `${(Number(cell) / max) * 40}px` }}
                  transition={{ delay: reduce ? 0 : 0.5 + cellIndex * 0.1, duration: 0.5 }}
                />
              ))}
            </div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="rounded-lg bg-white p-3.5 text-[12px] leading-5 text-[#2b3138] ring-1 ring-black/5">
      <p className="mb-2 text-[13px] font-semibold">{output.title}</p>
      <ul className="space-y-1.5">
        {output.lines.map((line, index) => (
          <motion.li key={line} {...item(index)} className="flex items-start gap-2">
            {output.kind === 'list' ? (
              <span className="mt-0.5 flex size-3.5 shrink-0 items-center justify-center rounded border border-[#9aa1ab]" />
            ) : output.kind === 'review' ? (
              <span className="mt-1 size-2 shrink-0 rounded-full bg-[#e0a33a]" />
            ) : (
              <span className="mt-2 h-0.5 w-2 shrink-0 bg-[#9aa1ab]" />
            )}
            <span>{line}</span>
          </motion.li>
        ))}
      </ul>
    </div>
  )
}

// ---------- 首屏：处理过程 ----------

// 阶段：1 用户消息 → 2 读取文件 → 3 处理中 → 4 弹出文件 → 5 预览展开
const TIMES = [600, 1400, 2200, 3300, 3800]

const TaskDemo: FC<{ copy: Copy; task: Task }> = ({ copy, task }) => {
  const t = copy.hero
  const { phase, final, replay, reduce } = usePhases(TIMES, [task.id])
  const OutputIcon = OUTPUT_ICONS[task.output.kind] ?? FileText
  const spring = { type: 'spring' as const, stiffness: 260, damping: 20 }

  return (
    <DemoWindow title={t.window} replay={t.replay} replayLabel={t.replayLabel} onReplay={replay}>
      <div className="flex flex-col gap-3">
        {phase >= 1 && (
          <motion.div
            key={`msg-${task.id}`}
            initial={reduce ? false : { opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={spring}
            className="bg-primary text-primary-foreground ml-auto max-w-[85%] rounded-2xl rounded-br-sm px-3.5 py-2 text-sm">
            {task.short}
          </motion.div>
        )}

        {phase >= 2 && (
          <motion.div initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} className="space-y-2">
            <p className="text-muted-foreground flex items-center gap-1.5 text-xs">
              <CherryDot className="size-4" />
              {fill(t.readFiles, { count: task.files.length })}
            </p>
            <div className="flex flex-wrap gap-1.5">
              {task.files.map((file, index) => (
                <motion.span
                  key={file}
                  initial={reduce ? false : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: reduce ? 0 : index * 0.12 }}
                  className="border-border bg-muted/60 text-foreground/80 rounded-md border px-2 py-0.5 text-xs">
                  {file}
                </motion.span>
              ))}
            </div>
          </motion.div>
        )}

        {phase >= 3 && (
          <p className="text-muted-foreground text-xs" aria-live="polite">
            {phase < 4 ? (
              <span className="inline-flex items-center gap-1.5">
                {t.working}
                <ThinkingDots />
              </span>
            ) : (
              <span className="text-foreground/80 inline-flex items-center gap-1">
                <Check className="text-primary size-3.5" />
                {t.done}
              </span>
            )}
          </p>
        )}

        {phase >= 4 && (
          <motion.div
            initial={reduce ? false : { scale: 0.6, opacity: 0, rotate: -6 }}
            animate={{ scale: 1, opacity: 1, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 380, damping: 16 }}
            className="border-border bg-card rounded-xl border p-2 shadow-xl">
            <div className="flex items-center gap-2 px-1.5 pt-1 pb-2">
              <span className="bg-primary/10 text-primary flex size-8 items-center justify-center rounded-lg">
                <OutputIcon className="size-4" />
              </span>
              <span className="min-w-0">
                <span className="text-foreground block truncate text-sm font-medium">{task.output.file}</span>
                <span className="text-muted-foreground block text-xs">{t.fileNote}</span>
              </span>
            </div>
            {phase >= final && <OutputPreview output={task.output} reduce={reduce} />}
          </motion.div>
        )}
      </div>
    </DemoWindow>
  )
}

// ---------- 页面 ----------

export default function AiOfficeAssistantLanding({ locale }: { locale: LandingLocale }) {
  useArticleMeta('ai-office-assistant')
  const copy: Copy = DATA[locale]
  const reduce = useReducedMotion() ?? false
  const [active, setActive] = useState(copy.hero.tasks[0].id)
  const [copied, setCopied] = useState(false)
  const task = copy.hero.tasks.find(({ id }) => id === active) ?? copy.hero.tasks[0]
  const { typed, done } = useTyping(task.prompt, reduce)

  const copyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(task.prompt)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1600)
    } catch {
      setCopied(false)
    }
  }

  const heroAside = (
    <HeroCard>
      <OptionTabs label={copy.hero.tasksLabel} options={copy.hero.tasks} active={active} onChange={setActive} />
      {/* 隐形全文撑住高度，打字效果叠在上面，切换任务时不跳动 */}
      <p className="text-foreground/85 relative px-4 pt-3 pb-4 leading-7">
        <span className="invisible">{task.prompt}</span>
        <span className="absolute inset-x-4 top-3" aria-live="off">
          {typed}
          {!done && <span className="bg-primary ml-0.5 inline-block h-4 w-0.5 animate-pulse align-middle" />}
        </span>
      </p>
      <div className="border-border flex flex-wrap items-center justify-between gap-3 border-t px-3 pt-3 pb-1">
        <span className="text-muted-foreground text-xs">{copy.hero.pasteHint}</span>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={copyPrompt}
            className="border-border text-foreground hover:bg-muted inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-sm transition-colors">
            {copied ? <Check className="size-4" /> : <CopyIcon className="size-4" />}
            {copied ? copy.hero.copied : copy.hero.copy}
          </button>
          <DownloadButton locale={locale} className="px-4 py-2" />
        </div>
      </div>
    </HeroCard>
  )

  const showcase = (
    <section className="mx-auto max-w-5xl px-4 pt-24 sm:px-6">
      <div className="text-center">
        <h2 className="text-foreground text-3xl font-semibold tracking-tight">{copy.showcase.title}</h2>
        <p className="text-muted-foreground mt-2 text-sm">{copy.showcase.hint}</p>
      </div>
      <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {copy.showcase.items.map(({ title, give, get }, index) => {
          const Icon = TASK_ICONS[index % TASK_ICONS.length]
          return (
            <motion.li
              key={title}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.5 }}
              transition={{ delay: (index % 3) * 0.08 }}
              whileHover={{ y: -4 }}
              className="group border-border hover:border-primary/30 rounded-2xl border p-5 transition-colors">
              <span className="bg-primary/10 text-primary flex size-9 items-center justify-center rounded-xl">
                <Icon className="size-4" />
              </span>
              <p className="text-foreground mt-4 font-semibold">{title}</p>
              <div className="mt-3 grid grid-cols-[1fr_auto_1fr] items-start gap-2 text-sm leading-6">
                <span>
                  <span className="text-muted-foreground block text-xs">{copy.showcase.give}</span>
                  <span className="text-foreground/80">{give}</span>
                </span>
                <ArrowRight className="text-primary/60 mt-5 size-4 transition-transform group-hover:translate-x-0.5" />
                <span>
                  <span className="text-muted-foreground block text-xs">{copy.showcase.get}</span>
                  <span className="text-foreground font-medium">{get}</span>
                </span>
              </div>
            </motion.li>
          )
        })}
      </ul>
    </section>
  )

  return (
    <UseCaseLayout
      copy={copy as LandingCommon}
      locale={locale}
      featureIcons={FEATURE_ICONS}
      heroAside={heroAside}
      heroDemo={<TaskDemo copy={copy} task={task} />}
      showcase={showcase}
    />
  )
}
