import { cn } from '@/lib/utils'
import { HOME_INSET } from '../PhoneFrame'
import { tone } from '../tokens'

// Static paths from packages/app-icons/src/icons/nav-*. The filled chat artwork pads the viewBox by 1.
const chatBubble = 'M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z'
const icons = {
  chat: <path d={chatBubble} fill="currentColor" stroke="currentColor" />,
  agents: (
    <g stroke="currentColor">
      <path d="M14 4.1 12 6" />
      <path d="m5.1 8-2.9-.8" />
      <path d="m6 12-1.9 2" />
      <path d="M7.2 2.2 8 5.1" />
      <path d="M9.037 9.69a.498.498 0 0 1 .653-.653l11 4.5a.5.5 0 0 1-.074.949l-4.349 1.041a1 1 0 0 0-.74.739l-1.04 4.35a.5.5 0 0 1-.95.074z" />
    </g>
  ),
  drawings: (
    <path
      fill="currentColor"
      fillRule="evenodd"
      d="M 12 2.7 C 17.5 2.7 21.4 6.5 21.4 11.4 C 21.4 14.7 19.0 16.4 16.1 16.4 H 14.8 C 13.7 16.4 13.1 17.1 13.45 18.1 C 13.95 19.7 12.95 21.3 10.9 21.3 C 5.8 21.3 2.6 17.2 2.6 12.0 C 2.6 6.8 6.5 2.7 12 2.7 Z M 8.5 7.0 A 1.35 1.35 0 1 0 8.5 9.7 A 1.35 1.35 0 1 0 8.5 7.0 Z M 13.2 5.9 A 1.35 1.35 0 1 0 13.2 8.6 A 1.35 1.35 0 1 0 13.2 5.9 Z M 16.8 9.2 A 1.35 1.35 0 1 0 16.8 11.9 A 1.35 1.35 0 1 0 16.8 9.2 Z M 7.5 11.8 A 1.35 1.35 0 1 0 7.5 14.5 A 1.35 1.35 0 1 0 7.5 11.8 Z"
    />
  ),
  plugins: (
    <path
      fill="currentColor"
      d="M 3.2 10.7 C 3.2 8.6 4.5 7.3 6.6 7.3 H 7.3 C 8.0 7.3 8.05 6.8 7.65 6.05 C 6.95 4.8 7.8 2.7 9.9 2.7 C 12.0 2.7 12.85 4.8 12.15 6.05 C 11.75 6.8 11.8 7.3 12.5 7.3 H 13.2 C 15.3 7.3 16.6 8.6 16.6 10.7 V 11.3 C 16.6 12.0 17.1 12.05 17.85 11.65 C 19.1 10.95 21.2 11.8 21.2 13.9 C 21.2 16.0 19.1 16.85 17.85 16.15 C 17.1 15.75 16.6 15.8 16.6 16.5 V 17.1 C 16.6 19.2 15.3 20.5 13.2 20.5 H 6.6 C 4.5 20.5 3.2 19.2 3.2 17.1 V 16.3 C 3.2 15.65 3.8 15.55 4.45 15.9 C 5.55 16.5 6.85 15.6 6.85 13.9 C 6.85 12.2 5.55 11.3 4.45 11.9 C 3.8 12.25 3.2 12.15 3.2 11.5 Z"
    />
  ),
  more: (
    <g stroke="currentColor">
      <rect x="3.5" y="3.5" width="7" height="7" rx="2.4" />
      <rect x="13.5" y="3.5" width="7" height="7" rx="2.4" />
      <rect x="3.5" y="13.5" width="7" height="7" rx="2.4" />
      <rect x="13.5" y="13.5" width="7" height="7" rx="2.4" />
    </g>
  )
}

type Tab = keyof typeof icons
export type DockLabels = Record<Tab, string>
type Root = 'chat' | 'drawings' | 'plugins'

// Each example shows its own compact configuration. Chat uses the default pins.
const layouts: Record<Root, Tab[]> = {
  chat: ['chat', 'agents', 'more'],
  drawings: ['chat', 'agents', 'drawings', 'more'],
  plugins: ['chat', 'agents', 'plugins', 'more']
}
export function BottomTabBar({ active, labels }: { active: Root; labels: DockLabels }) {
  return (
    <div className="relative -mx-4 mt-[10px] shrink-0 px-6" style={{ paddingBottom: Math.max(10, HOME_INSET - 16) }}>
      <div
        className={cn(
          'absolute inset-x-0 -top-[18px] bottom-0 bg-linear-to-b from-transparent via-38% group-data-[dark=true]/site:to-black',
          active === 'chat'
            ? 'via-[#f9f9f9]/70 to-[#f9f9f9] group-data-[dark=true]/site:via-black/70'
            : 'via-[#f5f5f5] to-[#f5f5f5] group-data-[dark=true]/site:via-black'
        )}
      />
      <div className="relative flex h-12 items-center" data-dock={active}>
        {layouts[active].map((id) => (
          <span key={id} className="grid flex-1 place-items-center">
            <span
              className={cn(
                'grid h-11 w-[76px] place-items-center rounded-full',
                id === active ? 'bg-black/[0.075] group-data-[dark=true]/site:bg-white/[0.13]' : tone.muted
              )}>
              <svg
                role="img"
                aria-label={labels[id]}
                viewBox={id === 'chat' && active === 'chat' ? '-1 -1 26 26' : '0 0 24 24'}
                width="24"
                height="24"
                fill="none"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round">
                {id === 'chat' && active !== 'chat' ? <path d={chatBubble} stroke="currentColor" /> : icons[id]}
              </svg>
            </span>
          </span>
        ))}
      </div>
    </div>
  )
}
