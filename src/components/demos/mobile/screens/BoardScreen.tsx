import { Ellipsis, Info } from 'lucide-react'

import { responsiveImage } from '@/lib/images'
import { cn } from '@/lib/utils'
import { MobileScreenShell } from '../MobileScreenShell'
import { FloatingComposer, TopNavBar } from '../primitives/Chrome'
import { tone } from '../tokens'

type Scene = { src: string; title: string }
function SceneNode({ scene, active }: { scene: Scene; active?: boolean }) {
  return (
    <div className="flex min-w-0 flex-col items-center gap-3">
      <img
        loading="lazy"
        {...responsiveImage(scene.src)}
        alt=""
        className={cn(
          'h-[134px] w-[106px] rounded-[10px] object-cover motion-safe:transition-shadow motion-safe:duration-300',
          active && 'ring-[3px] ring-blue-500/80 ring-offset-2 group-data-[dark=true]/site:ring-offset-black'
        )}
      />
      <div className={cn('flex max-w-full items-center gap-1 text-xs', tone.muted)}>
        <span className="truncate">{scene.title}</span>
        <Info className="size-3 shrink-0" />
      </div>
    </div>
  )
}
function BranchConnector() {
  return (
    <svg
      viewBox="0 0 296 55"
      className="my-2 w-full text-neutral-400"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.3}>
      <path d="M148 0C148 28 74 22 74 55M148 0C148 28 222 22 222 55" />
    </svg>
  )
}
export function BoardScreen({
  copy,
  original,
  branches,
  active
}: {
  copy: { title: string; nodes: string; placeholder: string }
  original: Scene
  branches: Scene[]
  active: string
}) {
  return (
    <MobileScreenShell
      header={
        <TopNavBar
          add
          title={
            <>
              <div className="truncate">{copy.title}</div>
              <p className={cn('text-xs font-normal', tone.muted)}>{copy.nodes}</p>
            </>
          }
          end={<Ellipsis />}
        />
      }
      bottom={<FloatingComposer painting placeholder={copy.placeholder} />}>
      <div className="m-auto w-[296px]">
        <SceneNode scene={original} />
        <BranchConnector />
        <div className="grid grid-cols-2">
          {branches.map((scene) => (
            <SceneNode key={scene.src} scene={scene} active={scene.src === active} />
          ))}
        </div>
      </div>
    </MobileScreenShell>
  )
}
