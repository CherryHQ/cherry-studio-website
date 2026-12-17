import type { SVGProps } from 'react'

type IconProps = SVGProps<SVGSVGElement>

/** appShell/icons/SidebarExpandIcon: desktop's expand-sidebar glyph. */
export function SidebarIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" {...props}>
      <rect x="3.5" y="4" width="17" height="16" rx="4" />
      <path d="M9.5 5v14" />
    </svg>
  )
}

/** appShell/icons/NewConversationIcon: desktop's branded new-conversation glyph. */
export function NewChatIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}>
      <g transform="translate(12 12) scale(1.1) translate(-12 -12)">
        <path d="M13 4H6a2 2 0 0 0-2 2v13l4-3h10a2 2 0 0 0 2-2v-3" />
        <path d="M18 3.5v5" />
        <path d="M15.5 6h5" />
      </g>
    </svg>
  )
}
