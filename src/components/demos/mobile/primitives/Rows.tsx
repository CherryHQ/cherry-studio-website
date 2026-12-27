import { Eye, Plus } from 'lucide-react'
import type { ReactNode } from 'react'

import { cn } from '@/lib/utils'
import { providerIcon } from '../../primitives/brand'
import { tone } from '../tokens'

export function GroupedCard({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        'divide-y divide-black/5 rounded-2xl px-3 group-data-[dark=true]/site:divide-white/10',
        tone.card,
        className
      )}>
      {children}
    </div>
  )
}

export function PluginRow({
  icon,
  name,
  hint,
  status
}: {
  icon: ReactNode
  name: string
  hint?: string
  status?: string
}) {
  return (
    <div className="flex items-center gap-3 py-1.5">
      <span className={cn('grid size-10 shrink-0 place-items-center rounded-[11px] border', tone.border)}>{icon}</span>
      <div className="min-w-0 flex-1">
        <p className="font-medium">{name}</p>
        {hint && (
          <p className={cn('text-[13px] leading-5', status ? 'line-clamp-2' : 'truncate', tone.muted)}>{hint}</p>
        )}
      </div>
      {status ? (
        <span className={cn('text-sm', tone.muted)}>{status}</span>
      ) : (
        <span className={cn('grid size-8 place-items-center rounded-full border', tone.border)}>
          <Plus size={16} />
        </span>
      )}
    </div>
  )
}

export function ModelRow({ id, name, vision }: { id: string; name: string; vision: boolean }) {
  const icon = providerIcon(id)
  return (
    <div className="flex items-center gap-3 py-2.5">
      <img alt="" className="size-8 rounded-lg group-data-[dark=true]/site:hidden" src={icon.light} />
      <img alt="" className="hidden size-8 rounded-lg group-data-[dark=true]/site:block" src={icon.dark} />
      {name}
      {vision && <Eye size={16} className={cn('ml-auto', tone.tagBlueText)} />}
    </div>
  )
}
