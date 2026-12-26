import { useState } from 'react'

import { Seg7 } from '../components/hardware'
import { YELLOW } from '../lib/tokens'
import { type Phase, SURVEY_OPENS, toMinutes } from './data'
import { Gift } from './Gift'
import { Matrix, move, useClock } from './matrix'
import { face } from './pictures'
import type { PatchPlay, Play } from './play'
import { F_MEMORY, F_NO, isNo, QUESTIONS, submitSurvey } from './questions'
import { FIELD, Head, Option, PRIMARY, SECONDARY, Sub, Title } from './ui'

const STARS = ['1', '2', '3', '4', '5']
const STAR = 'M12 2.2l3 6.2 6.8.9-5 4.8 1.2 6.8-6-3.3-6 3.3 1.2-6.8-5-4.8 6.8-.9z'

function Stars({ value, onPick }: { value?: string; onPick: (value: string) => void }) {
  return (
    <div className="-mx-1 grid grid-cols-5">
      {STARS.map((n) => (
        <button
          key={n}
          type="button"
          aria-label={`${n} 星`}
          aria-pressed={n === value}
          onClick={() => onPick(n)}
          className="cursor-pointer border-0 bg-transparent p-1 transition-transform duration-100 [-webkit-tap-highlight-color:transparent] active:scale-90">
          <svg viewBox="0 0 24 24" className="block w-full" aria-hidden="true">
            <path d={STAR} fill={Number(n) <= Number(value ?? 0) ? YELLOW : '#2a2a28'} />
          </svg>
        </button>
      ))}
    </div>
  )
}

function Face({ stars }: { stars: number }) {
  const blink = useClock(0) % 3200 > 3050
  return <Matrix cols={82} rows={38} dots={move(face(stars, blink), 24, 2)} />
}

const hhmm = (ms: number) => new Date(ms).toTimeString().slice(0, 5)

/** After the survey: the way to the redeem page. */
function Receipt({ sentAt, redeemedAt, onCollect }: { sentAt: number; redeemedAt?: number; onCollect: () => void }) {
  return (
    <>
      <Head left="问卷" right={redeemedAt ? `${hhmm(redeemedAt)} 核销` : `${hhmm(sentAt)} 提交`} />
      <div className="mt-3">
        <Gift taken={Boolean(redeemedAt)} />
      </div>
      {redeemedAt ? (
        <>
          <Title className="mt-5 text-[#8a8a83]">周边已领取</Title>
          <Sub className="mt-1.5">每人一份。谢谢你来！</Sub>
        </>
      ) : (
        <>
          <Title className="mt-5">提交成功，谢谢你！</Title>
          <Sub className="mt-1.5">到签到台再点开，给工作人员核销。</Sub>
          <button type="button" className={`${PRIMARY} mt-6`} onClick={onCollect}>
            去领周边
          </button>
        </>
      )}
    </>
  )
}

/** Before the raffle is over: no word about the merch, or more people come than there is stock. */
function Locked({ phase }: { phase: Phase }) {
  const left = phase.kind === 'day' ? Math.max(0, Math.ceil(toMinutes(SURVEY_OPENS) - phase.minutes)) : 0
  return (
    <>
      <Head left="问卷" right="5 题，1 分钟" />
      <div className="mt-3">
        <Face stars={5} />
      </div>
      <Title className="mt-5">今天怎么样？</Title>
      <Sub className="mt-1.5">活动最后，花一分钟告诉我们。</Sub>
      <div className="mt-7 flex items-center gap-4">
        <Seg7 text={SURVEY_OPENS} height={46} color={YELLOW} />
        <Sub>{phase.kind === 'before' ? '活动当天开放' : `开放，还有 ${left} 分钟`}</Sub>
      </div>
    </>
  )
}

/** One question per screen, sent from the page; afterwards it leads to the redeem page. */
export default function Survey({
  play,
  patch,
  open,
  phase,
  onCollect
}: {
  play: Play
  patch: PatchPlay
  open: boolean
  phase: Phase
  onCollect: () => void
}) {
  // The memory picked in the game answers its question here.
  const answers = play.memory ? { [F_MEMORY]: play.memory, ...play.answers } : play.answers
  const last = QUESTIONS.length - 1
  const [step, setStep] = useState(() => {
    const first = QUESTIONS.findIndex((q) => !answers[q.field])
    return first < 0 ? last : first
  })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  if (play.sentAt) return <Receipt sentAt={play.sentAt} redeemedAt={play.redeemedAt} onCollect={onCollect} />
  if (!open) return <Locked phase={phase} />

  const q = QUESTIONS[step]
  const value = answers[q.field]
  const complete = QUESTIONS.every((x) => answers[x.field]) && isNo(answers[F_NO])
  const pick = (v: string) => {
    patch({ answers: { ...play.answers, [q.field]: v } })
    // Long enough to see the choice light up.
    if (step < last) setTimeout(() => setStep((s) => (s === step ? s + 1 : s)), 260)
  }
  const submit = async () => {
    setBusy(true)
    setError('')
    const no = answers[F_NO]
    // Saved before sending: the page may be closed before the reply.
    patch({ unsure: no })
    const { message, unsure } = await submitSurvey(answers, play.unsure === no)
    setBusy(false)
    if (message) {
      patch({ unsure: unsure ? no : undefined })
      return setError(message)
    }
    patch({ sentAt: Date.now(), unsure: undefined })
    window.scrollTo(0, 0)
  }

  return (
    <div className="ph-no-capture flex flex-1 flex-col">
      <Head left="填问卷，领周边" right={`${step + 1} / ${QUESTIONS.length}`} />
      <div className="mt-3 flex gap-1.5" aria-hidden="true">
        {QUESTIONS.map((x, i) => (
          <span
            key={x.field}
            className={`h-[5px] flex-1 rounded-full ${i === step ? 'bg-[#ffd400]' : i < step ? 'bg-white/70' : 'bg-white/15'}`}
          />
        ))}
      </div>
      <fieldset key={q.field} disabled={busy} className="ev-rise m-0 mt-5 min-w-0 border-0 p-0">
        {!q.options && q.field !== F_NO && (
          <div className="mt-4">
            <Face stars={Number(value ?? 0)} />
          </div>
        )}
        <legend className="p-0">
          <Title>{q.title}</Title>
        </legend>
        <div className="mt-6">
          {q.options ? (
            <div className="flex flex-col gap-2.5">
              {q.options.map((o) => (
                <Option key={o} on={value === o} onClick={() => pick(o)} className="min-h-[58px] w-full text-[18px]">
                  {o}
                </Option>
              ))}
            </div>
          ) : q.field === F_NO ? (
            <>
              <input
                aria-label="纪念编号"
                inputMode="numeric"
                autoComplete="off"
                maxLength={4}
                placeholder="0000"
                value={value ?? ''}
                onChange={(e) => {
                  setError('')
                  const digits = e.target.value.normalize('NFKC').replace(/\D/g, '')
                  patch({ answers: { ...play.answers, [F_NO]: digits } })
                }}
                className={`${FIELD} text-center font-['JetBrains_Mono_Variable',ui-monospace,monospace] !text-[44px] font-bold tracking-[0.18em]`}
              />
              <Sub className="mt-3.5">
                四位数字，在你的姓名贴纸上。
                <a
                  href="/events/2026-12-27-shanghai/status"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-block font-semibold text-[#ffd400] underline underline-offset-4">
                  忘了？用手机号查
                </a>
              </Sub>
            </>
          ) : (
            <Stars value={value} onPick={pick} />
          )}
        </div>
      </fieldset>
      <div className="mt-auto pt-6">
        <p
          role="status"
          className={`m-0 mb-3 text-[13px] leading-[1.6] ${error ? 'text-[#ffd400]' : 'text-[#8a8a83]'}`}>
          {error || '每个纪念编号只能填一次。'}
        </p>
        <div className="flex gap-2.5">
          {step > 0 && (
            <button
              type="button"
              className={`${SECONDARY} !w-[104px] shrink-0`}
              disabled={busy}
              onClick={() => setStep(step - 1)}>
              上一题
            </button>
          )}
          {step < last ? (
            <button type="button" className={PRIMARY} disabled={!value} onClick={() => setStep(step + 1)}>
              下一题
            </button>
          ) : (
            <button type="button" className={PRIMARY} disabled={busy || !complete} onClick={() => void submit()}>
              {busy ? '提交中…' : '提交'}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
