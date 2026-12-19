import { type ReactNode, useState } from 'react'

import { KeyButton, PRESSABLE } from '../components/ui'
import { CORAL, FAINT, FONT_HAN, FONT_MONO, INK, SUB, YELLOW } from '../lib/tokens'
import { type SurveyAnswers, submitSurvey, type Voucher } from './api'
import { FAVORITES, SECTION_NO, TRY_LOCAL } from './data'
import { PrivacyNote } from './FinePrint'
import { Bay, FIELD, H2, Label } from './ui'

const ON = { background: 'linear-gradient(180deg, #2c2c2a, #141413)', boxShadow: '0 0 0 1px #000, 0 2px 0 #000' }
const OFF = {
  background: 'linear-gradient(180deg, #fbfbf8, #e2e2dc)',
  boxShadow: '0 0 0 1px rgb(0 0 0 / 0.2), 0 2px 0 #b5b5ae'
}

function Q({
  n,
  title,
  required,
  hint,
  children
}: {
  n: number
  title: string
  required?: boolean
  hint?: string
  children: ReactNode
}) {
  return (
    <fieldset style={{ border: 0, padding: 0, margin: '0 0 22px' }}>
      <legend style={{ fontFamily: FONT_HAN, fontSize: 15, fontWeight: 700, color: INK, marginBottom: 10, padding: 0 }}>
        <span style={{ fontFamily: FONT_MONO, fontSize: 12, color: CORAL, marginRight: 8 }}>
          {String(n).padStart(2, '0')}
        </span>
        {title}
        {required && <span style={{ color: CORAL, marginLeft: 4 }}>*</span>}
        {hint && <span style={{ fontWeight: 400, fontSize: 12, color: FAINT, marginLeft: 6 }}>{hint}</span>}
      </legend>
      {children}
    </fieldset>
  )
}

/** Toggle chip; black keycap with a yellow legend when on. */
function Chip({
  on,
  onClick,
  children,
  wide
}: {
  on: boolean
  onClick: () => void
  children: ReactNode
  wide?: boolean
}) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={PRESSABLE}
      style={{
        flex: wide ? '1 1 0' : undefined,
        minHeight: 40,
        padding: '0 14px',
        borderRadius: 10,
        border: 0,
        fontFamily: FONT_HAN,
        fontSize: 14,
        fontWeight: on ? 700 : 500,
        color: on ? YELLOW : INK,
        ...(on ? ON : OFF),
        cursor: 'pointer'
      }}>
      {children}
    </button>
  )
}

export default function Survey({ onDone }: { onDone: (voucher: Voucher) => void }) {
  const [a, setA] = useState<SurveyAnswers>({
    rating: 0,
    favorites: [],
    nps: -1,
    wish: '',
    tryLocal: '',
    advice: '',
    contact: '',
    consent: false
  })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const set = (patch: Partial<SurveyAnswers>) => setA((prev) => ({ ...prev, ...patch }))
  const missing = [
    a.rating < 1 && '整体满意度',
    a.nps < 0 && '推荐意愿',
    a.contact.trim() && !a.consent && '同意联系'
  ].filter(Boolean) as string[]

  const submit = async () => {
    if (missing.length) {
      setError(`还差：${missing.join('、')}`)
      return
    }
    setBusy(true)
    setError('')
    const res = await submitSurvey({ ...a, contact: a.contact.trim(), wish: a.wish.trim(), advice: a.advice.trim() })
    setBusy(false)
    if (res.voucher) onDone(res.voucher)
    else setError(res.error ?? '提交失败，请稍后再试')
  }

  return (
    <Bay id="survey">
      <Label index={SECTION_NO.survey}>Survey · 30 秒问卷</Label>
      <H2>聊聊今天的感受</H2>
      <p style={{ fontSize: 13, lineHeight: 1.6, color: SUB, margin: '0 0 20px' }}>
        填完生成领取凭证，凭凭证到签到台领取周边。
      </p>

      <Q n={1} title="整体满意度" required>
        <div className="flex" style={{ gap: 8 }} role="radiogroup" aria-label="整体满意度">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              role="radio"
              aria-checked={a.rating === n}
              aria-label={`${n} 星`}
              onClick={() => set({ rating: n })}
              className={PRESSABLE}
              style={{
                flex: '1 1 0',
                height: 48,
                borderRadius: 10,
                border: 0,
                ...(n <= a.rating ? ON : OFF),
                cursor: 'pointer'
              }}>
              <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  d="M12 2.8l2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3L2.9 9.5l6.3-.9z"
                  fill={n <= a.rating ? YELLOW : 'none'}
                  stroke={n <= a.rating ? YELLOW : FAINT}
                  strokeWidth="1.6"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          ))}
        </div>
      </Q>

      <Q n={2} title="最喜欢的环节" hint="可多选">
        <div className="flex flex-wrap" style={{ gap: 8 }}>
          {FAVORITES.map((f) => (
            <Chip
              key={f}
              on={a.favorites.includes(f)}
              onClick={() =>
                set({ favorites: a.favorites.includes(f) ? a.favorites.filter((x) => x !== f) : [...a.favorites, f] })
              }>
              {f}
            </Chip>
          ))}
        </div>
      </Q>

      <Q n={3} title="有多大可能推荐给朋友" required hint="0–10">
        <div className="grid" style={{ gridTemplateColumns: 'repeat(11, 1fr)', gap: 4 }}>
          {Array.from({ length: 11 }, (_, n) => (
            <button
              key={n}
              type="button"
              aria-pressed={a.nps === n}
              onClick={() => set({ nps: n })}
              className={PRESSABLE}
              style={{
                height: 40,
                borderRadius: 8,
                border: 0,
                fontFamily: FONT_MONO,
                fontSize: 13,
                fontWeight: 700,
                color: a.nps === n ? YELLOW : INK,
                ...(a.nps === n ? ON : OFF),
                padding: 0,
                cursor: 'pointer'
              }}>
              {n}
            </button>
          ))}
        </div>
        <div className="flex justify-between" style={{ fontSize: 11, color: FAINT, marginTop: 6 }}>
          <span>不太可能</span>
          <span>非常可能</span>
        </div>
      </Q>

      <Q n={4} title="你最想让本地 AI 帮你做什么">
        <input
          style={FIELD}
          maxLength={120}
          value={a.wish}
          onChange={(e) => set({ wish: e.target.value })}
          placeholder="比如：整理会议纪要，一个字都不出电脑"
        />
      </Q>

      <Q n={5} title="会尝试 Cherry Studio 的本地模型吗">
        <div className="flex" style={{ gap: 8 }}>
          {TRY_LOCAL.map((t) => (
            <Chip key={t} wide on={a.tryLocal === t} onClick={() => set({ tryLocal: a.tryLocal === t ? '' : t })}>
              {t}
            </Chip>
          ))}
        </div>
      </Q>

      <Q n={6} title="还想对我们说">
        <textarea
          style={{ ...FIELD, minHeight: 88, resize: 'vertical', lineHeight: 1.6 }}
          maxLength={500}
          value={a.advice}
          onChange={(e) => set({ advice: e.target.value })}
          placeholder="建议、吐槽、想看的内容都可以"
        />
      </Q>

      <Q n={7} title="联系方式" hint="选填 · 微信或手机号">
        <input
          style={FIELD}
          maxLength={40}
          value={a.contact}
          onChange={(e) => set({ contact: e.target.value })}
          placeholder="方便后续发资料 / 回访"
        />
        {a.contact.trim() && (
          <label
            className="flex items-start"
            style={{ gap: 10, marginTop: 10, fontSize: 13, color: SUB, lineHeight: 1.5 }}>
            <input
              type="checkbox"
              checked={a.consent}
              onChange={(e) => set({ consent: e.target.checked })}
              style={{ width: 18, height: 18, marginTop: 1, accentColor: INK }}
            />
            <span>
              同意主办方就本次活动联系我<span style={{ color: CORAL }}> *</span>
            </span>
          </label>
        )}
      </Q>

      {error && (
        <p
          role="alert"
          className="ev-shake"
          style={{ fontSize: 13, color: CORAL, fontWeight: 700, margin: '0 0 12px' }}>
          {error}
        </p>
      )}
      <PrivacyNote />
      <KeyButton onClick={() => void submit()} disabled={busy}>
        {busy ? '提交中…' : '提交，生成领取凭证 ⏎'}
      </KeyButton>
    </Bay>
  )
}
