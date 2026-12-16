import { Share } from 'lucide-react'

import { cn } from '@/lib/utils'
import { MobileScreenShell } from '../MobileScreenShell'
import { Picker, TopNavBar } from '../primitives/Chrome'
import { tone } from '../tokens'

type ShareCopy = {
  title: string
  query: string
  heading: string
  before: string
  checklist: string[]
  pack: string
  rows: { category: string; items: string }[]
  picture: string
  paginated: string
  action: string
}
function ShareMenu({ copy }: { copy: ShareCopy }) {
  return (
    <div className={cn('border-t px-2 pt-4 text-sm', tone.border)}>
      <div className="mb-5 flex justify-between px-2">
        <Picker>{copy.picture}</Picker>
        <Picker>{copy.paginated}</Picker>
      </div>
      <div
        className={cn(
          'flex h-[52px] items-center justify-center gap-3 rounded-xl text-base font-medium',
          tone.primary
        )}>
        <Share size={20} />
        {copy.action}
      </div>
    </div>
  )
}
export function ShareScreen({ copy, assistant }: { copy: ShareCopy; assistant: string }) {
  return (
    <MobileScreenShell header={<TopNavBar title={copy.title} close />} bottom={<ShareMenu copy={copy} />}>
      <div className="my-auto px-6 text-sm">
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
