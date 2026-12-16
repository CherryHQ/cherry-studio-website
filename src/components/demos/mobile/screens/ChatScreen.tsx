import { ChevronRight, Copy, GitBranch, Languages, RotateCcw, Share, Trash2 } from 'lucide-react'

import { cn } from '@/lib/utils'
import { MobileScreenShell } from '../MobileScreenShell'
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
  assistant,
  prompt,
  ideas,
  time,
  placeholder,
  disclaimer
}: {
  assistant: string
  prompt: string
  ideas: { title: string; body: string }[]
  time: string
  placeholder: string
  disclaimer: string
}) {
  return (
    <MobileScreenShell
      className={tone.chat}
      header={<ChatHeader assistant={assistant} />}
      bottom={<FloatingComposer placeholder={placeholder} disclaimer={disclaimer} />}>
      <p className={cn('mt-5 ml-auto max-w-[88%] rounded-2xl p-3', tone.secondary)}>{prompt}</p>
      <p className="mt-6 flex items-center gap-2 font-medium">
        🍒 {assistant} <span className={cn('text-xs font-normal', tone.tertiary)}>MiniMax-M2.7</span>
      </p>
      <div className={cn('my-3 flex items-center gap-1 border-b pb-3 text-sm', tone.muted, tone.border)}>
        {time}
        <ChevronRight size={15} />
      </div>
      <ol className="flex flex-1 list-decimal flex-col justify-evenly gap-3 pl-6 pr-1 leading-[1.45]">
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
