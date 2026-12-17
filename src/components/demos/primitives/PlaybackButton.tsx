import { Pause, Play } from 'lucide-react'

import { cn } from '@/lib/utils'

interface PlaybackButtonProps {
  playing: boolean
  label: string
  onToggle: () => void
}

export function PlaybackButton({ playing, label, onToggle }: PlaybackButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onToggle}
      className="group/video absolute inset-0 grid cursor-pointer place-items-center rounded-[inherit] text-white focus-visible:-outline-offset-4">
      <span
        className={cn(
          'grid place-items-center rounded-full bg-black/65 shadow-lg ring-1 ring-white/40 backdrop-blur-md group-hover/video:bg-black/80 motion-safe:transition-transform motion-safe:group-hover/video:scale-105',
          playing ? 'sticky bottom-5 mr-[2%] mb-5 size-9 place-self-end sm:size-11' : 'size-14 sm:size-20'
        )}>
        {playing ? <Pause size={17} fill="currentColor" /> : <Play className="ml-[6%] size-2/5" fill="currentColor" />}
      </span>
    </button>
  )
}
