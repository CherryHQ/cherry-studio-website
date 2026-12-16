import { Image, Plus } from 'lucide-react'

import { cn } from '@/lib/utils'
import { MobileScreenShell } from '../MobileScreenShell'
import { TopNavBar } from '../primitives/Chrome'
import { tone } from '../tokens'
export function DrawingScreen({
  copy,
  templates
}: {
  copy: { title: string; photos: string; all: string; templates: string; empty: string; hint: string; create: string }
  templates: { src: string }[]
}) {
  return (
    <MobileScreenShell header={<TopNavBar title={copy.title} end={<Plus size={21} />} />}>
      <div className="mt-6 mb-3 flex items-center justify-between font-semibold">
        {copy.photos}
        <span className="text-sm font-normal">{copy.all}</span>
      </div>
      <div className={cn('grid size-20 place-items-center rounded-xl', tone.secondary, tone.muted)}>
        <Image size={24} />
      </div>
      <h4 className="mt-7 mb-3 font-semibold">{copy.templates}</h4>
      <div className="flex shrink-0 gap-2 overflow-hidden">
        {templates.map((item) => (
          <img key={item.src} src={item.src} className="h-36 w-[106px] shrink-0 rounded-xl object-cover" alt="" />
        ))}
      </div>
      <div className="flex flex-1 flex-col items-center justify-center gap-2 text-center">
        <span className={cn('mb-2 grid size-14 place-items-center rounded-full', tone.secondary)}>
          <Image size={25} />
        </span>
        <strong className="text-lg">{copy.empty}</strong>
        <p className={cn('text-sm', tone.muted)}>{copy.hint}</p>
        <span className={cn('mt-3 rounded-full px-5 py-2', tone.primary)}>{copy.create}</span>
      </div>
    </MobileScreenShell>
  )
}
