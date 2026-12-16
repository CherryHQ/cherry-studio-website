import { ChevronRight, Eye, type LucideIcon, Plus } from 'lucide-react'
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

export function PluginRow({ icon, name, hint }: { icon: ReactNode; name: string; hint?: string }) {
  return (
    <div className="flex items-center gap-3 py-2.5">
      <span className={cn('grid size-10 shrink-0 place-items-center rounded-[11px] border', tone.border)}>{icon}</span>
      <div className="min-w-0 flex-1">
        <p className="font-medium">{name}</p>
        {hint && <p className={cn('truncate text-[13px] leading-5', tone.muted)}>{hint}</p>}
      </div>
      <span className={cn('grid size-8 place-items-center rounded-full border', tone.border)}>
        <Plus size={16} />
      </span>
    </div>
  )
}

export function SettingSwitchRow({
  icon: Icon,
  label,
  enabled,
  detail,
  manage
}: {
  icon: LucideIcon
  label: string
  enabled: boolean
  detail?: string
  manage?: string
}) {
  return (
    <GroupedCard>
      <div className="flex items-start gap-3 py-2">
        <Icon className="mt-1 size-5 shrink-0" />
        <div className="flex-1">
          <span>{label}</span>
          {detail && <p className={cn('text-xs', tone.muted)}>{detail}</p>}
        </div>
        <span
          className={cn(
            'flex h-[29px] w-[52px] items-center rounded-full p-[2px] motion-safe:transition-colors',
            enabled ? 'bg-green-500' : tone.secondaryActive
          )}>
          <span
            className={cn(
              'size-[25px] rounded-full bg-white shadow-sm motion-safe:transition-transform',
              enabled && 'translate-x-[23px]'
            )}
          />
        </span>
      </div>
      {manage && (
        <div className="flex items-center justify-between py-2 text-sm">
          {manage}
          <ChevronRight size={15} />
        </div>
      )}
    </GroupedCard>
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
