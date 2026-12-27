import {
  Clock,
  FileSearch,
  Languages,
  type LucideIcon,
  MessageSquare,
  MousePointerClick,
  Palette,
  Plus,
  Search,
  X
} from 'lucide-react'
import type { ReactNode } from 'react'

import { cn } from '@/lib/utils'

// Default sidebar shortcuts, in preference order (preferenceSchemas `ui.sidebar_shortcut`).
const SIDEBAR_APPS: { id: string; icon: LucideIcon }[] = [
  { id: 'agents', icon: MousePointerClick },
  { id: 'assistants', icon: MessageSquare },
  { id: 'tasks', icon: Clock },
  { id: 'translate', icon: Languages },
  { id: 'paintings', icon: Palette },
  { id: 'knowledge', icon: FileSearch }
]

/** The bundled default user avatar (renderer/assets/images/avatar.svg). */
export function DefaultAvatar({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 1158 1158" aria-hidden="true" className={cn('shrink-0 rounded-full', className)}>
      <rect width="1158" height="1158" fill="#7EDBC2" fillOpacity="0.25" />
      <circle cx="579.5" cy="447" r="202" fill="#49B8A3" fillOpacity="0.97" />
      <path
        d="M579.5 689C796.272 689 972 864.728 972 1081.5V1158H187V1081.5C187 864.728 362.728 689 579.5 689Z"
        fill="#6ACBB9"
        fillOpacity="0.42"
      />
    </svg>
  )
}

/** EmojiIcon from @cherrystudio/ui: the glyph over a blurred, enlarged copy of itself. */
export function EmojiIcon({ emoji, size }: { emoji: string; size: number }) {
  return (
    <span
      aria-hidden="true"
      className="relative flex shrink-0 items-center justify-center overflow-hidden rounded-full"
      style={{ width: size, height: size }}>
      <span
        className="absolute inset-0 flex scale-150 items-center justify-center opacity-40 blur-sm"
        style={{ fontSize: size * 1.2, lineHeight: 1 }}>
        {emoji}
      </span>
      <span className="relative" style={{ fontSize: size * 0.7, lineHeight: 1 }}>
        {emoji}
      </span>
    </span>
  )
}

interface DesktopTab {
  title: string
  icon: ReactNode
  active?: boolean
}

/** AppShellTabBar's macOS layout, including the reserved space beside the window controls. */
function MacTabStrip({ tabs }: { tabs: DesktopTab[] }) {
  return (
    <div className="flex h-11 shrink-0 items-center gap-1 pr-2 pl-[31px] text-muted-foreground" aria-hidden="true">
      {tabs.map(({ title, icon, active }, i) => (
        <div
          key={title}
          className={cn(
            'relative flex h-[30px] min-w-14 max-w-40 flex-1 items-center gap-1.5 rounded-[10px] px-2 text-xs',
            active && 'bg-sidebar-foreground/12 font-medium text-sidebar-foreground'
          )}>
          {i > 0 && !active && !tabs[i - 1].active && (
            <span className="absolute -left-[3px] h-4 w-[1.5px] bg-border/80" />
          )}
          {icon}
          <span className="min-w-0 flex-1 overflow-hidden whitespace-nowrap [mask-image:linear-gradient(to_right,black_80%,transparent)]">
            {title}
          </span>
          {active && <X className="mx-1 size-2.5 shrink-0 text-muted-foreground" />}
        </div>
      ))}
      <Plus className="ml-0.5 box-content size-3.5 p-[7px]" />
      <Search className="ml-auto box-content size-4 p-2" strokeWidth={1.8} />
    </div>
  )
}

/**
 * Desktop window chrome from the renderer AppShell: 50px icon rail (with the macOS window controls in its top band),
 * a 44px tab bar, and the rounded content card the page renders into.
 */
export default function AppShell({ tabs, children }: { tabs: DesktopTab[]; children: ReactNode }) {
  return (
    <div className="app-surface flex h-full bg-sidebar text-foreground">
      <aside className="flex w-[50px] shrink-0 flex-col items-center" aria-hidden="true">
        <div className="flex h-11 w-[50px] shrink-0 items-center gap-[9px] pl-3">
          <span className="size-3.5 shrink-0 rounded-full border border-black/10 bg-[#ff5f57]" />
          <span className="size-3.5 shrink-0 rounded-full border border-black/10 bg-[#febc2e]" />
          <span className="size-3.5 shrink-0 rounded-full border border-black/10 bg-[#28c840]" />
        </div>
        <div className="flex flex-1 flex-col items-center gap-1 px-1.5 pt-1">
          {SIDEBAR_APPS.map(({ id, icon: Icon }) => (
            <span
              key={id}
              className={cn(
                'flex size-9 items-center justify-center rounded-full text-muted-foreground',
                id === 'agents' && 'bg-sidebar-foreground/12 text-sidebar-foreground'
              )}>
              <Icon className="size-[18px]" strokeWidth={1.6} />
            </span>
          ))}
        </div>
        <span className="mb-2.5 flex size-9 items-center justify-center">
          <DefaultAvatar className="size-6.5" />
        </span>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <MacTabStrip tabs={tabs} />
        <div className="flex min-h-0 flex-1 pr-1.5 pb-1.5">
          <div className="relative flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden rounded-[12px] border-[0.5px] border-border bg-background">
            {children}
          </div>
        </div>
      </div>
    </div>
  )
}
