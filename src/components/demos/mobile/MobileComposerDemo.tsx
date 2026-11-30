import { AnimatePresence, m } from 'framer-motion'
import {
  AtSign,
  Boxes,
  Check,
  ChevronRight,
  Copy,
  createLucideIcon,
  Ellipsis,
  FileText,
  Folder,
  Plus,
  RotateCcw,
  Split,
  ToolCase,
  Volume2
} from 'lucide-react'
import { Fragment, type KeyboardEvent, type ReactNode, useEffect, useMemo, useRef, useState } from 'react'

import coverImage from '@/assets/images/paintings/train-window.webp'
import { type MobileComposerCopy, type MobileWebSource, mobileComposerDemo } from '@/content/demos/mobile'
import { ease, press } from '@/lib/motion'
import { cn } from '@/lib/utils'
import BeatDots from '../primitives/BeatDots'
import { tokenize, useStreamedCount } from '../primitives/StreamingText'
import { useDemoLocale } from '../primitives/useDemoLocale'
import { useDemoPlayback, useDemoScript } from '../primitives/useDemoScript'
import { useStickToBottom } from '../primitives/useStickToBottom'
import {
  BrandAvatar,
  ChatHeader,
  CherryAvatar,
  ComposerCircle,
  ComposerSurface,
  canvasFocus,
  SendSlot,
  SheetHandle,
  tone
} from './MobileUi'
import { FloatingDock } from './NavIcon'
import PhoneFrame from './PhoneFrame'
import ShimmerText from './ShimmerText'

// The reply's parts in order: pending dots, web search, the image approval, image generation, the
// itinerary file, then the streamed answer.
const PHASES = ['draft', 'editing', 'sent', 'search', 'approval', 'painting', 'writing', 'answer', 'done'] as const
type Phase = (typeof PHASES)[number]
const reached = (phase: Phase, target: Phase) => PHASES.indexOf(phase) >= PHASES.indexOf(target)

interface DemoState {
  phase: Phase
  typed: string
  /** Seconds since send, as the running tool group's elapsed label shows them. */
  elapsed: number
  approving: boolean
}

const INITIAL: DemoState = { phase: 'draft', typed: '', elapsed: 0, approving: false }
// Send to settle takes about six seconds of the script, which the settled process title reports.
const TOOK_SECONDS = 6
const CITATIONS = ['❶', '❷', '❸', '❹']
// Composer editor: the resting row grows into field + toolbar over 90ms on the settle curve.
const editorMotion = { duration: 0.09, ease: ease.settle }
// BottomSheet presentation curve.
const sheetMotion = { duration: 0.35, ease: ease.sheet }
// app-icons pins camera and images to the desktop's Lucide revision, which predates these glyph redraws.
const Camera = createLucideIcon('camera', [
  [
    'path',
    { d: 'M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z', key: 'body' }
  ],
  ['circle', { cx: '12', cy: '13', r: '3', key: 'lens' }]
])
const Images = createLucideIcon('images', [
  ['path', { d: 'M18 22H4a2 2 0 0 1-2-2V6', key: 'back' }],
  ['path', { d: 'm22 13-1.296-1.296a2.41 2.41 0 0 0-3.408 0L11 18', key: 'hill' }],
  ['circle', { cx: '12', cy: '8', r: '2', key: 'sun' }],
  ['rect', { width: '16', height: '16', x: '6', y: '2', rx: '2', key: 'front' }]
])

export default function MobileComposerDemo() {
  const { locale, tag } = useDemoLocale()
  const copy = mobileComposerDemo[locale]
  const ref = useRef<HTMLDivElement>(null)
  const scroller = useRef<HTMLDivElement>(null)
  const thread = useRef<HTMLDivElement>(null)
  const playing = useDemoPlayback(ref)
  const [state, setState] = useState<DemoState>(INITIAL)
  const [sheetOpen, setSheetOpen] = useState(false)
  const [sourcesOpen, setSourcesOpen] = useState(false)
  const update = (patch: Partial<DemoState>) => setState((previous) => ({ ...previous, ...patch }))
  useStickToBottom(scroller, thread)

  const { replay } = useDemoScript(async ({ wait, reduced }) => {
    setSheetOpen(false)
    setSourcesOpen(false)
    if (reduced) {
      setState({ ...INITIAL, phase: 'done' })
      return
    }
    setState(INITIAL)
    await wait(200)
    update({ phase: 'editing' })
    await wait(200)
    for (let index = 1; index <= copy.prompt.length; index++) {
      update({ typed: copy.prompt.slice(0, index) })
      await wait(locale === 'zh' ? 40 : 14)
    }
    await wait(250)
    update({ phase: 'sent', typed: '' })
    await wait(350)
    update({ phase: 'search' })
    await wait(650)
    update({ elapsed: 1 })
    await wait(150)
    update({ phase: 'approval' })
    await wait(650)
    update({ approving: true })
    await wait(180)
    update({ phase: 'painting', approving: false })
    await wait(1400)
    update({ phase: 'writing', elapsed: 3 })
    await wait(550)
    update({ phase: 'answer' })
  }, playing)

  const { phase } = state
  const sent = reached(phase, 'sent')
  const streaming = sent && phase !== 'done'

  return (
    <div ref={ref} role="region" aria-label={copy.region}>
      <PhoneFrame
        onReplay={replay}
        overlay={
          <>
            <ToolsSheet copy={copy} open={sheetOpen} onClose={() => setSheetOpen(false)} />
            <ApprovalSheet copy={copy} open={phase === 'approval'} approving={state.approving} />
            <SourcesSheet copy={copy} open={sourcesOpen} onClose={() => setSourcesOpen(false)} />
          </>
        }>
        <div className={cn('relative h-full', tone.chat)}>
          <div ref={scroller} className="absolute inset-0 overflow-y-auto [scrollbar-width:none]">
            <div ref={thread} className="flex min-h-full flex-col px-4 pt-[122px] pb-[188px]">
              {sent ? (
                <Conversation
                  copy={copy}
                  state={state}
                  tag={tag}
                  playing={playing}
                  onSources={() => setSourcesOpen(true)}
                  onDone={() => update({ phase: 'done' })}
                />
              ) : (
                <div className="flex flex-1 flex-col items-center justify-center gap-6 px-6 pb-10">
                  <CherryAvatar size={48} />
                  <p className="max-w-[320px] text-center text-[20px] leading-[26px] font-medium">{copy.greeting}</p>
                </div>
              )}
            </div>
          </div>

          <ChatHeader agentName={copy.agentName} sidebarLabel={copy.openMenu} newChatLabel={copy.newChat} />

          <div className="absolute inset-x-0 bottom-0 z-10 px-4 pb-[76px]">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 -top-6 bottom-0 bg-linear-to-b from-[#f9f9f9]/0 to-[#f9f9f9] to-[24px] dark:from-black/0 dark:to-black"
            />
            <ComposerSurface className="relative overflow-hidden">
              <m.div layout transition={editorMotion}>
                {phase === 'editing' ? (
                  <div>
                    <p className="min-h-8 py-1 text-[16px] leading-5 break-words">
                      {state.typed ? (
                        <>
                          {state.typed}
                          <span className="ms-px inline-block h-[18px] w-[2px] translate-y-[3px] bg-[#2563eb] motion-safe:animate-caret" />
                        </>
                      ) : (
                        <span className={tone.placeholder}>{copy.placeholder}</span>
                      )}
                    </p>
                    <div className="mt-[10px] flex items-center gap-2">
                      <PlusButton label={copy.attach} onClick={() => setSheetOpen(true)} />
                      <span
                        className={cn(
                          'flex h-8 min-w-0 items-center gap-[6px] rounded-full px-[10px]',
                          tone.secondary
                        )}>
                        <BrandAvatar id={copy.modelProvider} size={20} />
                        <span className="truncate text-[14px] leading-5 font-semibold">{copy.model}</span>
                      </span>
                      <span className="ms-auto">
                        <SendSlot state={state.typed ? 'ready' : 'disabled'} />
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <PlusButton label={copy.attach} onClick={() => setSheetOpen(true)} />
                    <span className={cn('min-w-0 flex-1 truncate text-[16px] leading-5', tone.placeholder)}>
                      {copy.placeholder}
                    </span>
                    <SendSlot state={streaming ? 'stop' : 'disabled'} />
                  </div>
                )}
              </m.div>
            </ComposerSurface>
          </div>
          {/* A phone's chat root shows the floating nav dock, with the composer resting above it. */}
          <FloatingDock className="z-10" />
        </div>
      </PhoneFrame>
    </div>
  )
}

function PlusButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-haspopup="dialog"
      onClick={onClick}
      className={cn('shrink-0 cursor-pointer rounded-full active:opacity-60', canvasFocus)}>
      <ComposerCircle>
        <Plus className="size-[18px]" strokeWidth={1.9} aria-hidden="true" />
      </ComposerCircle>
    </button>
  )
}

function Conversation({
  copy,
  state,
  tag,
  playing,
  onSources,
  onDone
}: {
  copy: MobileComposerCopy
  state: DemoState
  tag: string
  playing: boolean
  onSources: () => void
  onDone: () => void
}) {
  const { phase } = state
  const [processOpen, setProcessOpen] = useState(false)
  const [groupOpen, setGroupOpen] = useState(false)
  const done = phase === 'done'
  const group = (
    <ToolGroup
      copy={copy}
      state={state}
      playing={playing}
      compact={done}
      open={groupOpen}
      onToggle={() => setGroupOpen((open) => !open)}
      onSources={onSources}
    />
  )

  return (
    <div className="flex flex-col gap-4">
      <p className={cn('text-center font-mono text-[13px] leading-[18px]', tone.muted)}>{copy.time}</p>
      <m.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25, ease: ease.settle }}
        className="flex justify-end">
        <p className={cn('w-fit max-w-[88%] rounded-[18px] px-4 py-[10px] text-[16px] leading-6', tone.secondary)}>
          {copy.prompt}
        </p>
      </m.div>

      <div className="flex flex-col gap-2.5">
        <div className="flex items-start gap-2">
          <CherryAvatar />
          <p className="mt-0.5 flex min-w-0 flex-wrap items-center gap-x-1.5 text-[14px] leading-5">
            <span className="font-semibold">{copy.agentName}</span>
            <BrandAvatar id={copy.modelProvider} size={16} />
            <span className={tone.tertiary}>{copy.model}</span>
          </p>
        </div>

        {phase === 'sent' ? (
          <span role="status" aria-label={copy.waiting} className="flex h-7 items-center">
            <BeatDots className="p-0.5 text-[#7d7d7d]" />
          </span>
        ) : (
          // MessageParts: the process, then images and the answer in transcript order, then sources and files.
          <div className="flex flex-col gap-4">
            {done ? (
              <ProcessPart
                title={copy.process.took(TOOK_SECONDS)}
                open={processOpen}
                onToggle={() => setProcessOpen((open) => !open)}>
                {group}
              </ProcessPart>
            ) : (
              group
            )}
            {phase === 'painting' && <ImageLoader label={copy.generating} playing={playing} />}
            {reached(phase, 'writing') && (
              <m.img
                src={coverImage}
                alt={copy.image}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.3 }}
                className={cn('aspect-video w-full rounded-xl object-cover object-[50%_30%]', tone.secondary)}
              />
            )}
            {reached(phase, 'answer') && (
              <Answer days={copy.answer} tag={tag} streaming={phase === 'answer'} playing={playing} onDone={onDone} />
            )}
            {done && (
              <m.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.2 }}
                className="flex flex-col gap-4">
                <SourceGroup copy={copy} onOpen={onSources} />
                <FileRow file={copy.file} />
              </m.div>
            )}
          </div>
        )}

        {done && <Toolbar copy={copy} />}
      </div>
    </div>
  )
}

const warningText = 'text-[oklch(0.5279_0.1496_54.65)] dark:text-[oklch(0.7721_0.1991_64.28)]'

/**
 * MessagePartStatus: one 14pt title, its chevron and an optional 12pt status at the end. Rows nested in
 * a settled process use the compact density.
 */
function StatusRow({
  title,
  status,
  running,
  warning,
  compact,
  playing,
  expanded,
  onClick
}: {
  title: string
  status?: string
  running?: boolean
  warning?: boolean
  compact?: boolean
  playing: boolean
  expanded?: boolean
  onClick?: () => void
}) {
  const color = warning ? warningText : tone.tertiary
  const content = (
    <>
      {running ? (
        <ShimmerText active={playing} className="min-w-0 text-[14px] leading-5">
          {title}
        </ShimmerText>
      ) : (
        <span className={cn('min-w-0 truncate text-[14px] leading-5', color)}>{title}</span>
      )}
      <ChevronRight
        aria-hidden="true"
        className={cn('size-3 shrink-0 transition-transform duration-200', tone.tertiary, expanded && 'rotate-90')}
      />
      {status && (
        <span className={cn('ms-auto max-w-[50%] shrink-0 truncate text-[12px] leading-4 tabular-nums', color)}>
          {status}
        </span>
      )}
    </>
  )
  const className = cn(
    '-mx-2 flex w-[calc(100%+16px)] items-center gap-1.5 rounded-lg px-2 text-start',
    compact ? 'min-h-8 py-0.5' : 'min-h-10 py-1'
  )
  if (!onClick) return <div className={className}>{content}</div>
  return (
    <button
      type="button"
      aria-expanded={expanded}
      onClick={onClick}
      className={cn(className, 'cursor-pointer active:opacity-80', canvasFocus)}>
      {content}
    </button>
  )
}

/** MessagePart.Process: once the reply settles, its tools fold under one total-duration row, collapsed. */
function ProcessPart({
  title,
  open,
  onToggle,
  children
}: {
  title: string
  open: boolean
  onToggle: () => void
  children: ReactNode
}) {
  return (
    <div className={cn('flex flex-col gap-3 border-b', tone.borderSubtle, open && 'pb-4')}>
      <StatusRow title={title} expanded={open} playing={false} onClick={onToggle} />
      {open && <div className="flex flex-col gap-1">{children}</div>}
    </div>
  )
}

/**
 * ToolGroupPart: the live activity title (an approval request outranks it) with elapsed time, and the
 * single-line tool rows once opened. An approved image call leaves the group for the body until it settles.
 */
function ToolGroup({
  copy,
  state,
  playing,
  compact,
  open,
  onToggle,
  onSources
}: {
  copy: MobileComposerCopy
  state: DemoState
  playing: boolean
  compact: boolean
  open: boolean
  onToggle: () => void
  onSources: () => void
}) {
  const { phase, elapsed } = state
  const { toolNames: names, process } = copy
  const search = phase === 'search'
  const webRow = search
    ? { title: names.webSearch, running: true, status: process.searching }
    : { title: names.webSearch, status: process.resultCount, onClick: onSources }
  const imageRow = {
    title: names.generateImage,
    status: phase === 'approval' ? process.approvalRequested : undefined
  }
  const writeRow =
    phase === 'writing'
      ? { title: names.writeFile, running: true }
      : { title: names.writeFile, status: process.fileCreated }
  const rows =
    search || phase === 'painting' ? [webRow] : phase === 'approval' ? [webRow, imageRow] : [webRow, imageRow, writeRow]
  const summary =
    search || phase === 'writing'
      ? { title: search ? names.webSearch : names.writeFile, running: true, status: process.elapsed(elapsed) }
      : phase === 'approval'
        ? { title: names.generateImage, warning: true, status: process.awaitingApproval }
        : { title: phase === 'painting' ? names.webSearch : process.activity }

  return (
    <div className="flex flex-col gap-1.5">
      <StatusRow {...summary} compact={compact} playing={playing} expanded={open} onClick={onToggle} />
      {open && (
        <div className="flex flex-col gap-1">
          {rows.map((row) => (
            <StatusRow key={row.title} {...row} compact={compact} playing={playing} />
          ))}
        </div>
      )}
    </div>
  )
}

/**
 * ImageGenerationLoader: a pearl card that a white glare with spectral foil lines crosses corner to
 * corner every 2.4s, fading in and out so the restart never shows.
 */
function ImageLoader({ label, playing }: { label: string; playing: boolean }) {
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-busy="true"
      className={cn(
        'relative aspect-video w-full overflow-hidden rounded-xl border',
        tone.borderSubtle,
        tone.secondary
      )}>
      <span
        aria-hidden="true"
        className="absolute inset-0 bg-[linear-gradient(140deg,#ffd9ec,#dbe9ff_40%,#dcfbea_70%,#fff0cf)] opacity-50 dark:opacity-10"
      />
      <m.span
        aria-hidden="true"
        className="absolute -inset-y-1/2 left-0 w-1/3 rotate-[29deg] bg-[linear-gradient(90deg,transparent,rgb(255_255_255/0.85)_50%,transparent),repeating-linear-gradient(118deg,rgb(255_90_170/0.2)_0_2px,rgb(80_200_255/0.2)_2px_4px,rgb(255_220_80/0.2)_4px_6px)] [mask-image:linear-gradient(90deg,transparent,black_35%,black_65%,transparent)] dark:opacity-45"
        initial={{ x: '-150%', opacity: 0 }}
        animate={playing ? { x: ['-150%', '400%'], opacity: [0, 1, 1, 0] } : undefined}
        transition={{
          duration: 2.4,
          repeat: Number.POSITIVE_INFINITY,
          x: { duration: 2.4, ease: 'easeInOut', repeat: Number.POSITIVE_INFINITY },
          opacity: { duration: 2.4, times: [0, 0.12, 0.88, 1], repeat: Number.POSITIVE_INFINITY }
        }}
      />
    </div>
  )
}

/** Markdown answer: a heading and a bulleted list per day, each stop ending in its quiet circled citation. */
function Answer({
  days,
  tag,
  streaming,
  playing,
  onDone
}: {
  days: MobileComposerCopy['answer']
  tag: string
  streaming: boolean
  playing: boolean
  onDone: () => void
}) {
  const blocks = useMemo(() => {
    let cite = 0
    return days.map((day) => ({
      heading: tokenize(day.heading, tag),
      items: day.items.map((item) => ({ tokens: tokenize(item, tag), cite: CITATIONS[cite++] }))
    }))
  }, [days, tag])
  const total = blocks.reduce(
    (sum, block) => sum + block.heading.length + block.items.reduce((count, item) => count + item.tokens.length + 1, 0),
    0
  )
  // Locales tokenize differently; a token rate from the total gives both the same 1.6s stream.
  const { count } = useStreamedCount(total, streaming && playing, total / 1.6, onDone)
  let budget = streaming ? count : total

  return (
    <div className="text-[16px] leading-[26px]">
      <span className="sr-only">{days.map((day) => `${day.heading}: ${day.items.join('; ')}`).join('. ')}</span>
      <div aria-hidden="true">
        {blocks.map((block, index) => {
          if (budget <= 0) return null
          const heading = block.heading.slice(0, budget).join('')
          budget -= block.heading.length
          return (
            <Fragment key={days[index].heading}>
              <p className="mb-2 font-semibold">{heading}</p>
              {budget > 0 && (
                <ul className="mb-3 list-disc space-y-1.5 ps-7 last:mb-0">
                  {block.items.map((item) => {
                    if (budget <= 0) return null
                    const text = item.tokens.slice(0, budget).join('')
                    budget -= item.tokens.length
                    const cited = budget > 0
                    budget -= 1
                    return (
                      <li key={item.cite}>
                        {text}
                        {cited && <span className={tone.tertiary}> {item.cite}</span>}
                      </li>
                    )
                  })}
                </ul>
              )}
            </Fragment>
          )
        })}
      </div>
    </div>
  )
}

/** WebSourceFavicon after its image fails: the site's initial on the secondary fill. */
function Favicon({ site, className }: { site: string; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'flex size-5 shrink-0 items-center justify-center overflow-hidden rounded-full border text-[12px] leading-none font-semibold',
        tone.border,
        tone.tertiary,
        // The secondary fill flattened over the chat, so overlapping marks don't show through each other.
        'bg-[#ededed] dark:bg-[#121212]',
        className
      )}>
      {site.charAt(0).toUpperCase()}
    </span>
  )
}

/** SourceGroup: a borderless row of the first three overlapping favicons and the source count. */
function SourceGroup({ copy, onOpen }: { copy: MobileComposerCopy; onOpen: () => void }) {
  return (
    <button
      type="button"
      aria-haspopup="dialog"
      onClick={onOpen}
      className={cn(
        '-mx-2 flex min-h-11 cursor-pointer items-center gap-2 self-start rounded-lg px-2 active:opacity-80',
        canvasFocus
      )}>
      <span className="flex items-center">
        {copy.sources.items.slice(0, 3).map((source, index) => (
          <Favicon key={source.site} site={source.site} className={cn(index > 0 && '-ms-1')} />
        ))}
      </span>
      <span className={cn('text-[14px] leading-5 font-medium', tone.tertiary)}>{copy.sources.count}</span>
    </button>
  )
}

/** FileAttachmentPreview: a non-image deliverable as a 64pt row with its tilted type tile, stem and kind. */
function FileRow({ file }: { file: MobileComposerCopy['file'] }) {
  return (
    <div className={cn('flex h-16 w-full overflow-hidden rounded-xl border', tone.border, tone.secondary)}>
      <span className="flex w-16 shrink-0 items-center justify-center">
        <span
          className={cn(
            'flex size-10 -rotate-5 items-center justify-center rounded-lg border',
            tone.border,
            tone.background
          )}>
          <FileText className="size-5" aria-hidden="true" />
        </span>
      </span>
      <span className="flex min-w-0 flex-1 flex-col justify-center gap-0.5 pe-3">
        <span className="truncate text-[16px] leading-6">{file.name}</span>
        <span className={cn('truncate text-[14px] leading-5', tone.muted)}>{file.meta}</span>
      </span>
    </div>
  )
}

/** AssistantMessageToolbar default pins (copy, read aloud, retry, answer with, fork) and More, then usage. */
function Toolbar({ copy }: { copy: MobileComposerCopy }) {
  const [copied, setCopied] = useState(false)
  useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => setCopied(false), 1500)
    return () => clearTimeout(timer)
  }, [copied])
  const icons = [
    [Volume2, copy.actions.readAloud],
    [RotateCcw, copy.actions.regenerate],
    [AtSign, copy.actions.answerWith],
    [Split, copy.actions.fork],
    [Ellipsis, copy.actions.more]
  ] as const

  return (
    <m.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.2 }}
      className="flex min-h-7 items-center gap-1">
      <button
        type="button"
        aria-label={copy.actions.copy}
        onClick={() => setCopied(true)}
        className={cn('flex size-[27px] cursor-pointer items-center justify-center rounded-lg', canvasFocus)}>
        {copied ? (
          <Check className="size-[15px] text-[oklch(0.5175_0.1453_147.65)]" aria-hidden="true" />
        ) : (
          <Copy className={cn('size-[15px]', tone.muted)} aria-hidden="true" />
        )}
      </button>
      {icons.map(([Icon, label]) => (
        <span key={label} title={label} aria-hidden="true" className="flex size-[27px] items-center justify-center">
          <Icon className={cn('size-[15px]', tone.muted)} />
        </span>
      ))}
      <span className={cn('ms-auto text-[13px] tabular-nums', tone.muted)}>{copy.usage}</span>
    </m.div>
  )
}

/**
 * ChatInputMenu: the + action opens a content-height sheet with only a drag handle (its title is the
 * accessible name), three media tiles, then the Folders, Plugins and Skills rows.
 */
function ToolsSheet({ copy, open, onClose }: { copy: MobileComposerCopy; open: boolean; onClose: () => void }) {
  const panel = useRef<HTMLDivElement>(null)
  const opener = useRef<Element | null>(null)

  useEffect(() => {
    if (open) {
      opener.current = document.activeElement
      panel.current?.querySelector('button')?.focus({ preventScroll: true })
    } else if (opener.current instanceof HTMLElement) {
      opener.current.focus({ preventScroll: true })
      opener.current = null
    }
  }, [open])

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape') onClose()
  }
  const tiles: [typeof Camera, string][] = [
    [Camera, copy.media.camera],
    [Images, copy.media.photos],
    [FileText, copy.media.file]
  ]
  const rows: [typeof Folder, string, string?][] = [
    [Folder, copy.tools.folders, copy.tools.noFolder],
    [Boxes, copy.tools.plugins],
    [ToolCase, copy.tools.skills]
  ]

  return (
    <AnimatePresence>
      {open && (
        <div className="absolute inset-0 z-40">
          <m.button
            type="button"
            tabIndex={-1}
            aria-label={copy.closeSheet}
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={sheetMotion}
            className="absolute inset-0 cursor-default bg-black/40"
          />
          <m.div
            ref={panel}
            role="dialog"
            aria-modal="true"
            aria-label={copy.attach}
            onKeyDown={onKeyDown}
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={sheetMotion}
            className={cn(
              'absolute inset-x-0 bottom-0 rounded-t-[32px] pb-[34px] dark:border-x dark:border-t dark:border-white/[0.09]',
              tone.sheet
            )}>
            <SheetHandle />
            <div className="flex flex-col gap-5 px-6 pt-1 pb-3">
              <div className="flex gap-3">
                {tiles.map(([Icon, label]) => (
                  <SheetAction
                    key={label}
                    onClick={onClose}
                    className="min-h-20 flex-1 flex-col gap-3 rounded-2xl px-2 py-4">
                    <Icon className="size-6" strokeWidth={1.8} aria-hidden="true" />
                    <span className="text-[14px] leading-5">{label}</span>
                  </SheetAction>
                ))}
              </div>
              <div>
                {rows.map(([Icon, label, value]) => (
                  <SheetAction key={label} onClick={onClose} row className="min-h-14 w-full gap-3 rounded-xl py-2">
                    <Icon className={cn('size-5', tone.muted)} strokeWidth={1.8} aria-hidden="true" />
                    <span className="min-w-0 flex-1 text-start text-[16px] leading-6">{label}</span>
                    {value && <span className={cn('max-w-40 truncate text-[14px]', tone.muted)}>{value}</span>}
                    <ChevronRight className={cn('size-4', tone.muted)} aria-hidden="true" />
                  </SheetAction>
                ))}
              </div>
            </div>
          </m.div>
        </div>
      )}
    </AnimatePresence>
  )
}

function SheetAction({
  children,
  className,
  row,
  onClick
}: {
  children: ReactNode
  className?: string
  row?: boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'flex cursor-pointer items-center active:opacity-60',
        !row && tone.secondary,
        canvasFocus,
        className
      )}>
      {children}
    </button>
  )
}

/**
 * BottomSheet with a title header: the 36×4 handle shows only on a sheet the reader can drag away,
 * and a footer sits on a hairline above the home inset.
 */
function DetailSheet({
  open,
  title,
  closeLabel,
  onClose,
  footer,
  className,
  children
}: {
  open: boolean
  title: string
  closeLabel?: string
  onClose?: () => void
  footer?: ReactNode
  className?: string
  children: ReactNode
}) {
  const panel = useRef<HTMLDivElement>(null)
  const opener = useRef<Element | null>(null)

  useEffect(() => {
    if (!onClose) return
    if (open) {
      opener.current = document.activeElement
      panel.current?.focus({ preventScroll: true })
    } else if (opener.current instanceof HTMLElement) {
      opener.current.focus({ preventScroll: true })
      opener.current = null
    }
  }, [open, onClose])

  const scrim = {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
    transition: sheetMotion
  }

  return (
    <AnimatePresence>
      {open && (
        <div className="absolute inset-0 z-40">
          {onClose ? (
            <m.button
              type="button"
              tabIndex={-1}
              aria-label={closeLabel}
              onClick={onClose}
              {...scrim}
              className="absolute inset-0 cursor-default bg-black/40"
            />
          ) : (
            <m.div aria-hidden="true" {...scrim} className="absolute inset-0 bg-black/40" />
          )}
          <m.div
            ref={panel}
            role="dialog"
            aria-modal="true"
            aria-label={title}
            tabIndex={-1}
            onKeyDown={(event: KeyboardEvent) => {
              if (event.key === 'Escape') onClose?.()
            }}
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={sheetMotion}
            className={cn(
              'absolute inset-x-0 bottom-0 flex flex-col rounded-t-[32px] outline-none dark:border-x dark:border-t dark:border-white/[0.09]',
              tone.sheet,
              className
            )}>
            <SheetHandle className={cn('h-4', !onClose && 'invisible')} />
            <p className="px-5 py-[14px] text-[18px] leading-7 font-semibold">{title}</p>
            {children}
            {footer}
          </m.div>
        </div>
      )}
    </AnimatePresence>
  )
}

/**
 * ToolApprovalSheet for generate_image, which always asks because it spends painting quota: the call's
 * arguments, then Deny and Continue. The script presses Continue.
 */
function ApprovalSheet({ copy, open, approving }: { copy: MobileComposerCopy; open: boolean; approving: boolean }) {
  return (
    <DetailSheet
      open={open}
      title={copy.toolNames.generateImage}
      footer={
        <div className={cn('flex gap-3 border-t px-4 pt-3 pb-[34px]', tone.border)}>
          <span
            className={cn(
              'flex flex-1 items-center justify-center rounded-xl border px-4 py-2.5 text-[16px] leading-6',
              tone.border,
              tone.card
            )}>
            {copy.approval.deny}
          </span>
          <m.span
            animate={{ scale: approving ? 0.97 : 1, opacity: approving ? 0.85 : 1 }}
            transition={press.transition}
            className="flex flex-1 items-center justify-center rounded-xl bg-[#171717] px-4 py-2.5 text-[16px] leading-6 text-[#f5f5f5] dark:bg-[#ededed] dark:text-black">
            {copy.approval.approve}
          </m.span>
        </div>
      }>
      <div className="flex flex-col gap-2 px-5 pt-2 pb-4">
        <div className="flex items-center gap-2">
          <span className={cn('min-w-0 flex-1 text-[14px] leading-5', tone.muted)}>{copy.approval.arguments}</span>
          <span title={copy.approval.copyFullText} className="flex size-8 items-center justify-center">
            <Copy className={cn('size-4', tone.muted)} aria-hidden="true" />
          </span>
        </div>
        <pre className="rounded-xl bg-[oklch(0.961_0_0)] p-[14px] font-mono text-[14px] leading-5 break-words whitespace-pre-wrap dark:bg-[oklch(0.218_0_0)]">
          {copy.approval.input}
        </pre>
      </div>
    </DetailSheet>
  )
}

/** SourceGroup's detail: the large source-list sheet of WebSourceCards. */
function SourcesSheet({ copy, open, onClose }: { copy: MobileComposerCopy; open: boolean; onClose: () => void }) {
  return (
    <DetailSheet
      open={open}
      title={copy.sources.detailTitle}
      closeLabel={copy.closeSheet}
      onClose={onClose}
      className="top-[64px]">
      <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-3 pb-[34px] [scrollbar-width:none]">
        {copy.sources.items.map((source) => (
          <SourceCard key={source.site} source={source} />
        ))}
      </div>
    </DetailSheet>
  )
}

/** WebSourceCard: favicon and site name, then the title and a three-line excerpt. */
function SourceCard({ source }: { source: MobileWebSource }) {
  return (
    <div className="flex flex-col gap-2.5 rounded-2xl bg-[oklch(0.984_0_0)] px-3 py-4 dark:bg-[oklch(0.027_0_0)]">
      <div className="flex items-center gap-1.5">
        <Favicon site={source.site} />
        <span className={cn('min-w-0 flex-1 truncate text-[12px] leading-4 font-medium', tone.muted)}>
          {source.site}
        </span>
      </div>
      <div className="flex flex-col gap-1">
        <p className="line-clamp-2 text-[14px] leading-5 font-medium">{source.title}</p>
        <p className={cn('line-clamp-3 text-[12px] leading-4', tone.muted)}>{source.snippet}</p>
      </div>
    </div>
  )
}
