import { Globe, Paperclip, Terminal } from 'lucide-react'

import { MobileScreenShell } from '../MobileScreenShell'
import { BottomTabBar, type DockLabels } from '../primitives/BottomTabBar'
import { TopNavBar } from '../primitives/Chrome'
import { GroupedCard, PluginRow } from '../primitives/Rows'

export function PluginsScreen({
  tabs,
  ssh,
  addSsh,
  title,
  connect,
  services,
  custom,
  add,
  builtIn,
  search
}: {
  tabs: DockLabels
  ssh: string
  addSsh: string
  title: string
  connect: string
  services: { icon: string; name: string; hint: string }[]
  custom: string
  add: string
  builtIn: string
  search: string
}) {
  return (
    <MobileScreenShell header={<TopNavBar title={title} />} tabBar={<BottomTabBar labels={tabs} active="more" />}>
      <h4 className="mt-3 mb-2 pl-3 font-medium">{connect}</h4>
      <GroupedCard>
        {services.map((app) => (
          <PluginRow
            key={app.icon}
            name={app.name}
            hint={app.hint}
            icon={<img src={app.icon} className="size-8 rounded-lg bg-white p-0.5" alt="" />}
          />
        ))}
      </GroupedCard>
      <h4 className="mt-4 mb-2 pl-3 font-medium">MCP</h4>
      <GroupedCard>
        <PluginRow name={custom} hint={add} icon={<Paperclip size={21} />} />
      </GroupedCard>
      <h4 className="mt-4 mb-2 pl-3 font-medium">{ssh}</h4>
      <GroupedCard>
        <PluginRow name={addSsh} icon={<Terminal size={21} />} />
      </GroupedCard>
      <h4 className="mt-4 mb-2 pl-3 font-medium">{builtIn}</h4>
      <GroupedCard>
        <PluginRow name={search} icon={<Globe size={21} />} />
      </GroupedCard>
    </MobileScreenShell>
  )
}
