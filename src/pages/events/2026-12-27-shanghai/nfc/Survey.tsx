import { useEffect, useRef, useState } from 'react'

import { KeyButton } from '../components/ui'
import { CORAL, FAINT, FONT_HAN, FONT_MONO, INK, SUB } from '../lib/tokens'
import { SECTION_NO } from './data'
import { PrivacyNote } from './FinePrint'
import type { PatchPlay, Play } from './play'
import { askedOf, F_MEMORY, formUrl, SURVEY_FORM } from './questions'
import { Bay, Chip, FIELD, H2, Label } from './ui'

const TEXT_MAX = 120
const linkStyle = {
  border: 0,
  background: 'none',
  padding: '8px 0',
  fontSize: 14,
  color: SUB,
  textDecoration: 'underline',
  textUnderlineOffset: 3,
  cursor: 'pointer'
} as const

/** One question per screen; the last screen hands the answers to the Feishu form, already filled in. */
export default function Survey({ play, patch }: { play: Play; patch: PatchPlay }) {
  // The memory picked in the lab answers its question here.
  const answers = play.memory ? { [F_MEMORY]: play.memory, ...play.answers } : play.answers
  const asked = askedOf(answers)
  const firstOpen = () => {
    const i = asked.findIndex((q) => !answers[q.field] && !q.optional)
    return i < 0 ? asked.length : i
  }
  const [step, setStep] = useState(firstOpen)
  const timer = useRef(0)
  useEffect(() => () => window.clearTimeout(timer.current), [])

  const q = asked[step]
  const answer = (value: string) => patch({ answers: { ...play.answers, [q.field]: value }, sent: false })
  const pick = (value: string) => {
    answer(value)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setStep(step + 1), 220)
  }
  const go = (to: number) => {
    window.clearTimeout(timer.current)
    setStep(to)
  }

  return (
    <Bay id="survey" className="ph-no-capture">
      <Label index={SECTION_NO.survey} right={<span>{q ? `${step + 1} / ${asked.length}` : '答完了'}</span>}>
        Survey · 问卷
      </Label>
      <div className="flex" style={{ gap: 4, marginBottom: 20 }} aria-hidden="true">
        {asked.map((item, i) => (
          <span
            key={item.field}
            style={{ flex: 1, height: 4, borderRadius: 4, background: i < step ? INK : 'rgb(0 0 0 / 0.14)' }}
          />
        ))}
      </div>

      {q ? (
        <div key={q.field} className="ev-rise" style={{ animationDuration: '260ms' }} data-testid="question">
          <H2>{q.title}</H2>
          {q.hint && <p style={{ fontSize: 13, color: SUB, margin: '0 0 12px' }}>{q.hint}</p>}
          {q.options ? (
            <div
              role="group"
              aria-label={q.title}
              className="grid"
              style={{
                gap: q.layout === 'score' ? 6 : 10,
                gridTemplateColumns: q.layout === 'score' ? 'repeat(6, 1fr)' : '1fr',
                marginTop: 14
              }}>
              {q.options.map((o) => (
                <Chip key={o} big on={answers[q.field] === o} onClick={() => pick(o)}>
                  {o}
                </Chip>
              ))}
            </div>
          ) : (
            <textarea
              aria-label={q.title}
              style={{ ...FIELD, minHeight: 96, fontSize: 16, lineHeight: 1.6, marginTop: 4, resize: 'none' }}
              maxLength={TEXT_MAX}
              value={answers[q.field] ?? ''}
              onChange={(e) => answer(e.target.value)}
              placeholder={q.placeholder}
            />
          )}
          <div className="flex items-center justify-between" style={{ marginTop: 14, minHeight: 38 }}>
            {step > 0 ? (
              <button type="button" style={linkStyle} onClick={() => go(step - 1)}>
                上一题
              </button>
            ) : (
              <span />
            )}
            {answers[q.field]?.trim() ? (
              <button type="button" style={{ ...linkStyle, color: INK, fontWeight: 700 }} onClick={() => go(step + 1)}>
                下一题
              </button>
            ) : (
              q.optional && (
                <button type="button" style={linkStyle} onClick={() => go(step + 1)}>
                  跳过
                </button>
              )
            )}
          </div>
        </div>
      ) : (
        <div className="ev-rise" style={{ animationDuration: '260ms' }} data-testid="survey-summary">
          <H2>{play.sent ? '在飞书里提交了吗？' : '还差一步：去提交'}</H2>
          <p style={{ fontSize: 14, lineHeight: 1.65, color: SUB, margin: '0 0 14px' }}>
            {play.sent
              ? '提交成功后，把飞书的「提交成功」页给签到台看，领一份周边。还没提交，可以再打开一次。'
              : '下面会打开飞书表单，答案已经填好，滑到底点「提交」才算完成。'}
          </p>
          <dl style={{ margin: '0 0 16px' }}>
            {asked.map((item, i) => (
              <div
                key={item.field}
                className="flex items-baseline justify-between"
                style={{ gap: 12, padding: '9px 0', borderTop: '1px solid rgb(0 0 0 / 0.08)' }}>
                <dt style={{ flex: 'none', fontSize: 13, color: FAINT }}>{item.field}</dt>
                <dd className="min-w-0" style={{ margin: 0 }}>
                  <button
                    type="button"
                    aria-label={`修改：${item.field}`}
                    onClick={() => go(i)}
                    style={{
                      border: 0,
                      background: 'none',
                      padding: 0,
                      textAlign: 'right',
                      overflowWrap: 'anywhere',
                      fontFamily: FONT_HAN,
                      fontSize: 14,
                      fontWeight: 700,
                      color: answers[item.field] ? INK : FAINT,
                      cursor: 'pointer'
                    }}>
                    {answers[item.field]?.trim() || '没填'}
                  </button>
                </dd>
              </div>
            ))}
          </dl>
          <PrivacyNote />
          <KeyButton
            disabled={!SURVEY_FORM}
            onClick={() => {
              patch({ sent: true })
              // Not a link: outbound-link tracking would record the answers in the address.
              window.location.assign(formUrl(answers))
            }}>
            {play.sent ? '再打开一次' : '去飞书提交'}
          </KeyButton>
          {!SURVEY_FORM && (
            <p
              data-placeholder=""
              style={{ fontFamily: FONT_MONO, fontSize: 12, fontWeight: 700, color: CORAL, margin: '14px 0 0' }}>
              [问卷表单链接待补]
            </p>
          )}
        </div>
      )}
    </Bay>
  )
}
