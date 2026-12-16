// Also used by the static article index, which runs directly in Node.
import { cn } from '../../lib/utils.ts'

export const productContent =
  'mx-auto w-[90%] max-w-[1280px] text-[#211f1d] md:w-[85%] group-data-[dark=true]/site:text-[var(--ink)] group-data-[dark=false]/site:[--sub:#625f5a]'
export const cardTitle =
  'mt-[clamp(18px,1.31vw,25px)] mb-[7px] font-semibold text-[clamp(20px,1.31vw,25px)] leading-[1.48]'
export const body = 'text-[clamp(15px,1vw,19px)] leading-[1.74] text-[var(--sub)]'
export const small = 'text-[clamp(14px,.89vw,17px)] leading-[1.65] text-[var(--sub)]'

export function productTheme(dark: boolean) {
  return cn(
    'group/site bg-[var(--paper)] text-[var(--ink)] [font-family:Poppins,var(--site-font-zh),system-ui,sans-serif] motion-safe:transition-colors',
    dark
      ? '[color-scheme:dark] [--accent-ink:#ff7880] [--paper:#0b0c0e] [--ink:#f6f7f8] [--sub:#b4b7c0] [--tint:#1c1e23] [--edge:#303239] [--panel:#16181c] [--surface:#1c1e23] [--blue:#acc6ff] [--blue-tint:#202e4b]'
      : '[color-scheme:light] [--accent-ink:#c83040] [--paper:#fff] [--ink:#15161a] [--sub:#51545b] [--tint:#f5f6f8] [--edge:#e8e9ec] [--panel:#f8f9fb] [--surface:#fff] [--blue:#2d57b3] [--blue-tint:#ebf2ff]'
  )
}

export function productHeadline(zh: boolean) {
  return cn(
    'whitespace-pre-line font-medium',
    zh
      ? 'text-[clamp(24px,7.6vw,82px)] leading-[1.2] md:text-[min(5.1vw,82px)]'
      : 'text-[clamp(28px,8.5vw,92px)] leading-[1.065] tracking-[-.063em] md:text-[min(5.5vw,92px)] xl:text-[min(4.8vw,92px)]'
  )
}
