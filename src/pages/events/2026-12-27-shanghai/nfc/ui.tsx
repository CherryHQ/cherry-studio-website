import type { ReactNode } from 'react'

/** The heavy face of the event key visual, cut down to this page's own copy (see assets/cs01-han.txt). */
export const HEAVY = "font-['CS01_Han','PingFang_SC','Hiragino_Sans_GB','Microsoft_YaHei',sans-serif] font-black"
const MONO = "font-['JetBrains_Mono_Variable',ui-monospace,monospace]"

const BASE =
  'box-border flex cursor-pointer items-center justify-center border-0 no-underline transition-transform duration-100 [-webkit-tap-highlight-color:transparent] active:scale-[0.97] disabled:cursor-default disabled:active:scale-100'
export const PRIMARY = `${BASE} ${HEAVY} min-h-[56px] w-full rounded-[16px] bg-[#ffd400] px-4 text-[18px] text-[#151514] disabled:bg-[#1c1c1b] disabled:text-[#6f6f69]`
export const SECONDARY = `${BASE} min-h-[56px] w-full rounded-[16px] bg-[#1c1c1b] px-4 text-[16px] font-semibold text-white`

/** Mono caption row on top of the glass, as on the event cover. */
export function Head({
  left,
  right,
  onBack,
  lit
}: {
  left: ReactNode
  right?: ReactNode
  onBack?: () => void
  /** On a coloured screen: everything in its text colour. */
  lit?: boolean
}) {
  const row = `flex h-7 items-center justify-between text-[11px] font-medium tracking-[0.12em] whitespace-nowrap ${lit ? '' : 'text-[#b4b4ac]'} ${MONO}`
  return (
    <div className={row}>
      {onBack ? (
        <button
          type="button"
          onClick={onBack}
          className={`-m-2 flex cursor-pointer items-center gap-2 border-0 bg-transparent p-2 text-[15px] font-semibold tracking-normal ${lit ? 'text-inherit' : 'text-[#ffd400]'}`}>
          <svg width="9" height="15" viewBox="0 0 9 15" fill="none" aria-hidden="true">
            <path d="M7.5 1.5 1.5 7.5l6 6" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
          </svg>
          {left}
        </button>
      ) : (
        <span className="flex items-center gap-2.5">
          <span className="block size-[7px] rounded-full bg-[#ffd400]" />
          {left}
        </span>
      )}
      <span>{right}</span>
    </div>
  )
}

/** Headline on the glass. */
export function Title({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <h2 className={`m-0 text-[length:min(33px,8.4vw)] leading-[1.25] [text-wrap:balance] ${HEAVY} ${className ?? ''}`}>
      {children}
    </h2>
  )
}

export function Sub({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={`m-0 text-[15px] leading-[1.6] text-[#b4b4ac] ${className ?? ''}`}>{children}</p>
}

/** Option on the glass: yellow when picked. */
export function Option({
  on,
  onClick,
  children,
  className
}: {
  on: boolean
  onClick: () => void
  children: ReactNode
  className?: string
}) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={`${BASE} rounded-[14px] px-4 ${
        on ? `${HEAVY} bg-[#ffd400] text-[#151514]` : 'bg-[#1c1c1b] font-semibold text-white'
      } ${className ?? 'min-h-[46px] text-[15px]'}`}>
      {children}
    </button>
  )
}

/** Text input on the glass. */
export const FIELD =
  'box-border w-full rounded-[14px] border border-solid border-white/15 bg-transparent px-3.5 py-3 text-[16px] text-white outline-none placeholder:text-[#7c7c76] focus:border-[#ffd400]'
