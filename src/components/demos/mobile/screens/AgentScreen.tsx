import { Camera, ChevronsUpDown, Trash2 } from 'lucide-react'
import type { ReactNode } from 'react'

import { cn } from '@/lib/utils'
import { providerIcon } from '../../primitives/brand'
import { MobileScreenShell } from '../MobileScreenShell'
import { TopNavBar } from '../primitives/Chrome'
import { GroupedCard } from '../primitives/Rows'
import { tone } from '../tokens'

type AgentEditorCopy = {
  title: string
  instructions: string
  edit: string
  prompt: string
  mode: string
  standard: string
  model: string
  approval: string
  ask: string
  description: string
  ssh: string
  none: string
  workspace: string
  noFolder: string
  mcp: string
  addMcp: string
  addSkill: string
}

function Selection({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex min-h-11 items-center justify-between gap-2 text-[15px] leading-5">
      {label}
      <span className={cn('flex shrink-0 items-center gap-1.5 text-sm', tone.muted)}>
        {children}
        <ChevronsUpDown size={15} />
      </span>
    </div>
  )
}

/** Standard personal agent, opened from the agents list (page presentation). */
export function AgentScreen({
  assistant,
  copy,
  model,
  bound
}: {
  assistant: string
  copy: AgentEditorCopy
  model: { id: string; name: string }
  bound: boolean
}) {
  const icon = providerIcon(model.id)
  return (
    <MobileScreenShell header={<TopNavBar title={copy.title} />}>
      <div className="flex flex-col gap-2.5 pt-3">
        <div className="flex flex-col items-center gap-4">
          <span className={cn('relative grid size-24 place-items-center rounded-full text-5xl', tone.secondary)}>
            🍒
            <span
              className={cn(
                'absolute right-0 bottom-0 grid size-7 place-items-center rounded-full border',
                tone.card,
                tone.border,
                tone.muted
              )}>
              <Camera size={16} />
            </span>
          </span>
          <span className={cn('border-b px-3 pb-1.5 text-2xl font-semibold', tone.border)}>{assistant}</span>
        </div>
        <div>
          <div className="mb-2 flex items-center justify-between px-3 text-sm font-medium">
            {copy.instructions}
            <span>{copy.edit}</span>
          </div>
          <GroupedCard className="py-3 text-[15px] leading-5">{copy.prompt}</GroupedCard>
        </div>
        <div>
          <GroupedCard>
            <Selection label={copy.mode}>{copy.standard}</Selection>
            <Selection label={copy.model}>
              <img alt="" className="size-5 rounded-md group-data-[dark=true]/site:hidden" src={icon.light} />
              <img alt="" className="hidden size-5 rounded-md group-data-[dark=true]/site:block" src={icon.dark} />
              {model.name}
            </Selection>
            <Selection label={copy.approval}>{copy.ask}</Selection>
            <Selection label={copy.ssh}>{copy.none}</Selection>
            <Selection label={copy.workspace}>{copy.noFolder}</Selection>
          </GroupedCard>
          <p className={cn('mt-2 px-3 text-[13px] leading-[17px]', tone.muted)}>{copy.description}</p>
        </div>
        <div>
          {bound && <h4 className="mb-2 px-3 text-sm font-medium">{copy.mcp}</h4>}
          <GroupedCard>
            {bound && (
              <div className="flex min-h-11 items-center justify-between motion-safe:animate-in motion-safe:fade-in">
                Fetch
                <Trash2 size={16} className={tone.muted} />
              </div>
            )}
            <div className="flex min-h-11 items-center">{copy.addMcp}</div>
          </GroupedCard>
        </div>
        <GroupedCard className="flex min-h-11 items-center">{copy.addSkill}</GroupedCard>
      </div>
    </MobileScreenShell>
  )
}
