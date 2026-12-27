import { Pause, Play, StepForward } from 'lucide-react'

type Playback = { playing: boolean; reduced: boolean; toggle: () => void }
type Labels = { play: string; pause: string; step: string }
export function PlaybackControl({ timeline, labels }: { timeline: Playback; labels: Labels }) {
  const { playing, reduced, toggle } = timeline
  const Icon = reduced ? StepForward : playing ? Pause : Play
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={reduced ? labels.step : playing ? labels.pause : labels.play}
      className="absolute right-2 bottom-2 z-10 grid size-10 place-items-center rounded-full bg-black/60 text-white shadow-sm ring-1 ring-white/30 backdrop-blur-sm hover:bg-black/80 sm:right-4 sm:bottom-4 sm:size-11">
      <Icon size={16} fill="currentColor" />
    </button>
  )
}
