import { Bot, Ellipsis, MessageCircle } from 'lucide-react'

import { cn } from '@/lib/utils'
import { tone } from '../tokens'
import { GlassCapsule } from './Chrome'

// The default dock pins Agents. Unpinned modules (Drawings and Plugins) select More.
const tabs = [
  { id: 'chat', icon: MessageCircle },
  { id: 'agents', icon: Bot },
  { id: 'more', icon: Ellipsis }
] as const
type Tab = (typeof tabs)[number]['id']
export type DockLabels = Record<Tab, string>

export function BottomTabBar({ active, labels }: { active: Tab; labels: DockLabels }) {
  return (
    <GlassCapsule className="mx-auto mt-3 h-16 w-[86%] gap-0 p-1">
      {tabs.map(({ id, icon: Icon }) => (
        <span
          key={id}
          data-active={id === active}
          className={cn(
            'flex h-full flex-1 flex-col items-center justify-center gap-0.5 rounded-full text-[11px] leading-4 font-medium',
            id === active && [tone.secondary, tone.tagBlueText]
          )}>
          <Icon size={23} strokeWidth={id === active ? 2.4 : 1.9} />
          {labels[id]}
        </span>
      ))}
    </GlassCapsule>
  )
}
