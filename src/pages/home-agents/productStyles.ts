// Also used by the static article index, which runs directly in Node.
import { cn } from '../../lib/utils.ts'

export const productWidth = 'mx-auto w-[90%] max-w-[1280px] md:w-[85%]'
export const productContent = cn(
  productWidth,
  'text-[#211f1d] group-data-[dark=true]/site:text-[var(--ink)] group-data-[dark=false]/site:[--sub:#625f5a]'
)
export const cardTitle =
  'mt-[clamp(18px,1.31vw,25px)] mb-[7px] font-semibold text-[clamp(20px,1.31vw,25px)] leading-[1.48]'
export const body = 'text-[clamp(15px,1vw,19px)] leading-[1.74] text-[var(--sub)]'
export const small = 'text-[clamp(14px,.89vw,17px)] leading-[1.65] text-[var(--sub)]'

export { productTheme } from '../../../shared/site-theme.ts'

export function productHeadline(zh: boolean) {
  return cn(
    'whitespace-pre-line font-medium',
    zh
      ? 'text-[clamp(24px,7.6vw,82px)] leading-[1.2] md:text-[min(5.1vw,82px)]'
      : 'text-[clamp(28px,8.5vw,92px)] leading-[1.065] tracking-[-.063em] md:text-[min(5.5vw,92px)] xl:text-[min(4.8vw,92px)]'
  )
}
