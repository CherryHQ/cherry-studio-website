import { type CSSProperties, type ReactNode, useLayoutEffect, useRef, useState } from 'react'

import { FONT_HAN, INK, YELLOW } from '../lib/tokens'

/** Width of an element, tracked. */
export function useWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const [width, setWidth] = useState(0)
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const measure = () => setWidth(el.clientWidth)
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return [ref, width] as const
}

/** Black recessed screen module. */
export function Glass({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  return (
    <section
      className="relative overflow-hidden"
      style={{
        borderRadius: 20,
        padding: '16px 16px',
        color: '#f2f2f0',
        background: 'linear-gradient(180deg, #111 0%, #070707 100%)',
        boxShadow:
          '0 0 0 2px #050505, 0 0 0 5px #c9c9c3, 0 0 0 6px rgb(0 0 0 / 0.16), 0 10px 20px -10px rgb(0 0 0 / 0.45), inset 0 5px 14px rgb(0 0 0 / 0.8)',
        ...style
      }}>
      {children}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(160deg, rgb(255 255 255 / 0.07) 0%, rgb(255 255 255 / 0.02) 28%, transparent 29%)'
        }}
      />
    </section>
  )
}

/** Press-down transition shared by keycap-style buttons. */
export const PRESSABLE =
  'transition-[transform,box-shadow] duration-[90ms] ease-[ease] [-webkit-tap-highlight-color:transparent] enabled:active:translate-y-[3px]'

/** Keycap button: black with a yellow legend (the page's primary action), or aluminium. */
export function KeyButton({
  children,
  onClick,
  disabled,
  tone = 'black',
  style
}: {
  children: ReactNode
  onClick?: () => void
  disabled?: boolean
  tone?: 'black' | 'alu'
  style?: CSSProperties
}) {
  const black = tone === 'black'
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={PRESSABLE}
      style={{
        width: '100%',
        minHeight: 52,
        borderRadius: 12,
        border: 0,
        fontFamily: FONT_HAN,
        fontSize: 17,
        fontWeight: 800,
        letterSpacing: '0.04em',
        color: black ? YELLOW : INK,
        background: black
          ? 'linear-gradient(180deg, #2c2c2a 0%, #141413 100%)'
          : 'linear-gradient(180deg, #fbfbf8 0%, #dcdcd6 100%)',
        boxShadow: black
          ? 'inset 0 1px 0 rgb(255 255 255 / 0.14), 0 0 0 1px #000, 0 4px 0 #000, 0 6px 10px rgb(0 0 0 / 0.25)'
          : 'inset 0 1px 0 #fff, 0 0 0 1px rgb(0 0 0 / 0.25), 0 4px 0 #a9a9a2, 0 6px 10px rgb(0 0 0 / 0.15)',
        opacity: disabled ? 0.45 : 1,
        cursor: disabled ? 'default' : 'pointer',
        ...style
      }}>
      {children}
    </button>
  )
}

/** Keyframes for the event pages' rise-in, blinking LED and error shake. */
export function EventKeyframes() {
  return (
    <style>{`
      @keyframes ev-rise { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; } }
      .ev-rise { animation: ev-rise 600ms cubic-bezier(.2,.8,.2,1) both; }
      @keyframes ev-blink { 0%, 100% { opacity: 1; } 50% { opacity: 0.25; } }
      .ev-blink { animation: ev-blink 1.2s steps(2, jump-none) infinite; }
      @keyframes ev-shake { 0%,100% { transform: none; } 20%,60% { transform: translateX(-9px); } 40%,80% { transform: translateX(9px); } }
      .ev-shake { animation: ev-shake 420ms ease; }
      @media (prefers-reduced-motion: reduce) { .ev-rise, .ev-blink, .ev-shake { animation: none !important; } }
    `}</style>
  )
}
