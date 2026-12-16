import { BookOpen, Box, FileText, Image, Palette, Pencil, Sparkles } from 'lucide-react'

import book from '@/assets/images/icons/tools/book.svg'
import brief from '@/assets/images/icons/tools/brief.svg'
import edit from '@/assets/images/icons/tools/edit.svg'
import explore from '@/assets/images/icons/tools/explore.svg'
import folder from '@/assets/images/icons/tools/folder.svg'
import github from '@/assets/images/icons/tools/github.svg'
import githubMask from '@/assets/images/icons/tools/github-mask.svg'
import globe from '@/assets/images/icons/tools/globe.svg'
import moodboard from '@/assets/images/icons/tools/moodboard.svg'
import palette from '@/assets/images/icons/tools/palette.svg'
import reference from '@/assets/images/icons/tools/reference.svg'
import sun from '@/assets/images/icons/tools/sun.svg'
import { cn } from '@/lib/utils'

const icons = { sun, folder, globe, github }
const nodes = {
  book: { src: book, line: BookOpen, tint: 'text-[#8cb4ff]' },
  document: { src: brief, line: FileText, tint: 'text-[#8cb4ff]' },
  reference: { src: reference, line: Image, tint: 'bg-[#1c312d] text-[#00c4ac]' },
  brief: { src: brief, line: FileText, tint: 'bg-[#202b3b] text-[#438aff]' },
  moodboard: { src: moodboard, line: Box, tint: 'bg-[#1e3437] text-[#11d6f4]' },
  explore: { src: explore, line: Sparkles, tint: 'bg-[#2b2639] text-[#896aff]' },
  palette: { src: palette, line: Palette, tint: 'bg-[#3a2630] text-[#ff68ab]' },
  edit: { src: edit, line: Pencil, tint: 'bg-[#32293a] text-[#c084fc]' }
}
type NodeName = keyof typeof nodes
export type ToolIconName = keyof typeof icons | NodeName

function isNode(name: ToolIconName): name is NodeName {
  return name in nodes
}

interface ToolIconProps {
  name: ToolIconName
  size?: number
  variant?: 'app' | 'flat'
  label?: string
  className?: string
}

const finishes = {
  sun: 'size-[76%] bg-linear-to-b from-[#fff6aa] via-[#ffbf27] to-[#ff7809]',
  folder: 'size-[80%] bg-linear-to-b from-[#ffce60] via-[#e68510] to-[#c96506]',
  globe: 'size-[82%] bg-linear-to-b from-white via-[#bfe9ff] to-[#5caeff]',
  github: 'size-[76%] bg-linear-to-b from-white via-[#f3eaff] to-[#cbaaff]'
}

function AppGlyph({ name }: { name: keyof typeof icons }) {
  return (
    <span className="relative grid size-full place-items-center drop-shadow-[0_0.028em_0.025em_#0009]">
      {name === 'sun' && (
        <span className="absolute z-10 size-[35%] rounded-full bg-[radial-gradient(circle_at_36%_18%,#fff799,#ffbc19_52%,#f77200_94%)] shadow-[inset_0_0.01em_0.012em_#fff7,0_0_0.16em_#ff990065]" />
      )}
      {name === 'globe' && (
        <span className="absolute size-[73%] rounded-full bg-[radial-gradient(circle_at_36%_18%,#63d9ff,#147be6_46%,#123eab_75%,#072664)] shadow-[inset_0_-0.02em_0.05em_#041866]" />
      )}
      {name === 'folder' && (
        <span className="absolute top-[20%] h-[54%] w-[66%] bg-linear-to-b from-[#ffc04b] to-[#c45704] [clip-path:polygon(0_0,33%_0,45%_17%,100%_17%,100%_100%,0_100%)]" />
      )}
      <span className="relative grid size-full place-items-center drop-shadow-[0_0.009em_0.004em_#0004]">
        <span
          className={cn('mask-contain mask-center mask-no-repeat', finishes[name])}
          style={{ maskImage: `url("${icons[name]}")` }}
        />
      </span>
      {name === 'folder' && (
        <>
          <span className="absolute top-[34%] h-[30%] w-[62%] -rotate-6 rounded-[0.035em] bg-linear-to-b from-white to-[#c4cddc] shadow-[0_-0.01em_0.025em_#763b0a66]" />
          <span className="absolute top-[41%] h-[39%] w-[73%] rounded-t-[0.055em] rounded-b-[0.1em] bg-linear-to-b from-[#ffe08a] to-[#ff9211] shadow-[inset_0_0.009em_0.006em_#fffc,inset_0_-0.01em_0.02em_#d96300aa,0_-0.012em_0.03em_#75330066]" />
        </>
      )}
    </span>
  )
}

function Glyph({ name, app }: { name: ToolIconName; app: boolean }) {
  if (isNode(name)) {
    const { src, line: Line } = nodes[name]
    return app ? (
      <img src={src} alt="" draggable={false} className="size-full drop-shadow-[0_0.028em_0.025em_#0009]" />
    ) : (
      <Line className={name === 'book' || name === 'document' ? 'size-full' : 'size-1/2'} />
    )
  }
  if (app) return <AppGlyph name={name} />
  return (
    <span
      className={cn('grid place-items-center', name === 'sun' ? 'size-[52.083%]' : 'size-[52.381%]')}
      style={name === 'github' ? { maskImage: `url("${githubMask}")`, maskSize: 'contain' } : undefined}>
      <img src={icons[name]} alt="" draggable={false} className="w-full" />
    </span>
  )
}

function flatTile(name: ToolIconName) {
  if (isNode(name)) return cn('rounded-[28.57%]', nodes[name].tint)
  return cn(
    'ring-1 ring-white/[0.07] ring-inset',
    name === 'sun' ? 'rounded-[27.083%] bg-[#392a22]' : 'rounded-[26.19%] bg-[#292931]'
  )
}

/** Omit label when the adjacent text already names the tool. */
export default function ToolIcon({
  name,
  size = isNode(name) ? 28 : name === 'sun' ? 48 : 42,
  variant = 'app',
  label,
  className
}: ToolIconProps) {
  const app = variant === 'app'
  return (
    <span
      role="img"
      aria-label={label}
      aria-hidden={!label}
      style={{ fontSize: size }}
      className={cn(
        'relative inline-grid size-[1em] shrink-0 place-items-center overflow-hidden align-middle',
        app
          ? 'rounded-[26%] bg-linear-to-br from-[#363639] via-[#1d1d20] to-[#0b0b0d] shadow-[inset_0.009em_0.012em_0.012em_#ffffff50,inset_-0.006em_-0.01em_0.012em_#ffffff18,inset_0_0_0_0.009em_#ffffff12]'
          : flatTile(name),
        app && name === 'github' && 'from-[#8351bd] via-[#552697] to-[#2d0869]',
        className
      )}>
      <Glyph name={name} app={app} />
    </span>
  )
}
