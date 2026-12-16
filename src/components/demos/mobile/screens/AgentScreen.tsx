import { Bell, Calendar, ChevronDown, Globe, HeartPulse, Image, MapPin } from 'lucide-react'

import { cn } from '@/lib/utils'
import { MobileScreenShell } from '../MobileScreenShell'
import { TopNavBar } from '../primitives/Chrome'
import { GroupedCard, SettingSwitchRow } from '../primitives/Rows'
import { tone } from '../tokens'

const icons = { search: Globe, image: Image, calendar: Calendar, reminders: Bell, health: HeartPulse, location: MapPin }
export function AgentScreen({
  copy,
  capabilities,
  enabled
}: {
  copy: {
    agent: string
    approval: string
    auto: string
    autoDesc: string
    system: string
    detail: string
    manage: string
  }
  capabilities: { id: keyof typeof icons; label: string; permission: boolean }[]
  enabled: number
}) {
  return (
    <MobileScreenShell sheet header={<TopNavBar title={copy.agent} />}>
      <GroupedCard className="mt-2 flex items-center justify-between py-2">
        {copy.approval}
        <span className="flex items-center gap-1">
          <span>{copy.auto}</span>
          <ChevronDown size={16} />
        </span>
      </GroupedCard>
      <p className={cn('mt-1 px-2 text-[13px] leading-[18px]', tone.muted)}>{copy.autoDesc}</p>
      <h4 className="mt-4 mb-2 px-2 font-medium">{copy.system}</h4>
      <div className="space-y-2">
        {capabilities.map(({ id, label, permission }, i) => (
          <SettingSwitchRow
            key={id}
            icon={icons[id]}
            label={label}
            enabled={i < enabled}
            detail={permission ? copy.detail : undefined}
            manage={permission ? copy.manage : undefined}
          />
        ))}
      </div>
    </MobileScreenShell>
  )
}
