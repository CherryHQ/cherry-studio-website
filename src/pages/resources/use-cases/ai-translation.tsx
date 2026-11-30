import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import {
  ArrowDown,
  Check,
  Columns2,
  Download,
  FileText,
  FileType,
  History,
  Image,
  Languages,
  ScanText,
  Sparkles,
  TextSelect
} from 'lucide-react'
import { type CSSProperties, type FC, useState } from 'react'

import { fill, getLanding, type LandingCommon, type LandingLocale } from '@/content/use-cases/landing'
import { usePageMeta } from '@/hooks/usePageMeta'
import { cn } from '@/lib/utils'
import {
  DemoWindow,
  DownloadButton,
  HeroCard,
  ThinkingDots,
  UseCaseLayout,
  usePhases
} from '@/pages/resources/use-cases/layout'

// 「AI 翻译」落地页（/resources/articles/ai-translation，文案在 src/content/use-cases/ai-translation.json）：
// 首屏三种翻译方式各有一段演示（划词翻译 / PDF 保留版式 / 截图和文档），展示区是四类 PDF 的原文→译文对比滑块。
// 示例 PDF 页面是用 HTML 画的示意，不是截图。中文站原文是英文、译文是中文；英文站反过来。

const DATA = getLanding('ai-translation')
type Copy = (typeof DATA)['zh']
type Doc = (typeof DATA)['docs'][number]
type DocId = Doc['id']
type PageText = Doc['en']
type PageLang = 'en' | 'zh'

const FEATURE_ICONS = [Columns2, Sparkles, History, Languages]
const MODE_ICONS = { selection: TextSelect, pdf: FileType, file: Image } as const

// ---------- 示意用的 PDF 页面：同一套版式，原文和译文只换文字 ----------

// 字号、间距都用 cqw（相对页面宽度），同一页放大缩小都不变形
const cq = (value: number) => `${value}cqw`

const ACCENT: Record<DocId, string> = {
  paper: '#3f5266',
  report: '#3d5a4c',
  manual: '#7a6243',
  lecture: '#5d5070'
}

const REPORT_NUMBERS = [
  ['4,218', '3,874'],
  ['(2,301)', '(2,155)'],
  ['1,917', '1,719'],
  ['(1,102)', '(1,048)'],
  ['652', '541']
]

const Lines: FC<{ widths: number[]; gap?: number }> = ({ widths, gap = 2.2 }) => (
  <div className="flex flex-col" style={{ gap: cq(gap) }}>
    {widths.map((width, index) => (
      <span key={index} className="block rounded-full bg-[#d9dde3]" style={{ width: `${width}%`, height: cq(1.5) }} />
    ))}
  </div>
)

const PageBody: FC<{ id: DocId; text: PageText; accent: string }> = ({ id, text, accent }) => {
  if (id === 'paper') {
    return (
      <>
        <Lines widths={[100, 96, 98, 72]} />
        <p
          className="rounded text-center font-serif text-[#2b3138] italic"
          style={{ margin: `${cq(4)} 0`, padding: cq(2.5), fontSize: cq(3.6), background: '#f3f5f8' }}>
          Attn(q) = softmax(qKᵀ / √d) · V&nbsp;&nbsp;&nbsp;(4)
        </p>
        <svg viewBox="0 0 100 46" className="w-full" aria-hidden="true">
          <rect x="0" y="0" width="100" height="46" fill="#fafbfc" />
          {[10, 22, 34].map((y) => (
            <line key={y} x1="8" x2="96" y1={y} y2={y} stroke="#e6e9ee" strokeWidth="0.5" />
          ))}
          <path d="M8 8 C 25 26, 45 34, 96 38" fill="none" stroke={accent} strokeWidth="1.6" />
          <path d="M8 10 C 30 22, 50 28, 96 31" fill="none" stroke="#c9a46b" strokeWidth="1.6" strokeDasharray="3 2" />
        </svg>
        <p className="text-center text-[#5b6470]" style={{ fontSize: cq(3), marginTop: cq(1.5) }}>
          {text.items[0]}
        </p>
        <p className="text-[#38404a]" style={{ fontSize: cq(3.3), margin: `${cq(3.5)} 0 ${cq(2)}` }}>
          {text.items[1]} {text.note}
        </p>
        <Lines widths={[98, 90, 60]} />
      </>
    )
  }
  if (id === 'report') {
    return (
      <>
        <div
          className="grid font-semibold text-white"
          style={{
            gridTemplateColumns: '1fr auto auto',
            gap: cq(3),
            padding: `${cq(1.8)} ${cq(2.5)}`,
            fontSize: cq(3),
            background: accent
          }}>
          <span>{text.subtitle}</span>
          <span>2025</span>
          <span>2024</span>
        </div>
        {text.items.map((item, index) => (
          <div
            key={item}
            className={cn('grid border-b border-[#e3e6ea]', (index === 2 || index === 4) && 'font-semibold')}
            style={{
              gridTemplateColumns: '1fr auto auto',
              gap: cq(3),
              padding: `${cq(2)} ${cq(2.5)}`,
              fontSize: cq(3.3),
              background: index === 4 ? '#eef3f0' : undefined
            }}>
            <span className="text-[#2b3138]">{item}</span>
            <span className="text-right text-[#2b3138] tabular-nums">{REPORT_NUMBERS[index][0]}</span>
            <span className="text-right text-[#6b7480] tabular-nums">{REPORT_NUMBERS[index][1]}</span>
          </div>
        ))}
        <p className="text-[#5b6470]" style={{ fontSize: cq(3), margin: `${cq(3)} 0` }}>
          {text.note}
        </p>
        <Lines widths={[100, 94, 97, 52]} />
      </>
    )
  }
  if (id === 'manual') {
    return (
      <>
        <div className="grid items-start" style={{ gridTemplateColumns: '1fr 38%', gap: cq(4) }}>
          <ol className="flex flex-col" style={{ gap: cq(3) }}>
            {text.items.map((item, index) => (
              <li key={item} className="flex items-start text-[#2b3138]" style={{ gap: cq(2), fontSize: cq(3.4) }}>
                <span
                  className="flex shrink-0 items-center justify-center rounded-full font-semibold text-white"
                  style={{ width: cq(5), height: cq(5), fontSize: cq(2.8), background: accent }}>
                  {index + 1}
                </span>
                {item}
              </li>
            ))}
          </ol>
          <svg viewBox="0 0 60 70" className="w-full" aria-hidden="true">
            <rect x="0" y="0" width="60" height="70" rx="3" fill="#f6f3ee" />
            <rect x="14" y="10" width="32" height="44" rx="4" fill="none" stroke={accent} strokeWidth="1.6" />
            <circle cx="30" cy="44" r="4" fill="none" stroke={accent} strokeWidth="1.4" />
            <rect x="19" y="16" width="22" height="16" rx="1.5" fill="#e8e1d6" />
            <path d="M8 60 H52" stroke="#c9bba5" strokeWidth="1.2" />
          </svg>
        </div>
        <div
          className="flex items-start rounded border"
          style={{
            margin: `${cq(4)} 0`,
            padding: cq(2.5),
            gap: cq(2),
            fontSize: cq(3.1),
            borderColor: '#e2c48f',
            background: '#fbf5ea',
            color: '#6d5222'
          }}>
          <span className="font-bold">!</span>
          {text.note}
        </div>
        <Lines widths={[96, 88, 70]} />
      </>
    )
  }
  return (
    <>
      <div
        className="rounded border-l-4"
        style={{
          padding: cq(3),
          fontSize: cq(3.4),
          borderColor: accent,
          background: '#f4f2f7',
          color: '#2b3138',
          marginBottom: cq(4)
        }}>
        {text.subtitle}
      </div>
      <div className="grid items-center" style={{ gridTemplateColumns: '1fr 40%', gap: cq(4) }}>
        <ul className="flex flex-col" style={{ gap: cq(2.5) }}>
          {text.items.map((item) => (
            <li key={item} className="flex items-center text-[#2b3138]" style={{ gap: cq(2), fontSize: cq(3.4) }}>
              <span className="shrink-0 rounded-full" style={{ width: cq(1.6), height: cq(1.6), background: accent }} />
              {item}
            </li>
          ))}
        </ul>
        <svg viewBox="0 0 60 50" className="w-full" aria-hidden="true">
          <path d="M8 4 V44 H56" fill="none" stroke="#9aa1ab" strokeWidth="1" />
          <path d="M8 10 C 28 12, 44 24, 50 44" fill="none" stroke={accent} strokeWidth="1.8" />
          <circle cx="30" cy="20" r="2.4" fill="#c9a46b" />
        </svg>
      </div>
      <p className="text-[#5b6470] italic" style={{ fontSize: cq(3.1), margin: `${cq(4)} 0 ${cq(2.5)}` }}>
        {text.note}
      </p>
      <Lines widths={[100, 82]} />
    </>
  )
}

// 一页「PDF」。纸张在深色模式下也是白的，和真实 PDF 一样
const DocPage: FC<{ doc: Doc; lang: PageLang; label: string; className?: string; style?: CSSProperties }> = ({
  doc,
  lang,
  label,
  className,
  style
}) => {
  const text = doc[lang]
  const accent = ACCENT[doc.id]
  return (
    <div
      role="img"
      aria-label={label}
      className={cn(
        'relative aspect-[3/4] w-full overflow-hidden bg-white text-left [container-type:inline-size]',
        className
      )}
      style={style}>
      <div className="flex h-full flex-col" style={{ padding: `${cq(7)} ${cq(8)} ${cq(5)}` }}>
        <div
          className="flex items-center justify-between border-b text-[#8a919b]"
          style={{ fontSize: cq(2.6), paddingBottom: cq(1.5), borderColor: accent }}>
          <span>{text.header}</span>
          <span className="rounded-sm" style={{ width: cq(7), height: cq(2.4), background: accent, opacity: 0.6 }} />
        </div>
        <p className="font-bold" style={{ fontSize: cq(6), color: accent, marginTop: cq(5), lineHeight: 1.2 }}>
          {text.title}
        </p>
        {doc.id === 'paper' || doc.id === 'manual' ? (
          <p className="font-semibold text-[#38404a]" style={{ fontSize: cq(3.6), margin: `${cq(2)} 0 ${cq(4)}` }}>
            {text.subtitle}
          </p>
        ) : (
          <span style={{ height: cq(4) }} />
        )}
        <PageBody id={doc.id} text={text} accent={accent} />
        <p className="mt-auto text-center text-[#9aa1ab]" style={{ fontSize: cq(2.6) }}>
          {text.footer}
        </p>
      </div>
    </div>
  )
}

// ---------- 首屏演示 1：划词翻译 ----------

// 阶段：1 选中文字 → 2 弹出工具栏 → 3 点「翻译」→ 4 译文出现
const SELECTION_TIMES = [600, 1500, 2300, 2900]

const SelectionDemo: FC<{ copy: Copy }> = ({ copy }) => {
  const t = copy.hero.selection
  const { phase, final, run, replay, reduce } = usePhases(SELECTION_TIMES, [])
  return (
    <DemoWindow title={t.window} replay={copy.hero.replay} replayLabel={copy.hero.replayLabel} onReplay={replay}>
      <div className="rounded-xl bg-white p-5 text-left shadow-inner ring-1 ring-black/5 sm:p-7">
        <div className="mb-4 h-2 w-1/3 rounded-full bg-[#d9dde3]" />
        <p className="font-serif text-[15px] leading-8 text-[#2b3138]">
          {t.before}
          <span className="relative">
            <motion.span
              key={run}
              className="bg-primary/20 absolute inset-y-0 left-0 -z-0 rounded-sm"
              initial={reduce ? false : { width: '0%' }}
              animate={{ width: phase >= 1 ? '100%' : '0%' }}
              transition={{ duration: 0.7, ease: 'easeOut' }}
            />
            <span className="relative">{t.selected}</span>
          </span>
          {t.after}
        </p>
        <div className="mt-4 space-y-2">
          <div className="h-2 w-full rounded-full bg-[#e6e9ee]" />
          <div className="h-2 w-4/5 rounded-full bg-[#e6e9ee]" />
        </div>
      </div>

      <AnimatePresence>
        {phase >= 2 && (
          <motion.div
            key={`toolbar-${run}`}
            initial={reduce ? false : { opacity: 0, y: 8, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            className="border-border bg-card relative z-10 mx-auto -mt-3 flex w-fit gap-1 rounded-xl border p-1 shadow-lg">
            {t.toolbar.map((action, index) => (
              <span
                key={action}
                className={cn(
                  'rounded-lg px-2.5 py-1 text-xs transition-colors',
                  index === 0 && phase >= 3 ? 'bg-primary text-primary-foreground' : 'text-foreground/80'
                )}>
                {action}
              </span>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {phase >= final && (
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 260, damping: 22 }}
          className="border-border bg-card mt-3 rounded-xl border p-4 shadow-xl">
          <p className="text-primary flex items-center gap-1.5 text-xs font-medium">
            <Languages className="size-3.5" />
            {t.resultLabel}
          </p>
          <p className="text-foreground mt-2 text-sm leading-7">{t.result}</p>
        </motion.div>
      )}
    </DemoWindow>
  )
}

// ---------- 首屏演示 2：PDF 保留版式翻译 ----------

// 阶段：1 文件落进输入框 → 2～6 五个处理阶段依次完成 → 7 双栏出现，译文从左往右刷出来 → 8 提示已保存
const PDF_TIMES = [500, 1300, 1800, 2400, 2950, 3450, 4000, 5000]
const SPLIT_PHASE = 7

const PdfDemo: FC<{ copy: Copy; doc: Doc; source: PageLang; target: PageLang }> = ({ copy, doc, source, target }) => {
  const t = copy.hero.pdf
  const item = copy.showcase.items.find(({ id }) => id === doc.id) ?? copy.showcase.items[0]
  const { phase, final, run, replay, reduce } = usePhases(PDF_TIMES, [doc.id])
  const doneStages = Math.max(0, Math.min(t.stages.length, phase - 2))

  return (
    <DemoWindow
      title={t.window}
      replay={copy.hero.replay}
      replayLabel={copy.hero.replayLabel}
      onReplay={replay}
      toolbar={
        <div className="border-border flex items-center gap-2 border-b px-4 py-2.5 text-xs">
          <span className="border-border text-foreground/80 rounded-md border px-2.5 py-1">{t.from}</span>
          <Languages className="text-muted-foreground size-3.5" />
          <span className="border-border text-foreground/80 rounded-md border px-2.5 py-1">{t.to}</span>
          <span className="bg-primary text-primary-foreground ml-auto rounded-md px-3 py-1 font-medium">
            {t.translate}
          </span>
        </div>
      }>
      <AnimatePresence mode="wait" initial={false}>
        {phase < SPLIT_PHASE ? (
          <motion.div
            key={`drop-${doc.id}-${run}`}
            exit={reduce ? undefined : { opacity: 0, scale: 0.97 }}
            transition={{ duration: 0.25 }}
            className={cn(
              'flex min-h-[390px] flex-col items-center justify-center gap-6 rounded-xl border-2 border-dashed transition-colors',
              phase >= 1 ? 'border-primary/40 bg-primary/5' : 'border-border'
            )}>
            {phase < 1 ? (
              <p className="text-muted-foreground text-sm">{t.drop}</p>
            ) : (
              <motion.div
                initial={reduce ? false : { opacity: 0, x: -80, y: -60, rotate: -14 }}
                animate={{ opacity: 1, x: 0, y: 0, rotate: 0 }}
                transition={{ type: 'spring', stiffness: 260, damping: 20 }}
                className="border-border bg-card flex items-center gap-3 rounded-xl border px-4 py-3 shadow-lg">
                <span className="bg-primary/10 text-primary flex size-9 items-center justify-center rounded-lg">
                  <FileText className="size-5" />
                </span>
                <span>
                  <span className="text-foreground block text-sm font-medium">{item.file}</span>
                  <span className="text-muted-foreground block text-xs">
                    {doc.pages} {t.pagesUnit}
                  </span>
                </span>
              </motion.div>
            )}

            {phase >= 2 && (
              <motion.div
                initial={reduce ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-[88%]">
                <div className="bg-muted h-1.5 overflow-hidden rounded-full">
                  <motion.div
                    className="bg-primary h-full rounded-full"
                    animate={{ width: `${((doneStages + 0.5) / t.stages.length) * 100}%` }}
                    transition={{ duration: 0.4 }}
                  />
                </div>
                <ol className="mt-3 flex justify-between gap-1 text-[11px] sm:text-xs" aria-live="polite">
                  {t.stages.map((stage, index) => (
                    <li
                      key={stage}
                      className={cn(
                        'flex items-center gap-1 transition-colors',
                        index < doneStages
                          ? 'text-foreground/80'
                          : index === doneStages
                            ? 'text-primary font-medium'
                            : 'text-muted-foreground/60'
                      )}>
                      {index < doneStages && <Check className="text-primary size-3" />}
                      {stage}
                    </li>
                  ))}
                </ol>
              </motion.div>
            )}
          </motion.div>
        ) : (
          <motion.div
            key={`split-${doc.id}-${run}`}
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            className="grid grid-cols-2 gap-3">
            <div>
              <p className="text-muted-foreground mb-1.5 text-xs">{t.original}</p>
              <DocPage
                doc={doc}
                lang={source}
                label={fill(copy.showcase.pageLabel, { label: item.title, lang: t.original })}
                className="border-border rounded-md border shadow-sm"
              />
            </div>
            <div>
              <p className="text-muted-foreground mb-1.5 flex items-center justify-between text-xs">
                {t.translated}
                <Download className="size-3.5" />
              </p>
              <motion.div
                initial={reduce ? false : { clipPath: 'inset(0 100% 0 0)' }}
                animate={{ clipPath: 'inset(0 0% 0 0)' }}
                transition={{ duration: 0.9, ease: 'easeInOut' }}>
                <DocPage
                  doc={doc}
                  lang={target}
                  label={fill(copy.showcase.pageLabel, { label: item.title, lang: t.translated })}
                  className="border-border rounded-md border shadow-sm"
                />
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {phase >= final && (
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 16, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ type: 'spring', stiffness: 380, damping: 16 }}
          className="border-border bg-card absolute right-6 bottom-6 z-10 flex items-center gap-2 rounded-xl border px-3 py-2 shadow-xl">
          <span className="bg-primary/10 text-primary flex size-8 items-center justify-center rounded-lg">
            <Check className="size-4" />
          </span>
          <span>
            <span className="text-foreground block text-sm font-medium">{t.saved}</span>
            <span className="text-muted-foreground block text-xs">{t.savedNote}</span>
          </span>
        </motion.div>
      )}
    </DemoWindow>
  )
}

// ---------- 首屏演示 3：截图和文档 ----------

// 阶段：1～3 三个文件依次落下 → 4 OCR 识别出原文 → 5 译文出现
const FILE_TIMES = [400, 750, 1100, 2000, 3000]

const FileDemo: FC<{ copy: Copy }> = ({ copy }) => {
  const t = copy.hero.file
  const { phase, final, replay, reduce } = usePhases(FILE_TIMES, [])
  const icons = [Image, FileText, FileType]
  return (
    <DemoWindow title={t.window} replay={copy.hero.replay} replayLabel={copy.hero.replayLabel} onReplay={replay}>
      <div className="flex flex-wrap gap-2">
        {t.files.map((file, index) => {
          const Icon = icons[index % icons.length]
          return phase >= index + 1 ? (
            <motion.span
              key={file}
              initial={reduce ? false : { opacity: 0, y: -24, rotate: index % 2 ? 6 : -6 }}
              animate={{ opacity: 1, y: 0, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 300, damping: 18 }}
              className={cn(
                'border-border bg-card flex items-center gap-2 rounded-lg border px-3 py-2 text-xs shadow-sm',
                index === 0 && 'border-primary/40 ring-primary/20 ring-2'
              )}>
              <Icon className={cn('size-4', index === 0 ? 'text-primary' : 'text-muted-foreground')} />
              {file}
            </motion.span>
          ) : null
        })}
      </div>

      {phase >= 3 && (
        <div className="mt-5 grid gap-3">
          <motion.div
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            className="relative overflow-hidden rounded-xl bg-[#1e2430] p-4 font-mono text-[12px] leading-6 text-[#e6e9ee]">
            {phase < 4 && (
              <motion.span
                className="bg-primary/70 absolute inset-x-0 top-0 h-0.5"
                animate={reduce ? undefined : { y: [0, 96, 0] }}
                transition={{ duration: 1.4, repeat: Number.POSITIVE_INFINITY }}
              />
            )}
            <p className="text-[11px] text-[#9aa1ab]">
              {phase < 4 ? (
                <span className="inline-flex items-center gap-1.5">
                  <ScanText className="size-3.5" />
                  {t.ocr}
                  <ThinkingDots />
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5">
                  <Check className="size-3.5" />
                  {t.ocr}
                </span>
              )}
            </p>
            <p className={cn('mt-2 transition-opacity duration-500', phase >= 4 ? 'opacity-100' : 'opacity-20')}>
              {t.recognized}
            </p>
          </motion.div>

          {phase >= final && (
            <motion.div
              initial={reduce ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 260, damping: 22 }}
              className="border-border bg-card rounded-xl border p-4 shadow-lg">
              <p className="text-primary flex items-center gap-1.5 text-xs font-medium">
                <Languages className="size-3.5" />
                {t.resultLabel}
              </p>
              <p className="text-foreground mt-2 text-sm leading-7">{t.result}</p>
            </motion.div>
          )}
        </div>
      )}
    </DemoWindow>
  )
}

// ---------- 展示区：四类 PDF 的原文 → 译文对比 ----------

const CompareCard: FC<{ copy: Copy; doc: Doc; source: PageLang; target: PageLang }> = ({
  copy,
  doc,
  source,
  target
}) => {
  const reduce = useReducedMotion() ?? false
  const t = copy.showcase
  const item = t.items.find(({ id }) => id === doc.id) ?? t.items[0]
  // position 是译文从哪里开始盖住原文（百分比）：100 = 全是原文，0 = 全是译文
  const [position, setPosition] = useState(reduce ? 0 : 100)
  const [touched, setTouched] = useState(false)

  return (
    <motion.li
      className="flex flex-col"
      // 进入视野时从原文刷成译文，停在完整的译文上；拖动分隔线可以来回对比
      onViewportEnter={() => {
        if (reduce || touched) return
        window.setTimeout(() => setPosition(0), 350)
      }}
      viewport={{ once: true, amount: 0.6 }}>
      <div className="border-border relative overflow-hidden rounded-xl border shadow-[0_20px_50px_-30px_rgb(15_23_42/0.45)]">
        <DocPage doc={doc} lang={source} label={fill(t.pageLabel, { label: item.title, lang: t.original })} />
        <div
          className="absolute inset-0 transition-[clip-path] duration-[1100ms] ease-in-out"
          style={{ clipPath: `inset(0 0 0 ${position}%)`, transitionDuration: touched ? '0ms' : undefined }}>
          <DocPage doc={doc} lang={target} label={fill(t.pageLabel, { label: item.title, lang: t.translated })} />
        </div>
        <span className="pointer-events-none absolute top-2 left-2 rounded-full bg-slate-900/70 px-2 py-0.5 text-[11px] text-white">
          {t.original}
        </span>
        <span className="bg-primary/90 pointer-events-none absolute top-2 right-2 rounded-full px-2 py-0.5 text-[11px] text-white">
          {t.translated}
        </span>
        <div
          className="pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-white shadow-[0_0_0_1px_rgb(15_23_42/0.15)]"
          style={{
            left: `${Math.min(96, Math.max(4, position))}%`,
            transition: touched ? 'none' : 'left 1100ms ease-in-out'
          }}>
          <span className="border-border absolute top-1/2 left-1/2 flex size-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border bg-white text-slate-600 shadow-md">
            <Columns2 className="size-4" />
          </span>
        </div>
        <input
          type="range"
          min={0}
          max={100}
          value={position}
          aria-label={fill(t.slider, { label: item.title })}
          onChange={(event) => {
            setTouched(true)
            setPosition(Number(event.target.value))
          }}
          className="absolute inset-0 size-full cursor-ew-resize opacity-0"
        />
      </div>
      <h3 className="text-foreground mt-4 font-semibold">{item.title}</h3>
      <p className="text-muted-foreground mt-1 text-sm leading-6">{item.body}</p>
      <p className="text-muted-foreground/80 mt-1 text-xs">{item.example}</p>
    </motion.li>
  )
}

// ---------- 页面 ----------

export default function AiTranslationLanding({ locale }: { locale: LandingLocale }) {
  usePageMeta('article:ai-translation')
  const copy: Copy = DATA[locale]
  const [source, target]: [PageLang, PageLang] = locale === 'zh' ? ['en', 'zh'] : ['zh', 'en']
  const [mode, setMode] = useState<string>('pdf')
  const [docId, setDocId] = useState<DocId>('report')
  const doc = DATA.docs.find(({ id }) => id === docId) ?? DATA.docs[0]

  const heroAside = (
    <>
      <HeroCard>
        <div role="tablist" aria-label={copy.hero.modesLabel} className="grid gap-1">
          {copy.hero.modes.map(({ id, label, situation, how }) => {
            const Icon = MODE_ICONS[id as keyof typeof MODE_ICONS]
            const active = id === mode
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setMode(id)}
                className={cn(
                  'flex items-start gap-3 rounded-xl px-3 py-2.5 text-left transition-colors',
                  active ? 'bg-primary/10' : 'hover:bg-muted'
                )}>
                <Icon className={cn('mt-0.5 size-4 shrink-0', active ? 'text-primary' : 'text-muted-foreground')} />
                <span className="min-w-0">
                  <span className={cn('block text-sm', active ? 'text-primary font-medium' : 'text-foreground')}>
                    {label}
                    <span className="text-muted-foreground ml-2 text-xs font-normal">{situation}</span>
                  </span>
                  {active && <span className="text-muted-foreground mt-0.5 block text-xs leading-5">{how}</span>}
                </span>
              </button>
            )
          })}
        </div>
        {mode === 'pdf' && (
          <div className="border-border mt-1 flex flex-wrap gap-1 border-t px-2 pt-2 pb-1">
            {copy.showcase.items.map(({ id, title }) => (
              <button
                key={id}
                type="button"
                onClick={() => setDocId(id as DocId)}
                aria-pressed={id === docId}
                className={cn(
                  'rounded-full border px-2.5 py-1 text-xs transition-colors',
                  id === docId
                    ? 'border-primary/40 text-primary bg-primary/5'
                    : 'border-border text-muted-foreground hover:text-foreground'
                )}>
                {title}
              </button>
            ))}
          </div>
        )}
      </HeroCard>
      <div className="mt-6 flex flex-wrap gap-3">
        <DownloadButton locale={locale} />
        <a
          href="#examples"
          className="border-border text-foreground hover:bg-muted inline-flex items-center gap-1.5 rounded-full border px-5 py-2.5 text-sm transition-colors">
          <ArrowDown className="size-4" />
          {copy.showcase.title.split(/[:：]/)[0]}
        </a>
      </div>
    </>
  )

  const heroDemo =
    mode === 'selection' ? (
      <SelectionDemo copy={copy} />
    ) : mode === 'file' ? (
      <FileDemo copy={copy} />
    ) : (
      <PdfDemo copy={copy} doc={doc} source={source} target={target} />
    )

  const showcase = (
    <section id="examples" className="mx-auto max-w-6xl scroll-mt-24 px-4 pt-24 sm:px-6 lg:px-8">
      <div className="text-center">
        <h2 className="text-foreground text-3xl font-semibold tracking-tight">{copy.showcase.title}</h2>
        <p className="text-muted-foreground mt-2 text-sm">{copy.showcase.hint}</p>
      </div>
      <ul className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
        {DATA.docs.map((item) => (
          <CompareCard key={item.id} copy={copy} doc={item} source={source} target={target} />
        ))}
      </ul>
    </section>
  )

  return (
    <UseCaseLayout
      copy={copy as LandingCommon}
      locale={locale}
      featureIcons={FEATURE_ICONS}
      heroAside={heroAside}
      heroDemo={heroDemo}
      showcase={showcase}
    />
  )
}
