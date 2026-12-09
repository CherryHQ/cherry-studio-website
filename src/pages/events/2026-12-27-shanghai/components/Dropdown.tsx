import { type CSSProperties, type KeyboardEvent, useEffect, useId, useLayoutEffect, useRef, useState } from 'react'

import { FAINT, FONT_HAN, INK, YELLOW } from '../lib/tokens'
import { Led } from './hardware'

const PANEL_MAX = 360
const ROW = 48

interface Props {
  id: string
  options: string[]
  /** A string for single choice, an array for multi choice. */
  value: string | string[]
  onChange: (next: string | string[]) => void
  placeholder: string
  /** Trigger look (the caller's text-input style, incl. its error state). */
  style: CSSProperties
  invalid?: boolean
  /** Called whenever the panel closes (to mark the field touched). */
  onClose?: () => void
  triggerRef?: (el: HTMLButtonElement | null) => void
}

/** Trigger text for a multi choice: 「A、B」, or 「A、B 等 N 项」 once it gets long. */
function summary(items: string[]) {
  const all = items.join('、')
  if ([...all].length <= 14) return all
  let shown = items[0]
  for (const it of items.slice(1)) {
    if ([...`${shown}、${it}`].length > 10) break
    shown += `、${it}`
  }
  return `${shown} 等 ${items.length} 项`
}

/** CS-01 dropdown: input-like trigger, black screen panel, yellow LED on the chosen rows. Single or multi choice. */
export function Dropdown({ id, options, value, onChange, placeholder, style, invalid, onClose, triggerRef }: Props) {
  const multi = Array.isArray(value)
  const chosen = multi ? value : value ? [value] : []
  const [open, setOpen] = useState(false)
  const [up, setUp] = useState(false)
  const [active, setActive] = useState(0)
  const root = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement | null>(null)
  const list = useRef<HTMLDivElement>(null)
  const uid = useId().replace(/\W/g, '')
  const optId = (i: number) => `${uid}-opt-${i}`

  const show = () => {
    const r = trigger.current?.getBoundingClientRect()
    const need = Math.min(PANEL_MAX, (options.length + (multi ? 1 : 0)) * ROW + 12)
    setUp(Boolean(r && window.innerHeight - r.bottom < need + 12 && r.top > window.innerHeight - r.bottom))
    setActive(Math.max(0, options.indexOf(chosen[0] ?? '')))
    setOpen(true)
  }
  const hide = (refocus: boolean) => {
    setOpen(false)
    onClose?.()
    if (refocus) trigger.current?.focus()
  }
  const pick = (i: number) => {
    const o = options[i]
    if (!multi) {
      onChange(o)
      hide(true)
      return
    }
    onChange(value.includes(o) ? value.filter((x) => x !== o) : options.filter((x) => x === o || value.includes(x)))
  }

  useLayoutEffect(() => {
    if (open) list.current?.focus({ preventScroll: true })
  }, [open])
  useEffect(() => {
    if (open) document.getElementById(optId(active))?.scrollIntoView({ block: 'nearest' })
  }, [open, active])
  useEffect(() => {
    if (!open) return
    const away = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) hide(false)
    }
    document.addEventListener('pointerdown', away)
    return () => document.removeEventListener('pointerdown', away)
  }, [open])

  const onTriggerKey = (e: KeyboardEvent) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      show()
    }
  }
  const onListKey = (e: KeyboardEvent) => {
    const last = options.length - 1
    const keys: Record<string, () => void> = {
      ArrowDown: () => setActive((a) => Math.min(last, a + 1)),
      ArrowUp: () => setActive((a) => Math.max(0, a - 1)),
      Home: () => setActive(0),
      End: () => setActive(last),
      Enter: () => pick(active),
      ' ': () => pick(active),
      Escape: () => hide(true),
      Tab: () => hide(false)
    }
    const run = keys[e.key]
    if (!run) return
    if (e.key !== 'Tab') e.preventDefault()
    run()
  }

  const label = multi ? (chosen.length ? summary(chosen) : placeholder) : chosen[0] || placeholder

  return (
    <div ref={root} className="relative">
      <button
        ref={(el) => {
          trigger.current = el
          triggerRef?.(el)
        }}
        type="button"
        id={id}
        data-testid={id}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${uid}-list`}
        aria-invalid={invalid}
        onClick={() => (open ? hide(false) : show())}
        onKeyDown={onTriggerKey}
        style={{
          ...style,
          display: 'flex',
          alignItems: 'center',
          textAlign: 'left',
          paddingRight: 40,
          cursor: 'pointer'
        }}>
        <span className="min-w-0 flex-1 truncate" style={{ color: chosen.length ? INK : FAINT }}>
          {label}
        </span>
        <svg
          aria-hidden="true"
          width="12"
          height="8"
          viewBox="0 0 12 8"
          style={{
            position: 'absolute',
            right: 16,
            transition: 'transform 120ms',
            transform: open ? 'rotate(180deg)' : undefined
          }}>
          <path
            d="M1 1.5l5 5 5-5"
            fill="none"
            stroke="#55554f"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      {open && (
        <div
          className="absolute inset-x-0 z-30 flex flex-col overflow-hidden"
          style={{
            [up ? 'bottom' : 'top']: 'calc(100% + 8px)',
            maxHeight: PANEL_MAX,
            borderRadius: 14,
            background: 'linear-gradient(180deg, #141413 0%, #080808 100%)',
            boxShadow:
              '0 0 0 2px #050505, 0 0 0 4px #c9c9c3, 0 0 0 5px rgb(0 0 0 / 0.16), 0 18px 32px -12px rgb(0 0 0 / 0.55)'
          }}>
          <div
            ref={list}
            id={`${uid}-list`}
            role="listbox"
            tabIndex={-1}
            aria-labelledby={id}
            aria-multiselectable={multi || undefined}
            aria-activedescendant={optId(active)}
            onKeyDown={onListKey}
            className="overflow-y-auto overscroll-contain outline-none"
            style={{ padding: 6 }}>
            {options.map((o, i) => {
              const on = chosen.includes(o)
              return (
                // biome-ignore lint/a11y/useFocusableInteractive: focus stays on the listbox (aria-activedescendant)
                <div
                  key={o}
                  id={optId(i)}
                  role="option"
                  aria-selected={on}
                  onPointerMove={() => setActive(i)}
                  onClick={() => pick(i)}
                  className="flex items-center"
                  style={{
                    gap: 12,
                    minHeight: ROW,
                    padding: '0 12px',
                    borderRadius: 9,
                    fontFamily: FONT_HAN,
                    fontSize: 16,
                    fontWeight: on ? 700 : 500,
                    color: on ? '#ffffff' : '#d9d9d4',
                    background: i === active ? 'rgb(255 255 255 / 0.09)' : undefined,
                    cursor: 'pointer',
                    WebkitTapHighlightColor: 'transparent'
                  }}>
                  {/* Multi: an LED per row like a checkbox; single: only the chosen row lights. */}
                  <span style={{ width: 12, display: 'inline-flex', visibility: multi || on ? 'visible' : 'hidden' }}>
                    <Led on={on} color={on ? YELLOW : '#000'} size={10} />
                  </span>
                  <span className="flex-1">{o}</span>
                </div>
              )
            })}
          </div>
          {multi && (
            <button
              type="button"
              onClick={() => hide(true)}
              style={{
                minHeight: ROW,
                border: 0,
                borderTop: '1px solid rgb(255 255 255 / 0.1)',
                background: 'transparent',
                fontFamily: FONT_HAN,
                fontSize: 16,
                fontWeight: 800,
                letterSpacing: '0.06em',
                color: YELLOW,
                cursor: 'pointer'
              }}>
              完成{chosen.length ? `（${chosen.length}）` : ''}
            </button>
          )}
        </div>
      )}
    </div>
  )
}
