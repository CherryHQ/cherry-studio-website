import { ArrowLeft, ArrowUp, Plus, Settings2 } from 'lucide-react'
import type { ReactNode } from 'react'

import { cn } from '@/lib/utils'
import { tone } from '../tokens'
import { NewChatIcon, SidebarIcon } from './Icons'

const glass =
  'flex h-[46px] shrink-0 items-center justify-center rounded-full bg-white/85 shadow-[0_2px_14px_rgb(0_0_0/0.09)] ring-1 ring-black/[0.04] backdrop-blur-xl group-data-[dark=true]/site:bg-[#1a1a1a]/85 group-data-[dark=true]/site:ring-white/10 group-data-[dark=true]/site:shadow-black/40'

export function GlassCapsule({ children, className }: { children: ReactNode; className?: string }) {
  return <span className={cn(glass, 'gap-5 px-4', className)}>{children}</span>
}
export function GlassButton({ children }: { children: ReactNode }) {
  return <span className={cn(glass, 'w-[46px]')}>{children}</span>
}
export function TopNavBar({
  title,
  end,
  root = false,
  add = false
}: {
  title: ReactNode
  end?: ReactNode
  root?: boolean
  add?: boolean
}) {
  return (
    <div
      className={cn('grid w-full items-center gap-3', add ? 'grid-cols-[88px_1fr_88px]' : 'grid-cols-[46px_1fr_46px]')}>
      <GlassButton>{root ? <SidebarIcon className="size-[21px]" /> : <ArrowLeft size={20} />}</GlassButton>
      <div className="min-w-0 truncate text-center font-semibold">{title}</div>
      {add ? (
        <GlassCapsule className="gap-4 px-3">
          <Plus size={20} />
          {end}
        </GlassCapsule>
      ) : (
        end && <GlassButton>{end}</GlassButton>
      )}
    </div>
  )
}
export function ChatHeader({ assistant }: { assistant: string }) {
  return (
    <>
      <GlassButton>
        <SidebarIcon className="size-[21px]" />
      </GlassButton>
      <GlassCapsule className="-ml-1 min-w-0 shrink gap-2 px-3 font-medium">
        <span>🍒</span>
        <span className="truncate">{assistant}</span>
      </GlassCapsule>
      <span className="ml-auto">
        <GlassButton>
          <NewChatIcon className="size-[21px]" />
        </GlassButton>
      </span>
    </>
  )
}
export function FloatingComposer({
  placeholder,
  disclaimer,
  painting
}: {
  placeholder: string
  disclaimer?: string
  painting?: boolean
}) {
  return (
    <>
      <GlassCapsule className="h-14 gap-2 px-2">
        <span className={cn('grid size-8 place-items-center rounded-full', tone.secondary)}>
          <Plus size={21} />
        </span>
        <span className={cn('min-w-0 flex-1 truncate', painting && 'text-sm', tone.placeholder)}>{placeholder}</span>
        {painting && <Settings2 size={19} className={tone.muted} />}
        <span className="grid size-8 place-items-center rounded-full bg-neutral-500 text-white">
          <ArrowUp size={19} />
        </span>
      </GlassCapsule>
      {disclaimer && <p className={cn('mt-1 text-center text-xs', tone.muted)}>{disclaimer}</p>}
    </>
  )
}
