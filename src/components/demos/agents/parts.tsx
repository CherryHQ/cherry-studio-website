import { ChevronDown, Folder, FolderOpen, Globe, ListCollapse, Waypoints } from 'lucide-react'

import { EmojiIcon } from '../primitives/AppShell'

const shortcuts = [FolderOpen, Globe, ListCollapse, Waypoints]

export function AgentSessionBar({
  agentName,
  avatar,
  workspace
}: {
  agentName: string
  avatar: string
  workspace: string
}) {
  return (
    // Sized by its own column rather than the viewport, so a narrow chat beside a pane stays tidy.
    <div className="@container/bar shrink-0">
      <div className="flex h-11 items-center justify-between gap-2 px-3">
        <div className="flex min-w-0 items-center gap-0.5" aria-hidden="true">
          <span className="flex size-[30px] shrink-0 items-center justify-center text-muted-foreground">
            <svg viewBox="0 0 24 24" fill="none" className="size-[18px]">
              <rect x="3.5" y="4" width="17" height="16" rx="4" stroke="currentColor" strokeWidth="1.7" />
              <path d="M9.5 5v14" stroke="currentColor" strokeLinecap="round" strokeWidth="1.7" />
            </svg>
          </span>
          <span className="flex size-7 shrink-0 items-center justify-center">
            <EmojiIcon size={20} emoji={avatar} />
          </span>
          <span className="hidden h-8 shrink-0 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium @lg/bar:flex">
            {agentName}
          </span>
          <span className="flex h-8 shrink-0 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium">
            <Folder className="size-5 text-muted-foreground" />
            <span className="hidden @sm/bar:inline">{workspace}</span>
            <ChevronDown className="hidden size-3.5 text-muted-foreground @sm/bar:block" />
          </span>
        </div>
        <div className="flex shrink-0 items-center gap-0.5 text-muted-foreground" aria-hidden="true">
          {shortcuts.map((Icon) => (
            <span key={Icon.displayName} className="flex size-[30px] items-center justify-center rounded-md">
              <Icon className="size-3.5" />
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}
