import { type ReactNode, useEffect, useRef, useState } from 'react'

import { Led } from '../components/hardware'
import { CORAL, FAINT, FONT_HAN, FONT_MONO, INK, SUB, YELLOW } from '../lib/tokens'
import { SECTION_NO } from './data'
import { type LegalBlock, PLACEHOLDER, PRIVACY, PRIVACY_FOOT, PRIVACY_SHORT, RULES } from './legalCopy'
import { Bay, Label } from './ui'

/** Jump to a collapsible section by id; re-fires when the hash already matches so the section still opens. */
export function goTo(id: string) {
  if (location.hash === `#${id}`) window.dispatchEvent(new HashChangeEvent('hashchange'))
  else location.hash = id
}

/** Text with `[…]` placeholders marked in coral, so nothing unconfirmed ships unnoticed. */
function Rich({ text }: { text: string }) {
  return (
    <>
      {text.split(PLACEHOLDER).map((part, i) =>
        i % 2 ? (
          <span
            key={i}
            data-placeholder=""
            style={{ color: CORAL, fontWeight: 700, borderBottom: `1px dashed ${CORAL}` }}>
            {part}
          </span>
        ) : (
          part
        )
      )}
    </>
  )
}

function Link({ to, children }: { to: string; children: ReactNode }) {
  return (
    <a
      href={`#${to}`}
      onClick={(e) => {
        e.preventDefault()
        goTo(to)
      }}
      style={{ color: INK, fontWeight: 700, textDecoration: 'underline', textUnderlineOffset: 3 }}>
      {children}
    </a>
  )
}

/** Collapsible 「个人信息说明」 right above the survey submit button. */
export function PrivacyNote() {
  const [open, setOpen] = useState(false)
  return (
    <div data-testid="privacy-note" style={{ margin: '0 0 14px' }}>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="flex items-center"
        style={{
          gap: 8,
          border: 0,
          background: 'none',
          padding: '6px 0',
          fontSize: 13,
          fontWeight: 700,
          color: SUB,
          cursor: 'pointer'
        }}>
        <Led on={open} color={YELLOW} size={8} />
        <span style={{ textDecoration: 'underline', textUnderlineOffset: 3 }}>个人信息说明</span>
        <span style={{ fontFamily: FONT_MONO, fontSize: 11, color: FAINT }}>{open ? '收起 −' : '展开 +'}</span>
      </button>
      {open && (
        <div
          style={{
            marginTop: 6,
            padding: '12px 14px',
            borderRadius: 12,
            background: 'rgb(255 255 255 / 0.55)',
            boxShadow: '0 0 0 1px rgb(0 0 0 / 0.1)'
          }}>
          <ul style={{ margin: 0, paddingLeft: 18, fontSize: 12.5, lineHeight: 1.65, color: SUB }}>
            {PRIVACY_SHORT.map((t) => (
              <li key={t} style={{ marginBottom: 4 }}>
                <Rich text={t} />
              </li>
            ))}
          </ul>
          <p style={{ margin: '6px 0 0', fontSize: 12.5 }}>
            <Link to="privacy">查看完整说明 ↓</Link>
          </p>
        </div>
      )}
    </div>
  )
}

/** A light bay whose body is collapsed until tapped or reached via `#<id>`. */
function FoldSection({
  id,
  index,
  label,
  title,
  lead,
  children
}: {
  id: string
  index: string
  label: string
  title: string
  lead: string
  children: ReactNode
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(() => location.hash === `#${id}`)
  useEffect(() => {
    const reveal = (delay: number) => {
      setOpen(true)
      window.setTimeout(() => ref.current?.scrollIntoView({ block: 'start' }), delay)
    }
    // Sections above settle (fonts, pixel hero) after first paint, so the initial jump is repeated once they have.
    if (location.hash === `#${id}`) reveal(700)
    const onHash = () => location.hash === `#${id}` && reveal(60)
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [id])
  return (
    <div ref={ref} id={id} style={{ scrollMarginTop: 12 }}>
      <Bay>
        <Label index={index}>{label}</Label>
        <h2 style={{ margin: 0 }}>
          <button
            type="button"
            aria-expanded={open}
            aria-controls={`${id}-body`}
            onClick={() => setOpen((v) => !v)}
            className="flex w-full items-center justify-between text-left"
            style={{
              gap: 12,
              border: 0,
              background: 'none',
              padding: 0,
              cursor: 'pointer',
              fontFamily: FONT_HAN,
              fontSize: 21,
              fontWeight: 800,
              lineHeight: 1.3,
              color: INK
            }}>
            <span className="min-w-0">{title}</span>
            <span
              className="shrink-0"
              style={{
                fontFamily: FONT_MONO,
                fontSize: 12,
                fontWeight: 700,
                color: YELLOW,
                padding: '7px 11px',
                borderRadius: 8,
                background: 'linear-gradient(180deg, #2c2c2a, #141413)',
                boxShadow: '0 0 0 1px #000, 0 2px 0 #000',
                whiteSpace: 'nowrap'
              }}>
              {open ? '收起 −' : '展开 +'}
            </span>
          </button>
        </h2>
        <p style={{ margin: '8px 0 0', fontSize: 13, lineHeight: 1.55, color: SUB }}>{lead}</p>
        {open && (
          <div id={`${id}-body`} data-testid={`${id}-body`} style={{ marginTop: 16 }}>
            {children}
          </div>
        )}
      </Bay>
    </div>
  )
}

function Blocks({ blocks }: { blocks: LegalBlock[] }) {
  return (
    <div className="flex flex-col" style={{ gap: 18 }}>
      {blocks.map((b, n) => (
        <div key={b.title}>
          <h3
            className="flex items-center"
            style={{ gap: 8, fontSize: 15, fontWeight: 800, color: INK, margin: '0 0 8px' }}>
            <span style={{ fontFamily: FONT_MONO, fontSize: 11, color: CORAL }}>{String(n + 1).padStart(2, '0')}</span>
            {b.title}
          </h3>
          <ol style={{ margin: 0, paddingLeft: 20, fontSize: 13.5, lineHeight: 1.7, color: SUB }}>
            {b.items.map((t) => (
              <li key={t} style={{ marginBottom: 5 }}>
                <Rich text={t} />
              </li>
            ))}
          </ol>
        </div>
      ))}
    </div>
  )
}

export function PrivacySection() {
  return (
    <FoldSection
      id="privacy"
      index={SECTION_NO.privacy}
      label="Privacy · 个人信息说明"
      title="个人信息说明"
      lead="问卷收集什么、存在哪、保存多久、怎么删除。">
      <Blocks blocks={PRIVACY} />
      <p style={{ margin: '16px 0 0', fontSize: 12, lineHeight: 1.6, color: FAINT }}>
        <Rich text={PRIVACY_FOOT} />
      </p>
    </FoldSection>
  )
}

export function RulesSection() {
  return (
    <FoldSection
      id="rules"
      index={SECTION_NO.rules}
      label="Rules · 活动规则"
      title="留言有奖规则"
      lead="公众号留言有奖、小红书评论有奖。">
      <Blocks blocks={RULES} />
    </FoldSection>
  )
}
