import { ArrowUp, ChevronRight, Ellipsis, Plus, Settings2 } from 'lucide-react'

import { cn } from '@/lib/utils'
import { MobileScreenShell } from '../MobileScreenShell'
import { BottomTabBar, type DockLabels } from '../primitives/BottomTabBar'
import { GlassButton, TopNavBar } from '../primitives/Chrome'
import { tone } from '../tokens'

type Board = { title: string; meta: string; covers: string[] }

function BoardCard({ board }: { board: Board }) {
  return (
    <div className="min-w-0">
      <div className="grid aspect-square grid-flow-col grid-cols-2 grid-rows-2 gap-0.5 overflow-hidden rounded-2xl">
        {board.covers.map((src) => (
          <img key={src} src={src} className="size-full object-cover first:row-span-2 only:col-span-2" alt="" />
        ))}
      </div>
      <div className="mt-2 flex items-center justify-between gap-1">
        <span className="truncate text-[15px] font-medium">{board.title}</span>
        <Ellipsis className="size-4 shrink-0" />
      </div>
      <div className={cn('text-xs', tone.muted)}>{board.meta}</div>
    </div>
  )
}

function DrawingComposer({ placeholder }: { placeholder: string }) {
  return (
    <div className="flex items-end gap-2">
      <GlassButton>
        <Plus size={22} />
      </GlassButton>
      <div
        className={cn(
          'flex min-h-24 flex-1 flex-col justify-between rounded-3xl border p-2 shadow-sm',
          tone.card,
          tone.border
        )}>
        <span className={cn('px-2 pt-1 text-[15px]', tone.placeholder)}>{placeholder}</span>
        <div className="flex items-center justify-between pl-2">
          <Settings2 size={20} />
          <span className="grid size-8 place-items-center rounded-full bg-neutral-500 text-white">
            <ArrowUp size={19} />
          </span>
        </div>
      </div>
    </div>
  )
}

export function DrawingScreen({
  copy,
  tabs,
  templates,
  boards
}: {
  copy: { title: string; all: string; templates: string; boards: string; placeholder: string }
  tabs: DockLabels
  templates: { src: string }[]
  boards: Board[]
}) {
  return (
    <MobileScreenShell
      header={<TopNavBar title={copy.title} />}
      bottom={<DrawingComposer placeholder={copy.placeholder} />}
      tabBar={<BottomTabBar labels={tabs} active="more" />}>
      <div className="mt-5 mb-3 flex items-center justify-between font-semibold">
        {copy.templates}
        <span className={cn('flex items-center gap-1 text-sm font-normal', tone.muted)}>
          {copy.all}
          <ChevronRight size={15} />
        </span>
      </div>
      <div className="flex shrink-0 gap-2 overflow-hidden">
        {templates.map((item) => (
          <img key={item.src} src={item.src} className="h-36 w-[106px] shrink-0 rounded-xl object-cover" alt="" />
        ))}
      </div>
      <h4 className="mt-7 mb-3 font-semibold">{copy.boards}</h4>
      <div className="grid grid-cols-2 gap-3">
        {boards.map((board) => (
          <BoardCard key={board.title} board={board} />
        ))}
      </div>
    </MobileScreenShell>
  )
}
