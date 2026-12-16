import {
  ArrowUp,
  ChevronDown,
  CircleCheck,
  CirclePause,
  Code,
  Copy,
  Ellipsis,
  LayoutGrid,
  LoaderCircle,
  Menu,
  Mic,
  NotebookPen,
  NotepadText,
  Palette,
  Plus,
  ShieldCheck,
  ToolCase,
  Trash2
} from 'lucide-react'
import { useLayoutEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { useSearchParams } from 'react-router-dom'

import powerpoint from '@/assets/images/brand/skill/powerpoint.svg'
import deepseek from '@/assets/images/provider_logo/deepseek-color.svg'
import { agentDemo } from '@/content/demos/agents'
import type en from '@/i18n/lang/en.json'
import { cn } from '@/lib/utils'
import { NewChatIcon } from '../../mobile/primitives/Icons'
import AppShell, { DefaultAvatar, EmojiIcon } from '../../primitives/AppShell'
import { PlaybackButton } from '../../primitives/PlaybackButton'
import { useDemoLocale } from '../../primitives/useDemoLocale'
import { AgentSessionBar } from '../parts'
import { PresentationPreview, Slide } from './Presentation'
import { useWorkspacePlayback } from './useWorkspacePlayback'

export type WorkspaceCopy = typeof en.paper_home.workspaceDemo
const model = 'DeepSeek V4 Flash'
const avatars = ['🍒', '📒', '📊', '🔍', '👨‍💻', '🧪', '🔭', '📅', '✍️', '🎨', '📈', '💡', '👥', '✉️', '📄', '👩‍💼', '🤖']
const tabIcons = [Code, Palette, LayoutGrid, NotepadText]

function AgentList({ copy }: { copy: WorkspaceCopy }) {
  return (
    <div className="w-[240px] shrink-0 overflow-hidden border-r-[0.5px] border-border p-1.5 text-[13px] leading-5">
      <div className="flex h-8 items-center gap-1.5 px-1.5">
        <Plus className="mx-1 size-4 text-muted-foreground" />
        {copy.add}
        <Ellipsis className="ml-auto size-4 text-muted-foreground" />
      </div>
      <div className="pt-[3px]">
        {copy.agents.map((name, i) => (
          <div key={name} className="flex h-9 items-center">
            <div
              className={cn(
                'flex h-8 w-full items-center gap-1.5 rounded-lg px-1.5',
                i === 1 && 'bg-accent font-medium'
              )}>
              <EmojiIcon emoji={avatars[i]} size={24} />
              {name}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function ComposerActions({ compact = false }: { compact?: boolean }) {
  return (
    <div className="ml-auto flex items-center gap-1.5 text-muted-foreground">
      <span className="flex h-7 items-center gap-1.5 px-1.5 text-xs group-data-[dark=true]/site:text-foreground">
        <img src={deepseek} className="size-4" alt="" />
        {model}
        <ChevronDown size={13} className="text-muted-foreground" />
      </span>
      <span className="relative size-5 rounded-full bg-[conic-gradient(#35b568_4%,var(--border)_0)]">
        <span className="absolute inset-[2px] rounded-full bg-composer" />
      </span>
      <Mic className="mx-1.5 size-[18px]" />
      <span className="grid size-7.5 place-items-center [&>*]:col-start-1 [&>*]:row-start-1">
        <span
          data-part={compact ? undefined : 'send'}
          className="grid size-5 place-items-center rounded-full bg-foreground text-background opacity-40">
          <ArrowUp size={16} strokeWidth={2.5} />
        </span>
        {!compact && <CirclePause data-part="busy" className="size-5 text-destructive opacity-0" />}
      </span>
    </div>
  )
}

function Composer({ copy, compact = false }: { copy: WorkspaceCopy; compact?: boolean }) {
  const { locale } = useDemoLocale()
  const agent = agentDemo[locale]
  if (compact)
    return (
      <div className="absolute inset-x-[45px] bottom-3 flex items-center gap-2 rounded-[20px] border-[0.5px] border-border bg-composer px-2 py-1 text-sm text-muted-foreground shadow-sm">
        <Plus className="mx-1.5 size-[18px] shrink-0" />
        <span className="flex-1 truncate opacity-70">{agent.placeholder}</span>
        <ComposerActions compact />
      </div>
    )
  return (
    <div
      data-part="composer"
      className="relative rounded-[20px] border-[0.5px] border-border bg-composer pt-2 shadow-sm">
      <span className="absolute top-[5px] right-[5px] size-3 rounded-tr-[16px] border-t-[1.5px] border-r-[1.5px] border-foreground/60 opacity-70" />
      <div className="grid h-[46px] items-start px-[15px] pt-1.5 text-sm leading-[1.4] [&>span]:col-start-1 [&>span]:row-start-1">
        <span data-part="idle" className="text-muted-foreground/70">
          {agent.placeholder}
        </span>
        <span data-part="busy" className="text-muted-foreground/70 opacity-0">
          {agent.placeholderBusy}
        </span>
        <span data-part="input" className="w-fit overflow-hidden border-r border-blue-500 whitespace-pre opacity-0">
          {copy.prompt}
        </span>
      </div>
      <div className="flex h-10 items-center gap-1.5 px-2">
        <div className="flex items-center gap-1.5 text-muted-foreground group-data-[dark=true]/site:text-foreground [&>svg]:m-1.5 [&>svg]:size-[18px]">
          <NewChatIcon />
          <ToolCase />
          <ShieldCheck />
          <Plus />
        </div>
        <ComposerActions />
      </div>
    </div>
  )
}

function Output({ copy }: { copy: WorkspaceCopy }) {
  return (
    <div data-part="output" className="mt-4">
      <div className="mb-1.5 font-medium text-muted-foreground">{copy.outputs}</div>
      <div
        data-part="file"
        className="flex items-center gap-2.5 rounded-lg border-[0.5px] border-border bg-foreground/[.02] py-2 pr-2 pl-2.5">
        <span className="grid size-8 place-items-center rounded-md bg-background">
          <img src={powerpoint} alt="" className="size-5" />
        </span>
        <div className="flex-1">
          <div className="text-[13px] leading-5 font-medium">{copy.file}</div>
          <div className="relative text-xs text-muted-foreground">
            <span data-part="format">{copy.format}</span>
            <span data-part="hover" className="absolute inset-0 opacity-0">
              {copy.preview}
            </span>
          </div>
        </div>
        <span className="flex h-8 items-center gap-1.5 rounded-lg border-[0.5px] border-border bg-background px-3 text-[13px] font-medium shadow-xs">
          {copy.openWith}
          <ChevronDown className="size-3.5 text-muted-foreground" />
        </span>
      </div>
      <div className="mt-2 flex h-6.5 items-center gap-4 pl-1.5 text-muted-foreground/80">
        {[Copy, NotebookPen, Trash2, Menu].map((Icon) => (
          <Icon key={Icon.displayName} size={14} />
        ))}
      </div>
    </div>
  )
}

function Conversation({ copy }: { copy: WorkspaceCopy }) {
  const name = copy.agents[1]
  return (
    <div className="relative flex min-w-0 flex-1 flex-col">
      <AgentSessionBar agentName={name} avatar={avatars[1]} workspace={copy.workspace} picking={false} />
      {/* Desktop MessageList and ComposerSurface share a 24px base plus 21px anchor gutter at this width. */}
      <div className="relative flex min-h-0 flex-1 flex-col px-[45px] pb-3 text-sm">
        <div
          data-part="intro"
          className="absolute inset-x-0 top-[142px] flex flex-col items-center gap-4 text-2xl font-semibold opacity-0">
          <EmojiIcon size={72} emoji={avatars[1]} />
          {name}
        </div>
        <div className="flex-1 pt-4">
          <div data-part="user" className="flex justify-end gap-2.5">
            <span className="rounded-[10px] bg-black/[.045] px-4 py-2.5 leading-[1.65] group-data-[dark=true]/site:bg-sidebar">
              {copy.prompt}
            </span>
            <DefaultAvatar className="mt-1.5 size-[30px]" />
          </div>
          <div data-part="reply" className="mt-10 flex gap-2.5">
            <EmojiIcon size={30} emoji={avatars[1]} />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 font-semibold leading-5">
                {name}
                <span className="flex items-center gap-1 text-xs leading-5 font-normal text-muted-foreground/80">
                  <img className="size-4" src={deepseek} alt="" />
                  {model}
                </span>
              </div>
              <div className="mt-2">
                {copy.steps.map((step) => (
                  <div key={step} data-part="step" className="flex h-7 items-center gap-1.5">
                    <span className="relative grid size-5 place-items-center">
                      <LoaderCircle data-part="spinner" className="absolute size-3.5 text-blue-500 opacity-0" />
                      <CircleCheck data-part="check" className="size-3.5 text-green-600" />
                    </span>
                    {step}
                  </div>
                ))}
              </div>
              <div className="mt-4 grid grid-cols-3 gap-3">
                {copy.slides.map((title, i) => (
                  <div key={title} data-part="thumbnail" className="overflow-hidden rounded-md">
                    <Slide copy={copy} index={i} />
                  </div>
                ))}
              </div>
              <Output copy={copy} />
            </div>
          </div>
        </div>
        <Composer copy={copy} />
      </div>
      <PresentationPreview copy={copy}>
        <Composer copy={copy} compact />
      </PresentationPreview>
    </div>
  )
}

/** One desktop coordinate system at every breakpoint, including the pointer and the preview pane. */
export default function WorkspaceDemo() {
  const { t } = useTranslation()
  const [params] = useSearchParams()
  const copy = t('paper_home.workspaceDemo', { returnObjects: true }) as WorkspaceCopy
  const stage = useRef<HTMLDivElement>(null)
  const { playing, toggle } = useWorkspacePlayback(stage)
  useLayoutEffect(() => {
    const desktop = stage.current
    if (!desktop?.parentElement) return
    const observer = new ResizeObserver(([entry]) => {
      desktop.style.scale = String(entry.contentRect.width / desktop.offsetWidth)
    })
    observer.observe(desktop.parentElement)
    return () => observer.disconnect()
  }, [])
  const tabs = [
    { title: 'DeepSeek Key Miles', icon: <EmojiIcon emoji="👨‍💼" size={14} /> },
    { title: copy.tabs[0], icon: <EmojiIcon emoji={avatars[1]} size={14} />, active: true },
    ...tabIcons.map((Icon, i) => ({
      title: copy.tabs[i + 1],
      icon: <Icon className="size-3.5 shrink-0" strokeWidth={1.7} />
    }))
  ]
  return (
    <div
      className={cn('grid size-full place-items-center', params.get('theme') !== 'dark' && 'light')}
      role="group"
      aria-label={copy.description}>
      <div className="relative aspect-[1104/722] w-[86.25%] overflow-hidden rounded-[1.45%/2.22%] shadow-[0_14px_42px_#1c172b2e]">
        <div
          ref={stage}
          aria-hidden="true"
          className="absolute top-0 left-0 h-[722px] w-[1104px] origin-top-left select-none [font-family:'Desktop_Ubuntu',-apple-system,BlinkMacSystemFont,system-ui,sans-serif] [--radius:10px]">
          <AppShell active="agents" tab={tabs}>
            <div className="flex h-full min-h-0">
              <AgentList copy={copy} />
              <Conversation copy={copy} />
            </div>
          </AppShell>
          <svg
            data-part="cursor"
            className="absolute top-0 left-0 h-7 w-6 overflow-visible opacity-0 drop-shadow-md"
            viewBox="0 0 24 28">
            <path
              d="M1 1 3 24 9 18 15 28 20 25 14 15 23 14Z"
              stroke="white"
              fill="#18191b"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      </div>
      <PlaybackButton playing={playing} label={playing ? copy.pause : copy.play} onToggle={toggle} />
    </div>
  )
}
