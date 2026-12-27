/**
 * Light/dark values of the mobile design tokens (packages/design-tokens/src/styles/native.css), so the phone
 * keeps the app's own neutral palette whatever the site theme accent is.
 */
export const tone = {
  background: 'bg-[#f5f5f5] group-data-[dark=true]/site:bg-black',
  chat: 'bg-[#f9f9f9] group-data-[dark=true]/site:bg-black',
  card: 'bg-white group-data-[dark=true]/site:bg-[#1a1a1a]',
  primary:
    'bg-neutral-900 text-white group-data-[dark=true]/site:bg-neutral-100 group-data-[dark=true]/site:text-black',
  sheet: 'bg-[#f5f5f5] group-data-[dark=true]/site:bg-[#2a2a2a]',
  secondary: 'bg-black/5 group-data-[dark=true]/site:bg-white/[0.07]',
  secondaryActive: 'bg-black/10 group-data-[dark=true]/site:bg-white/[0.13]',
  foreground: 'text-[#171717] group-data-[dark=true]/site:text-[#ededed]',
  muted: 'text-[#4d4d4d] group-data-[dark=true]/site:text-[#a0a0a0]',
  tertiary: 'text-[#7d7d7d]',
  placeholder: 'text-[#8e8e93] group-data-[dark=true]/site:text-[#8e8e93]',
  border: 'border-black/[0.08] group-data-[dark=true]/site:border-white/[0.09]',
  tagBlueText: 'text-[oklch(0.532_0.24_257)] group-data-[dark=true]/site:text-[oklch(0.717_0.165_250.8)]'
} as const
