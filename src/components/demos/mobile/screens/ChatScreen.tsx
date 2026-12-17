import { ChevronRight, Copy, GitBranch, Languages, RotateCcw, Share, Trash2 } from 'lucide-react'

import { cn } from '@/lib/utils'
import { MobileScreenShell } from '../MobileScreenShell'
import { BottomTabBar, type DockLabels } from '../primitives/BottomTabBar'
import { ChatHeader, FloatingComposer } from '../primitives/Chrome'
import { tone } from '../tokens'

function MessageActionBar() {
  return (
    <div className={cn('flex items-center gap-4 py-2', tone.muted)}>
      {[RotateCcw, Copy, Languages, GitBranch, Share, Trash2].map((Icon) => (
        <Icon key={Icon.displayName} size={16} />
      ))}
      <span className="ml-auto text-xs">8,085 Tokens · 6.96s</span>
    </div>
  )
}

export function ChatScreen({
  tabs,
  assistant,
  prompt,
  ideas,
  time,
  placeholder,
  disclaimer
}: {
  tabs: DockLabels
  assistant: string
  prompt: string
  ideas: { title: string; body: string }[]
  time: string
  placeholder: string
  disclaimer: string
}) {
  return (
    <MobileScreenShell
      tabBar={<BottomTabBar labels={tabs} active="chat" />}
      className={tone.chat}
      header={<ChatHeader assistant={assistant} />}
      bottom={<FloatingComposer placeholder={placeholder} disclaimer={disclaimer} />}>
      <p className={cn('mt-3 ml-auto max-w-[88%] rounded-2xl p-3', tone.secondary)}>{prompt}</p>
      <p className="mt-4 flex items-center gap-2 font-medium">
        🍒 {assistant} <span className={cn('text-xs font-normal', tone.tertiary)}>MiniMax-M2.7</span>
      </p>
      <div className={cn('my-2 flex items-center gap-1 border-b pb-3 text-sm', tone.muted, tone.border)}>
        {time}
        <ChevronRight size={15} />
      </div>
      <ol className="flex flex-1 list-decimal flex-col justify-evenly gap-2 pl-6 pr-1 text-[15px] leading-[1.4]">
        {ideas.map((idea) => (
          <li key={idea.title} className="pl-1">
            <strong className="font-semibold">{idea.title}</strong>
            <p>{idea.body}</p>
          </li>
        ))}
      </ol>
      <MessageActionBar />
    </MobileScreenShell>
  )
}
