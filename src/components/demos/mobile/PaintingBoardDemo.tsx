import { AnimatePresence, m } from 'framer-motion'
import { ArrowLeft, ChevronRight, Ellipsis, Info, LoaderCircle, Maximize2, Plus, Presentation, X } from 'lucide-react'
import { type MutableRefObject, type RefObject, useEffect, useRef, useState } from 'react'

import companion from '@/assets/images/paintings/dream-stuff.webp'
import companionGreen from '@/assets/images/paintings/dream-stuff-coral.webp'
import companionVariant from '@/assets/images/paintings/dream-stuff-sage.webp'
import { type PaintingBoardCopy, paintingBoardDemo } from '@/content/demos/mobile'
import { useTheme } from '@/hooks/useTheme'
import { ease, spring } from '@/lib/motion'
import { cn } from '@/lib/utils'
import { useDemoLocale } from '../primitives/useDemoLocale'
import { useDemoPlayback, useDemoScript } from '../primitives/useDemoScript'
import { ComposerCircle, ComposerSurface, canvasFocus, GlassButton, SendSlot, tone } from './MobileUi'
import PhoneFrame, { HOME_INSET, SCREEN_HEIGHT, SCREEN_WIDTH, STATUS_BAR_HEIGHT } from './PhoneFrame'

// PaintingBoardOverview metrics: 120×160 images, 22pt labels, 36pt columns, fit down to 60% between header and composer.
const IMAGE_W = 120
const IMAGE_H = 160
const LABEL_H = 22
const CAPTION_GAP = 8
const COLUMN_GAP = 36
const HANDLE = 9
const NODE_H = LABEL_H * 2 + IMAGE_H + CAPTION_GAP
const TOP = STATUS_BAR_HEIGHT + 64
const AVAILABLE = SCREEN_HEIGHT - TOP - HOME_INSET - 120
const FIT_WIDTH = SCREEN_WIDTH - 32
// All three generations are 1024×1600; focus fits them full width (contentFit contain).
const RATIO = 640 / 1001
const PIXELS = '1024 × 1600'
const FOCUS_H = SCREEN_WIDTH / RATIO
const FOCUS_TOP = (SCREEN_HEIGHT - FOCUS_H) / 2
// Note 1 sits on the shirt, normalized to the image as PaintingFocusCanvas stores it.
const NOTE = { x: 0.72, y: 0.55 }
const NOTE_POINT = { x: NOTE.x * SCREEN_WIDTH, y: FOCUS_TOP + NOTE.y * FOCUS_H }
// Qwen Image's size enum, read as nominal ratios by paintingResizeOptions.
const RATIOS = ['16:9', '4:3', '1:1', '3:4', '9:16']

type NodeId = 1 | 2 | 3
type Receipt = 'none' | 'generating' | 'ready'
type Point = { x: number; y: number }

interface DemoState {
  layer: 'canvas' | 'focus'
  selected: NodeId | null
  focus: NodeId
  receipt: Receipt
  note: boolean
  editing: boolean
  typed: string
  finger: (Point & { hold: boolean }) | null
}

const INITIAL: DemoState = {
  layer: 'canvas',
  selected: null,
  focus: 2,
  receipt: 'none',
  note: false,
  editing: false,
  typed: '',
  finger: null
}
const FINAL: DemoState = { ...INITIAL, selected: 3, focus: 3, receipt: 'ready' }
const IMAGES: Record<NodeId, string> = { 1: companion, 2: companionVariant, 3: companionGreen }
const PARENT: Record<NodeId, NodeId | null> = { 1: null, 2: 1, 3: 2 }
const fade = { duration: 0.2, ease: ease.settle }

/** layoutPaintingBoard + the overview's opening transform: one row, scaled to fit and centred. */
function fit(count: number) {
  const width = count * IMAGE_W + (count - 1) * COLUMN_GAP
  const scale = Math.max(0.6, Math.min(1, FIT_WIDTH / width, AVAILABLE / NODE_H))
  return { width, scale, x: (SCREEN_WIDTH - width * scale) / 2, y: TOP + (AVAILABLE - NODE_H * scale) / 2 }
}

export default function PaintingBoardDemo() {
  const { locale } = useDemoLocale()
  const copy = paintingBoardDemo[locale]
  const { isDark } = useTheme()
  const ref = useRef<HTMLDivElement>(null)
  const root = useRef<HTMLDivElement>(null)
  const nodeRefs = useRef<Partial<Record<NodeId, HTMLButtonElement | null>>>({})
  const field = useRef<HTMLSpanElement>(null)
  const send = useRef<HTMLSpanElement>(null)
  const pill = useRef<HTMLButtonElement>(null)
  const playing = useDemoPlayback(ref)
  const [state, setState] = useState<DemoState>(INITIAL)
  const update = (patch: Partial<DemoState>) => setState((previous) => ({ ...previous, ...patch }))

  // The screen is CSS-scaled, so a target's centre converts back to app points.
  const pointOf = (node: Element | null | undefined): Point => {
    const frame = root.current?.getBoundingClientRect()
    const rect = node?.getBoundingClientRect()
    if (!frame || !rect) return { x: SCREEN_WIDTH / 2, y: SCREEN_HEIGHT / 2 }
    const scale = frame.width / SCREEN_WIDTH
    return {
      x: (rect.left + rect.width / 2 - frame.left) / scale,
      y: (rect.top + rect.height / 2 - frame.top) / scale
    }
  }

  const { replay, reduced } = useDemoScript(async ({ wait, reduced: still }) => {
    if (still) {
      setState(FINAL)
      return
    }
    setState(INITIAL)
    const tap = async (target: Element | null | undefined, patch: Partial<DemoState>) => {
      update({ finger: { ...pointOf(target), hold: false } })
      await wait(200)
      update({ ...patch, finger: null })
    }
    await wait(700)
    await tap(nodeRefs.current[2], { selected: 2 })
    await wait(1000)
    await tap(nodeRefs.current[2], { layer: 'focus', focus: 2 })
    await wait(1000)
    // PaintingFocusCanvas long press: 400ms before the note drops.
    update({ finger: { ...NOTE_POINT, hold: true } })
    await wait(420)
    update({ note: true })
    await wait(160)
    update({ finger: null })
    await wait(400)
    await tap(field.current, { editing: true })
    for (let index = 1; index <= copy.note.length; index++) {
      update({ typed: copy.note.slice(0, index) })
      await wait(900 / copy.note.length)
    }
    await wait(300)
    await tap(send.current, { editing: false, typed: '', note: false, receipt: 'generating', focus: 3 })
    await wait(1100)
    await tap(pill.current, { layer: 'canvas', selected: 3 })
    await wait(1500)
    update({ receipt: 'ready' })
  }, playing)

  const { layer, selected, focus, receipt } = state
  const nodes: NodeId[] = receipt === 'none' ? [1, 2] : [1, 2, 3]
  const isReady = (id: NodeId) => id !== 3 || receipt === 'ready'
  const reference =
    layer === 'focus' ? (isReady(focus) ? focus : null) : selected && isReady(selected) ? selected : null
  const hasNote = layer === 'focus' && focus === 2 && state.note
  const placeholder =
    layer === 'canvas'
      ? reference
        ? copy.editPlaceholder
        : copy.newRootPlaceholder
      : hasNote
        ? copy.notePlaceholder(1)
        : reference
          ? copy.editPlaceholder
          : copy.placeholder
  const prompt = (id: NodeId) => (id === 3 ? copy.noteSummary(1, copy.note) : copy.prompts[id - 1])
  const animate = playing && !reduced

  const selectNode = (id: NodeId) =>
    selected === id ? update({ layer: 'focus', focus: id, editing: false }) : update({ selected: id })

  return (
    <div ref={ref} role="region" aria-label={copy.region}>
      <PhoneFrame onReplay={replay}>
        <div ref={root} className={cn('relative h-full overflow-hidden', tone.background)}>
          <AnimatePresence initial={false}>
            <m.div
              key={layer}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={fade}
              className="absolute inset-0">
              {layer === 'canvas' ? (
                <BoardCanvas
                  copy={copy}
                  nodes={nodes}
                  selected={selected}
                  receipt={receipt}
                  prompt={prompt}
                  animate={animate}
                  dark={isDark}
                  nodeRefs={nodeRefs}
                  onSelect={selectNode}
                  onClear={() => update({ selected: null })}
                />
              ) : (
                <FocusView
                  copy={copy}
                  focus={focus}
                  ready={isReady(focus)}
                  note={hasNote}
                  animate={animate}
                  dark={isDark}
                  pill={pill}
                  onOverview={() => update({ layer: 'canvas', selected: focus, editing: false })}
                />
              )}
            </m.div>
          </AnimatePresence>

          <div className="absolute inset-x-0 bottom-0 z-10 flex flex-col pb-[38px]">
            <AnimatePresence initial={false}>
              {layer === 'focus' && (
                <m.div
                  key={hasNote ? 'notes' : `lineage-${focus}`}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, transition: { duration: 0.1 } }}
                  transition={spring.tactile}
                  className="mb-2.5 flex justify-center px-4">
                  {hasNote ? (
                    <div className="flex flex-wrap justify-center gap-1.5">
                      <NoteChip label={copy.wholeImage} selected={false} />
                      <NoteChip label={copy.noteLabel(1)} selected />
                    </div>
                  ) : (
                    <LineageStrip
                      copy={copy}
                      focus={focus}
                      nodes={nodes}
                      isReady={isReady}
                      onFocus={(id) => update({ focus: id })}
                    />
                  )}
                </m.div>
              )}
            </AnimatePresence>
            {reference && <RatioShortcuts copy={copy} />}
            <div className="px-4">
              <PaintingComposer
                copy={copy}
                reference={reference ? IMAGES[reference] : null}
                placeholder={placeholder}
                editing={state.editing}
                typed={state.typed}
                stop={layer === 'focus' && focus === 3 && receipt === 'generating'}
                field={field}
                send={send}
              />
            </div>
          </div>

          {state.finger && <Finger point={state.finger} hold={state.finger.hold} />}
        </div>
      </PhoneFrame>
    </div>
  )
}

/** PaintingBoardOverview: nodes left to right, edges from each source, the selected node framed. */
function BoardCanvas({
  copy,
  nodes,
  selected,
  receipt,
  prompt,
  animate,
  dark,
  nodeRefs,
  onSelect,
  onClear
}: {
  copy: PaintingBoardCopy
  nodes: NodeId[]
  selected: NodeId | null
  receipt: Receipt
  prompt: (id: NodeId) => string
  animate: boolean
  dark: boolean
  nodeRefs: MutableRefObject<Partial<Record<NodeId, HTMLButtonElement | null>>>
  onSelect: (id: NodeId) => void
  onClear: () => void
}) {
  const layout = fit(nodes.length)
  const column = (id: NodeId) => (id - 1) * (IMAGE_W + COLUMN_GAP)
  const edgeY = LABEL_H + IMAGE_H / 2

  return (
    <div className="absolute inset-0">
      <button
        type="button"
        tabIndex={-1}
        aria-hidden="true"
        onClick={onClear}
        className="absolute inset-0 cursor-default"
      />
      <div
        className="absolute top-0 left-0 origin-top-left"
        style={{
          width: layout.width,
          height: NODE_H + 40,
          transform: `translate(${layout.x}px, ${layout.y}px) scale(${layout.scale})`
        }}>
        <svg
          aria-hidden="true"
          width={layout.width}
          height={NODE_H + 40}
          className={cn('pointer-events-none absolute inset-0', tone.foreground)}>
          {nodes.flatMap((id) => {
            const parent = PARENT[id]
            if (!parent) return []
            const live = id === 3 && receipt === 'generating'
            const x1 = column(parent) + IMAGE_W + 4
            const x2 = column(id) - 4
            const middle = (x1 + x2) / 2
            return (
              <path
                key={id}
                d={`M${x1},${edgeY} C${middle},${edgeY} ${middle},${edgeY} ${x2},${edgeY}`}
                fill="none"
                stroke="currentColor"
                strokeWidth={1.25}
                strokeOpacity={live ? 0.55 : 0.28}
                strokeDasharray={live ? '4 4' : undefined}
              />
            )
          })}
        </svg>
        {nodes.map((id) => {
          const generating = id === 3 && receipt === 'generating'
          return (
            <div key={id} className="absolute top-0" style={{ left: column(id), width: IMAGE_W }}>
              <p className="flex items-center gap-1.5 text-[11px] leading-[22px]" style={{ height: LABEL_H }}>
                <span className="font-mono">{String(id).padStart(2, '0')}</span>
                <span className={cn('min-w-0 flex-1 truncate', tone.muted)}>
                  {generating ? copy.generating : copy.model}
                </span>
              </p>
              <button
                ref={(node) => {
                  nodeRefs.current[id] = node
                }}
                type="button"
                aria-label={prompt(id)}
                aria-pressed={selected === id}
                onClick={() => onSelect(id)}
                style={{ width: IMAGE_W, height: IMAGE_H }}
                className={cn(
                  'relative block cursor-pointer overflow-hidden rounded-md border active:opacity-80',
                  tone.borderSubtle,
                  tone.secondary,
                  canvasFocus
                )}>
                {id === 3 && <HoloLoader width={IMAGE_W} height={IMAGE_H} active={animate && generating} dark={dark} />}
                <AnimatePresence initial={false}>
                  {!generating && (
                    <m.img
                      key="image"
                      src={IMAGES[id]}
                      alt=""
                      draggable={false}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: 0.5, ease: ease.settle }}
                      className="absolute inset-0 size-full object-cover"
                    />
                  )}
                </AnimatePresence>
              </button>
              <p
                className={cn('flex items-center gap-1 text-[12px] leading-[22px]', tone.muted)}
                style={{ marginTop: CAPTION_GAP, height: LABEL_H }}>
                <span className="min-w-0 flex-1 truncate">{prompt(id)}</span>
                <Info aria-label={copy.showPrompt} className="size-3 shrink-0" />
              </p>
              {selected === id && <SelectionFrame size={generating ? null : PIXELS} />}
            </div>
          )
        })}
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[126px] bg-linear-to-b from-[#f5f5f5] from-60% to-[#f5f5f5]/0 dark:from-black dark:to-black/0"
      />
      <div className="absolute inset-x-0 top-0 z-20 mt-[54px] flex h-14 items-center justify-between px-4">
        <GlassButton label={copy.back}>
          <ArrowLeft className="size-[21px]" strokeWidth={1.8} />
        </GlassButton>
        <div className="absolute left-1/2 flex max-w-56 -translate-x-1/2 flex-col items-center">
          <p className="max-w-full truncate text-[16px] leading-5 font-semibold">{copy.title}</p>
          <p className={cn('text-[12px] leading-4', tone.muted)}>{copy.nodeCount(nodes.length)}</p>
        </div>
        <GlassButton label={copy.boardMore}>
          <Ellipsis className="size-[21px]" />
        </GlassButton>
      </div>
    </div>
  )
}

/** SelectionFrame: a 1.5pt foreground outline 3pt out, four square handles, and the pixel size below the preview. */
function SelectionFrame({ size }: { size: string | null }) {
  const near = -HANDLE / 2 - 3
  const corners = [
    [near, near],
    [IMAGE_W - HANDLE / 2 + 3, near],
    [near, IMAGE_H - HANDLE / 2 + 3],
    [IMAGE_W - HANDLE / 2 + 3, IMAGE_H - HANDLE / 2 + 3]
  ]
  return (
    <m.div
      aria-hidden="true"
      initial={{ opacity: 0, scale: 1.04 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={spring.tactile}
      className="pointer-events-none absolute left-0"
      style={{ top: LABEL_H, width: IMAGE_W, height: IMAGE_H }}>
      <span className="absolute -inset-[3px] rounded-lg border-[1.5px] border-[#171717] dark:border-[#ededed]" />
      {corners.map(([left, top]) => (
        <span
          key={`${left}:${top}`}
          style={{ left, top, width: HANDLE, height: HANDLE }}
          className="absolute rounded-[2px] border-[1.5px] border-[#171717] bg-[#f5f5f5] dark:border-[#ededed] dark:bg-black"
        />
      ))}
      {size && (
        <span
          className="absolute -inset-x-10 flex justify-center"
          style={{ top: IMAGE_H + LABEL_H + CAPTION_GAP + 10 }}>
          <span className="rounded-sm bg-[#171717] px-1.5 py-0.5 font-mono text-[11px] leading-4 text-[#f5f5f5] dark:bg-[#ededed] dark:text-black">
            {size}
          </span>
        </span>
      )}
    </m.div>
  )
}

/** Focus: the image fills the screen under back, the board pill and More; a receipt shows the loader instead. */
function FocusView({
  copy,
  focus,
  ready,
  note,
  animate,
  dark,
  pill,
  onOverview
}: {
  copy: PaintingBoardCopy
  focus: NodeId
  ready: boolean
  note: boolean
  animate: boolean
  dark: boolean
  pill: RefObject<HTMLButtonElement>
  onOverview: () => void
}) {
  // The workspace sizes the loader to the requested ratio within 36% of the window height.
  const loaderW = Math.min(SCREEN_WIDTH - 48, SCREEN_HEIGHT * 0.36 * RATIO)
  return (
    <div className="absolute inset-0">
      {ready ? (
        <m.img
          key={focus}
          src={IMAGES[focus]}
          alt={copy.imageAlts[focus - 1]}
          draggable={false}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={fade}
          className="absolute left-0 w-full select-none"
          style={{ top: FOCUS_TOP, height: FOCUS_H }}
        />
      ) : (
        <div className="absolute inset-x-0 flex items-center justify-center" style={{ top: TOP, bottom: 114 }}>
          <div
            role="progressbar"
            aria-label={copy.generating}
            aria-busy="true"
            style={{ width: loaderW, height: loaderW / RATIO }}
            className={cn('relative overflow-hidden rounded-xl border', tone.borderSubtle, tone.secondary)}>
            <HoloLoader width={loaderW} height={loaderW / RATIO} active={animate} dark={dark} />
          </div>
        </div>
      )}
      <AnimatePresence>
        {note && (
          <m.span
            key="note"
            aria-label={copy.noteLabel(1)}
            initial={{ opacity: 0, scale: 0.4 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.6 }}
            transition={spring.morph}
            style={{ left: NOTE_POINT.x - 15, top: NOTE_POINT.y - 15 }}
            className="absolute flex size-[30px] items-center justify-center rounded-full border-[3px] border-white bg-[oklch(0.5175_0.1453_147.65)] text-[12px] font-semibold text-white shadow-[0_2px_8px_rgb(0_0_0/0.25)] dark:bg-[oklch(0.731_0.2158_148.29)] dark:text-black">
            1
          </m.span>
        )}
      </AnimatePresence>
      <div className="absolute inset-x-0 top-0 z-20 mt-[54px] flex h-14 items-center gap-2 px-4">
        <GlassButton label={copy.back}>
          <ArrowLeft className="size-[21px]" strokeWidth={1.8} />
        </GlassButton>
        <button
          ref={pill}
          type="button"
          aria-label={copy.openBoard}
          onClick={onOverview}
          className={cn(
            'flex max-w-56 cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-2 active:opacity-70',
            'bg-white/95 dark:bg-[#1c1c1c]/95',
            canvasFocus
          )}>
          <Presentation className="size-4 shrink-0" strokeWidth={1.8} />
          <span className="min-w-0 truncate text-[14px] leading-5 font-semibold">{copy.title}</span>
        </button>
        <GlassButton label={copy.focusMore} className="ms-auto">
          <Ellipsis className="size-[21px]" />
        </GlassButton>
      </div>
    </div>
  )
}

/** PaintingLineageStrip: sources › the current image › what was made from it. */
function LineageStrip({
  copy,
  focus,
  nodes,
  isReady,
  onFocus
}: {
  copy: PaintingBoardCopy
  focus: NodeId
  nodes: NodeId[]
  isReady: (id: NodeId) => boolean
  onFocus: (id: NodeId) => void
}) {
  const parent = PARENT[focus]
  const child = nodes.find((id) => PARENT[id] === focus)
  const cell = (id: NodeId, role: keyof PaintingBoardCopy['lineage']) => {
    const current = role === 'current'
    return (
      <button
        key={id}
        type="button"
        aria-label={copy.lineage[role]}
        disabled={current || !isReady(id)}
        onClick={() => onFocus(id)}
        className={cn(
          'flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-md',
          current
            ? 'border-2 border-black/[0.44] dark:border-white/[0.54]'
            : cn('cursor-pointer opacity-70 hover:opacity-100', tone.secondary),
          canvasFocus
        )}>
        {isReady(id) ? (
          <img src={IMAGES[id]} alt="" draggable={false} className="size-full object-cover" />
        ) : (
          <LoaderCircle className="size-4 motion-safe:animate-spin" />
        )}
      </button>
    )
  }
  const separator = <ChevronRight aria-hidden="true" className={cn('size-3.5 shrink-0', tone.muted)} />
  return (
    <div className="flex items-center gap-1.5 rounded-2xl border-[0.5px] border-black/[0.21] bg-white/95 p-1.5 dark:border-white/[0.24] dark:bg-[#1c1c1c]/95">
      {parent && cell(parent, 'parent')}
      {parent && separator}
      {cell(focus, 'current')}
      {child && separator}
      {child && cell(child, 'child')}
    </div>
  )
}

/** AnnotationChip: the selected note in foreground, the rest on the card surface. */
function NoteChip({ label, selected }: { label: string; selected: boolean }) {
  return (
    <span
      className={cn(
        'flex h-8 items-center rounded-full px-3.5 text-[14px] font-medium',
        selected
          ? 'bg-[#171717] text-[#f5f5f5] dark:bg-[#ededed] dark:text-black'
          : 'bg-white/95 text-[#171717] dark:bg-[#1c1c1c]/95 dark:text-[#ededed]'
      )}>
      {label}
    </span>
  )
}

/** PaintingRatioShortcuts: one scrolling row of shape previews and ratio labels above the composer. */
function RatioShortcuts({ copy }: { copy: PaintingBoardCopy }) {
  return (
    <div className="flex gap-2 overflow-hidden px-4 pb-2" aria-hidden="true">
      {RATIOS.map((ratio) => {
        const [w, h] = ratio.split(':').map(Number)
        const unit = 18 / Math.max(w, h)
        return (
          <span
            key={ratio}
            title={copy.ratio(ratio)}
            className="flex min-h-10 min-w-20 shrink-0 items-center justify-center gap-2 rounded-full border border-black/[0.21] bg-white/95 px-3 py-2 dark:border-white/[0.24] dark:bg-[#1c1c1c]/95">
            <span className="flex size-5 items-center justify-center">
              <span
                style={{ width: Math.max(5, w * unit), height: Math.max(5, h * unit) }}
                className={cn('rounded-[2px] border border-[#4d4d4d] dark:border-[#a0a0a0]', tone.secondary)}
              />
            </span>
            <span className="text-[12px] leading-4 font-medium">{ratio}</span>
          </span>
        )
      })}
    </div>
  )
}

/**
 * PaintingWorkspaceEditor: at rest the + menu, the reference thumbnail, the field and send on one row;
 * draft text opens the field above the toolbar with the reference in the attachment row.
 */
function PaintingComposer({
  copy,
  reference,
  placeholder,
  editing,
  typed,
  stop,
  field,
  send
}: {
  copy: PaintingBoardCopy
  reference: string | null
  placeholder: string
  editing: boolean
  typed: string
  stop: boolean
  field: RefObject<HTMLSpanElement>
  send: RefObject<HTMLSpanElement>
}) {
  const plus = (
    <ComposerCircle>
      <Plus aria-label={copy.attach} className="size-[18px]" strokeWidth={1.9} />
    </ComposerCircle>
  )
  return (
    <ComposerSurface className="relative overflow-hidden">
      <m.div layout transition={{ duration: 0.12, ease: ease.settle }}>
        {editing ? (
          <div>
            <Maximize2 aria-label={copy.expand} className={cn('absolute top-3 right-3 size-4', tone.muted)} />
            {reference && (
              <div className="pt-0.5 pb-2">
                <span className="relative block size-14 overflow-hidden rounded-xl">
                  <img src={reference} alt="" className="size-full object-cover" />
                  <span className="absolute top-1 right-1 flex size-[18px] items-center justify-center rounded-full bg-black/60 text-white">
                    <X className="size-3" strokeWidth={2.4} />
                  </span>
                </span>
              </div>
            )}
            <p className="min-h-8 py-1 pe-6 text-[16px] leading-5 break-words">
              {typed ? (
                <>
                  {typed}
                  <span className="ms-px inline-block h-[18px] w-[2px] translate-y-[3px] bg-[#2563eb] motion-safe:animate-caret" />
                </>
              ) : (
                <span className={tone.placeholder}>{placeholder}</span>
              )}
            </p>
            <div className="mt-[10px] flex items-center gap-2">
              {plus}
              <span ref={send} className="ms-auto" title={copy.generate}>
                <SendSlot state={typed ? 'ready' : 'disabled'} />
              </span>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            {plus}
            {reference && (
              <img src={reference} alt="" className={cn('size-8 shrink-0 rounded-md object-cover', tone.secondary)} />
            )}
            <span ref={field} className={cn('min-w-0 flex-1 truncate text-[16px] leading-5', tone.placeholder)}>
              {placeholder}
            </span>
            <span title={stop ? copy.stop : copy.generate}>
              <SendSlot state={stop ? 'stop' : 'disabled'} />
            </span>
          </div>
        )}
      </m.div>
    </ComposerSurface>
  )
}

/** A fingertip: a tap is a brief press; a hold grows a ring through the 400ms long press. */
function Finger({ point, hold }: { point: Point; hold: boolean }) {
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute z-40"
      style={{ left: point.x - 22, top: point.y - 22 }}>
      <m.span
        initial={{ opacity: 0, scale: 1.25 }}
        animate={{ opacity: 1, scale: 0.92 }}
        transition={spring.tactile}
        className="block size-11 rounded-full bg-black/15 ring-1 ring-black/20 dark:bg-white/20 dark:ring-white/25"
      />
      {hold && (
        <m.span
          initial={{ opacity: 0.9, scale: 0.7 }}
          animate={{ opacity: 0, scale: 1.9 }}
          transition={{ duration: 0.5, ease: ease.settle }}
          className="absolute inset-0 rounded-full border-2 border-white shadow-[0_0_0_1px_rgb(0_0_0/0.15)]"
        />
      )}
    </span>
  )
}

// image-generation-loader-effect.ts, ported from SkSL: a pearl sheen, foil lines and a glare crossing every 2.4s.
const HOLO_SHADER = `
precision highp float;
uniform vec2 uResolution;
uniform float uTime;
uniform float uStatic;
uniform vec3 uSurfaceColor;
uniform float uDensity;
const float CYCLE_SECONDS = 2.4;
float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
vec3 spectrum(float hue) { return 0.5 + 0.5 * cos(6.28318 * (hue + vec3(0.0, 0.33, 0.67))); }
void main() {
  vec2 position = vec2(gl_FragCoord.x, uResolution.y * uDensity - gl_FragCoord.y) / uDensity;
  float shortSide = min(uResolution.x, uResolution.y);
  vec2 p = (position - uResolution * 0.5) / shortSide;
  vec2 direction = normalize(vec2(1.0, 0.55));
  float along = dot(p, vec2(-direction.y, direction.x));
  float extent = 0.5 * (direction.x * uResolution.x + direction.y * uResolution.y) / shortSide;
  float dark = 1.0 - smoothstep(0.25, 0.6, dot(uSurfaceColor, vec3(0.2126, 0.7152, 0.0722)));
  float cycle = fract(uTime / CYCLE_SECONDS);
  float eased = mix(cycle, cycle * cycle * (3.0 - 2.0 * cycle), 0.5);
  float light = mix(-extent - 0.35, extent + 0.35, eased);
  float presence = smoothstep(0.0, 0.12, cycle) * smoothstep(1.0, 0.88, cycle);
  float x = dot(p, direction) - light + 0.06 * along * along;
  float spotOffset = along + (eased - 0.5) * 0.4;
  float spot = exp(-spotOffset * spotOffset * 2.5);
  float wash = exp(-x * x * 5.0) * presence;
  float band = exp(-x * x * 30.0) * presence;
  float core = exp(-x * x * 260.0) * presence;
  float pearlHue = dot(p, vec2(0.45, 0.3)) + 0.08 * sin(6.28318 * cycle);
  vec3 pearl = mix(vec3(1.0), spectrum(pearlHue), 0.35);
  float foilHue = dot(p, vec2(0.9, -0.42)) * 14.0 + light * 2.0;
  vec3 foil = mix(vec3(1.0), spectrum(foilHue), mix(0.45, 0.7, dark));
  float sparkle = smoothstep(0.985, 1.0, hash(floor(position))) * band;
  float pearlAlpha = mix(0.2, 0.1, dark) * (0.4 + 0.6 * wash);
  float foilAlpha = band * mix(0.5, 0.32, dark) * (0.5 + 0.5 * spot);
  float glareAlpha = clamp(core * mix(0.8, 0.65, dark) * (0.3 + 0.7 * spot) + wash * mix(0.1, 0.06, dark) + sparkle * 0.7, 0.0, 1.0);
  vec3 color = pearl * pearlAlpha;
  float alpha = pearlAlpha;
  color = foil * foilAlpha + color * (1.0 - foilAlpha);
  alpha = foilAlpha + alpha * (1.0 - foilAlpha);
  color = glareAlpha + color * (1.0 - glareAlpha);
  alpha = glareAlpha + alpha * (1.0 - glareAlpha);
  float live = 1.0 - uStatic;
  gl_FragColor = vec4(color * live, alpha * live);
}`
const DENSITY = 2

/** ImageGenerationLoader's shader on WebGL; inactive (off screen, reduced motion) it leaves the plain card. */
function HoloLoader({
  width,
  height,
  active,
  dark
}: {
  width: number
  height: number
  active: boolean
  dark: boolean
}) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const props = useRef({ active, dark })
  props.current = { active, dark }

  useEffect(() => {
    const gl = canvas.current?.getContext('webgl', { premultipliedAlpha: true })
    if (!gl) return
    const shader = (type: number, source: string) => {
      const item = gl.createShader(type)
      if (!item) return null
      gl.shaderSource(item, source)
      gl.compileShader(item)
      return item
    }
    const program = gl.createProgram()
    const vertex = shader(gl.VERTEX_SHADER, 'attribute vec2 a; void main() { gl_Position = vec4(a, 0.0, 1.0); }')
    const fragment = shader(gl.FRAGMENT_SHADER, HOLO_SHADER)
    if (!program || !vertex || !fragment) return
    gl.attachShader(program, vertex)
    gl.attachShader(program, fragment)
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return
    // Bound first: the linter reads a bare `use…` call as a React hook.
    const activate = gl.useProgram.bind(gl)
    activate(program)
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    gl.enableVertexAttribArray(0)
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
    const uniform = (name: string) => gl.getUniformLocation(program, name)
    gl.uniform2f(uniform('uResolution'), width, height)
    gl.uniform1f(uniform('uDensity'), DENSITY)
    const time = uniform('uTime')
    const still = uniform('uStatic')
    const surface = uniform('uSurfaceColor')

    let frame = 0
    let clock = 0
    let last = performance.now()
    const draw = (now: number) => {
      const { active: running, dark: isDark } = props.current
      // Clamp long frames so a hidden tab resumes where it paused instead of jumping.
      clock = running ? (clock + Math.min(now - last, 64) / 1000) % 1200 : 0
      last = now
      const level = isDark ? 0 : 245 / 255
      gl.uniform3f(surface, level, level, level)
      gl.uniform1f(time, clock)
      gl.uniform1f(still, running ? 0 : 1)
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
      frame = requestAnimationFrame(draw)
    }
    frame = requestAnimationFrame(draw)
    return () => {
      cancelAnimationFrame(frame)
      gl.getExtension('WEBGL_lose_context')?.loseContext()
    }
  }, [width, height])

  return (
    <canvas
      ref={canvas}
      width={Math.round(width * DENSITY)}
      height={Math.round(height * DENSITY)}
      className="pointer-events-none absolute inset-0 size-full"
    />
  )
}
