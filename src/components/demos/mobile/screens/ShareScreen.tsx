import { CodeXml, Download, Hash, Image } from 'lucide-react'

import { cn } from '@/lib/utils'
import { MobileScreenShell } from '../MobileScreenShell'
import { tone } from '../tokens'

type ShareCopy = {
  query: string
  heading: string
  before: string
  checklist: string[]
  pack: string
  rows: { category: string; items: string }[]
  picture: string
  save: string
  action: string
}
function ShareMenu({ copy }: { copy: ShareCopy }) {
  return (
    <>
      <div className={cn('mx-auto mt-3 mb-3.5 flex w-fit rounded-full p-1 text-sm font-medium', tone.secondary)}>
        {[
          { label: copy.picture, icon: Image, selected: true },
          { label: 'HTML', icon: CodeXml, selected: false },
          { label: 'Markdown', icon: Hash, selected: false }
        ].map(({ label, icon: Icon, selected }) => (
          <span
            key={label}
            className={cn(
              'flex min-h-8 items-center gap-1.5 rounded-full px-4 py-1.5',
              selected ? cn(tone.card, 'shadow-sm') : tone.muted
            )}>
            <Icon size={16} />
            {label}
          </span>
        ))}
      </div>
      <div
        className={cn(
          '-mx-4 flex gap-3 border-t px-4 pt-3 font-medium',
          tone.background,
          tone.border,
          'group-data-[dark=true]/site:bg-[#1a1a1a]'
        )}>
        <span className={cn('flex min-h-12 shrink-0 items-center gap-2.5 rounded-full px-5', tone.secondary)}>
          <Download size={20} />
          {copy.save}
        </span>
        <span className={cn('flex min-h-12 flex-1 items-center justify-center rounded-full', tone.primary)}>
          {copy.action}
        </span>
      </div>
    </>
  )
}
export function ShareScreen({ copy, assistant }: { copy: ShareCopy; assistant: string }) {
  return (
    <MobileScreenShell sheetHeight={748} bottom={<ShareMenu copy={copy} />}>
      <div className={cn('my-auto rounded-3xl p-5 text-sm shadow-sm', tone.card)}>
        <p className={cn('ml-auto max-w-[90%] rounded-2xl p-3', tone.secondary)}>{copy.query}</p>
        <p className="mt-6 font-medium">{assistant}</p>
        <h4 className="my-3 text-lg font-semibold">{copy.heading}</h4>
        <strong>{copy.before}</strong>
        <ul className="my-3 list-inside list-disc space-y-2">
          {copy.checklist.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <strong>{copy.pack}</strong>
        <table className="mt-3 w-full table-auto text-[13px]">
          <tbody>
            {copy.rows.map(({ category, items }) => (
              <tr
                key={category}
                className="first:bg-black/5 first:font-medium group-data-[dark=true]/site:first:bg-white/10">
                <td className={cn('whitespace-nowrap border p-2', tone.border)}>{category}</td>
                <td className={cn('border p-2', tone.border)}>{items}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </MobileScreenShell>
  )
}
