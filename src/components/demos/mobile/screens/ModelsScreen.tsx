import { ArrowLeft, Plus, RefreshCw, Search } from 'lucide-react'

import { cn } from '@/lib/utils'
import { MobileScreenShell } from '../MobileScreenShell'
import { GlassButton, GlassCapsule } from '../primitives/Chrome'
import { ModelRow } from '../primitives/Rows'
import { tone } from '../tokens'

type Group = 'chat' | 'image'
type Filter = 'all' | Group

function SegmentedControl({ items, active }: { items: Record<string, string>; active: string }) {
  return (
    <div className={cn('flex rounded-full p-1 text-center text-sm', tone.card)}>
      {Object.entries(items).map(([key, label]) => (
        <span
          key={key}
          className={cn(
            'flex-1 rounded-full px-3 py-1 motion-safe:transition-colors',
            key === active ? cn(tone.secondaryActive, 'font-medium') : tone.muted
          )}>
          {label}
        </span>
      ))}
    </div>
  )
}

export function ModelsScreen({
  copy,
  groups,
  filter
}: {
  copy: { settings: string; model: string; find: string; mine: string; filters: Record<Filter, string> }
  groups: { id: Group; title: string; models: { id: string; name: string; vision: boolean }[] }[]
  filter: Filter
}) {
  return (
    <MobileScreenShell
      header={
        <>
          <GlassButton>
            <ArrowLeft size={20} />
          </GlassButton>
          <div className="mx-auto">
            <SegmentedControl items={{ settings: copy.settings, models: copy.model }} active="models" />
          </div>
          <GlassCapsule>
            <RefreshCw size={18} />
            <Plus size={20} />
          </GlassCapsule>
        </>
      }>
      <GlassCapsule className={cn('mt-3 justify-start gap-2', tone.muted)}>
        <Search size={19} />
        {copy.find}
      </GlassCapsule>
      <p className={cn('mt-6 mb-3 text-sm', tone.muted)}>
        {copy.mine} · {groups.reduce((n, g) => n + g.models.length, 0)}
      </p>
      <SegmentedControl items={copy.filters} active={filter} />
      {groups
        .filter((g) => filter === 'all' || g.id === filter)
        .map((g) => (
          <div key={g.id} className="mt-6 motion-safe:animate-in motion-safe:fade-in">
            <p className={cn('mb-2 flex justify-between text-sm', tone.muted)}>
              {g.title}
              <span>{g.models.length}</span>
            </p>
            {g.models.map((model) => (
              <ModelRow key={model.name} {...model} />
            ))}
          </div>
        ))}
    </MobileScreenShell>
  )
}
