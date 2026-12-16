import { ArrowLeft, ArrowUp, ChevronDown, Folder, Plus, X } from 'lucide-react'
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
export function TopNavBar({ title, end, close = false }: { title: ReactNode; end?: ReactNode; close?: boolean }) {
  return (
    <div className="grid w-full grid-cols-[46px_1fr_46px] items-center gap-3">
      <GlassButton>{close ? <X size={20} /> : <ArrowLeft size={20} />}</GlassButton>
      <div className="min-w-0 truncate text-center font-semibold">{title}</div>
      {end && <GlassButton>{end}</GlassButton>}
    </div>
  )
}
export function ChatHeader({ assistant }: { assistant: string }) {
  return (
    <>
      <GlassButton>
        <SidebarIcon className="size-[21px]" />
      </GlassButton>
      <GlassCapsule className="min-w-0 shrink gap-2 px-3 font-medium">
        <span>🍒</span>
        <span className="truncate">{assistant}</span>
      </GlassCapsule>
      <GlassCapsule className="ml-auto">
        <Folder size={20} />
        <NewChatIcon className="size-[21px]" />
      </GlassCapsule>
    </>
  )
}
export function FloatingComposer({ placeholder, disclaimer }: { placeholder: string; disclaimer?: string }) {
  return (
    <>
      <GlassCapsule className="h-14 gap-2 px-2">
        <span className={cn('grid size-8 place-items-center rounded-full', tone.secondary)}>
          <Plus size={21} />
        </span>
        <span className={cn('flex-1', tone.placeholder)}>{placeholder}</span>
        <span className="grid size-8 place-items-center rounded-full bg-neutral-500 text-white">
          <ArrowUp size={19} />
        </span>
      </GlassCapsule>
      {disclaimer && <p className={cn('mt-1 text-center text-xs', tone.muted)}>{disclaimer}</p>}
    </>
  )
}
export function Picker({ children }: { children: ReactNode }) {
  return (
    <span className="flex items-center gap-1">
      <ChevronDown size={16} />
      {children}
    </span>
  )
}
