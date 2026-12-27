import type { TFunction } from 'i18next'
import { Play } from 'lucide-react'

import style from '@/content/compare/article-style.json'
import { cn } from '@/lib/utils'

function timestamp(seconds: number) {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`
}

export function videoTitle(t: TFunction, { title, bvid }: { title: string; bvid: string }) {
  const name = title.replace(/^第[0-9一二三四五六七八九十百]+集[-\s]*/, '')
  return t(`videos.titles.${bvid}`, { defaultValue: name })
}

export function VideoCover({
  bvid,
  duration,
  eager,
  compact = false
}: {
  bvid: string
  duration: number
  eager: boolean
  compact?: boolean
}) {
  return (
    <div className={cn(style.indexCover, 'relative border border-[var(--edge)]')}>
      <img
        className={style.indexImage}
        width="800"
        height="450"
        loading={eager ? 'eager' : 'lazy'}
        src={`/images/videos/${bvid}.webp`}
        alt=""
      />
      <span
        className={cn(
          'absolute right-2 bottom-2 flex items-center gap-1 rounded-md bg-black/75 px-2 py-1 text-xs text-white tabular-nums transition-colors group-hover:bg-[#c83040] group-focus-visible:bg-[#c83040]',
          compact && 'right-1 bottom-1 rounded px-1.5 py-0.5 text-[11px]'
        )}>
        {!compact && <Play size={12} fill="currentColor" aria-hidden="true" />}
        {timestamp(duration)}
      </span>
    </div>
  )
}
