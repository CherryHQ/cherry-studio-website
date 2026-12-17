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
  Settings,
  Store,
  X
} from 'lucide-react'
import type { ReactNode, SVGProps } from 'react'
import { useTranslation } from 'react-i18next'

import { cn } from '@/lib/utils'

export type AppNav = 'agents' | 'assistants' | 'tasks' | 'translate' | 'paintings' | 'knowledge' | 'marketplace'

// Default sidebar shortcuts, in preference order (preferenceSchemas `ui.sidebar_shortcut`).
const SIDEBAR_APPS: { id: Exclude<AppNav, 'marketplace'>; icon: LucideIcon }[] = [
  { id: 'agents', icon: MousePointerClick },
  { id: 'assistants', icon: MessageSquare },
  { id: 'tasks', icon: Clock },
  { id: 'translate', icon: Languages },
  { id: 'paintings', icon: Palette },
  { id: 'knowledge', icon: FileSearch }
]

export function SidebarCollapseIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} aria-hidden="true" {...props}>
      <rect x="3.5" y="4" width="17" height="16" rx="4" />
      <path d="M8.2 8v8" strokeLinecap="round" />
    </svg>
  )
}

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

/** Strips the "Cherry Studio — " window-title prefix the demos use for their tab label. */
export function tabTitle(windowTitle: string) {
  return windowTitle.replace(/^Cherry Studio\s*[—-]\s*/, '')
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

interface AppShellProps {
  active: AppNav
  showcase?: boolean
  tab: { title: string; emoji?: string } | DesktopTab[]
  children: ReactNode
}

// The marketing showcase uses the desktop app's expanded sidebar layout.
function ExpandedSidebar({ active }: { active: AppNav }) {
  const { t } = useTranslation()
  const labels = {
    agents: t('workspace_home.workspace.work'),
    assistants: t('workspace_home.workspace.chat'),
    tasks: t('workspace_home.workspace.schedule'),
    translate: t('workspace_home.workspace.translate'),
    paintings: t('workspace_home.workspace.images'),
    knowledge: t('workspace_home.workspace.library')
  }
  return (
    <aside className="flex w-[136px] shrink-0 flex-col px-2 text-[13px] text-muted-foreground" aria-hidden="true">
      <div className="flex h-11 items-center gap-2 pl-2">
        <span className="size-3 rounded-full bg-[#ff5f57]" />
        <span className="size-3 rounded-full bg-[#febc2e]" />
        <span className="size-3 rounded-full bg-[#28c840]" />
      </div>
      <div className="flex flex-1 flex-col gap-0.5">
        {SIDEBAR_APPS.map(({ id, icon: Icon }) => (
          <span
            key={id}
            className={cn(
              'flex h-8 items-center gap-2.5 rounded-full px-2.5',
              id === active && 'bg-sidebar-foreground/12 font-medium text-sidebar-foreground'
            )}>
            <Icon className="size-4" strokeWidth={1.7} fill={id === active ? 'currentColor' : 'none'} />
            {labels[id]}
          </span>
        ))}
      </div>
      <div className="flex items-center gap-2 px-2 pb-3">
        <DefaultAvatar className="size-6.5" />
        <span className="flex-1 truncate text-sidebar-foreground">{t('workspace_home.workspace.user')}</span>
        <Settings className="size-4.5" strokeWidth={1.6} />
      </div>
    </aside>
  )
}

/**
 * Desktop window chrome from the renderer AppShell: 50px icon rail (with the macOS window controls in its top band),
 * a 44px tab bar, and the rounded content card the page renders into.
 */
export default function AppShell({ active, tab, children, showcase }: AppShellProps) {
  const mac = Array.isArray(tab)
  // Marketplace opens as a tab with its own icon and is not one of the default rail shortcuts.
  const ActiveIcon =
    active === 'marketplace' ? Store : (SIDEBAR_APPS.find((app) => app.id === active)?.icon ?? MessageSquare)

  return (
    <div
      className={cn(
        'app-surface flex h-full bg-sidebar text-foreground',
        showcase &&
          '[font-family:system-ui,sans-serif] dark:bg-linear-to-br dark:from-[#29292f] dark:via-[#222226] dark:to-[#292932]'
      )}>
      {showcase ? (
        <ExpandedSidebar active={active} />
      ) : (
        <aside
          className={cn('w-[50px] shrink-0 flex-col items-center', mac ? 'flex' : 'hidden sm:flex')}
          aria-hidden="true">
          {mac ? (
            <div className="flex h-11 w-[50px] shrink-0 items-center gap-[9px] pl-3">
              <span className="size-3.5 shrink-0 rounded-full border border-black/10 bg-[#ff5f57]" />
              <span className="size-3.5 shrink-0 rounded-full border border-black/10 bg-[#febc2e]" />
              <span className="size-3.5 shrink-0 rounded-full border border-black/10 bg-[#28c840]" />
            </div>
          ) : (
            <div className="flex h-11 shrink-0 items-center gap-1.5 pl-1">
              <span className="size-2.5 rounded-full bg-foreground/20" />
              <span className="size-2.5 rounded-full bg-foreground/20" />
              <span className="size-2.5 rounded-full bg-foreground/20" />
            </div>
          )}
          <div className={cn('flex flex-1 flex-col items-center gap-1 px-1.5', mac && 'pt-1')}>
            {SIDEBAR_APPS.map(({ id, icon: Icon }) => (
              <span
                key={id}
                className={cn(
                  'flex size-9 items-center justify-center rounded-full text-muted-foreground',
                  id === active && 'bg-sidebar-foreground/12 text-sidebar-foreground'
                )}>
                <Icon
                  className="size-[18px]"
                  strokeWidth={1.6}
                  fill={id === active && id === 'assistants' ? 'currentColor' : 'none'}
                />
              </span>
            ))}
          </div>
          <span className={cn('flex size-9 items-center justify-center', mac ? 'mb-2.5' : 'pb-2.5')}>
            <DefaultAvatar className="size-6.5" />
          </span>
        </aside>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        {mac ? (
          <MacTabStrip tabs={tab} />
        ) : (
          <div className="flex h-11 shrink-0 items-center gap-1 pl-1.5 sm:pl-0" aria-hidden="true">
            <span className="flex h-[30px] min-w-[56px] max-w-[180px] items-center gap-1.5 rounded-[10px] bg-sidebar-foreground/12 px-2 text-sidebar-foreground">
              {tab.emoji ? (
                <EmojiIcon emoji={tab.emoji} size={14} />
              ) : (
                <ActiveIcon className="size-3.5 shrink-0" strokeWidth={1.8} />
              )}
              <span className="min-w-0 flex-1 truncate text-xs font-medium">{tab.title}</span>
              <X className="size-2.5 shrink-0" />
            </span>
            <span className="ml-0.5 flex size-7 items-center justify-center text-muted-foreground">
              <Plus className="size-3.5" />
            </span>
            <span className="mr-2 ml-auto flex size-8 items-center justify-center text-muted-foreground">
              <Search className="size-4" strokeWidth={1.8} />
            </span>
          </div>
        )}
        <div className={cn('flex min-h-0 flex-1 pr-1.5 pb-1.5', !mac && 'pl-1.5 sm:pl-0')}>
          <div className="relative flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden rounded-[12px] border-[0.5px] border-border bg-background">
            {children}
          </div>
        </div>
      </div>
    </div>
  )
}
