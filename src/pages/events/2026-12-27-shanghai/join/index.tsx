import { type CSSProperties, type InputHTMLAttributes, type ReactNode, useEffect, useRef, useState } from 'react'

import { DotTitle } from '../components/DotTitle'
import { Dropdown } from '../components/Dropdown'
import { ALU_PLATE, Etch, Led, Screw } from '../components/hardware'
import { Lockup } from '../components/logos'
import { PixelHan } from '../components/PixelHan'
import { PosterEditor } from '../components/PosterEditor'
import { EventKeyframes, Glass, KeyButton, useWidth } from '../components/ui'
import { cleanText, JOINED_KEY, ME_KEY, NICK_MAX, REGISTER_API, TAG_MAX, TAGS } from '../lib/config'
import { MAX, OTHER, ROLES, type SignupField, type SignupInput, SOURCES, signupErrors, USED } from '../lib/signup'
import { CORAL, FAINT, FONT_DISPLAY, FONT_HAN, FONT_MONO, GREEN, INK, SUB, YELLOW } from '../lib/tokens'

const ROLE_TAG: Record<string, string> = { 产品经理: '产品人', 其他: 'AI 玩家' }

const EMPTY: SignupInput = {
  name: '',
  phone: '',
  email: '',
  wechat: '',
  org: '',
  role: '',
  used: '',
  sources: [],
  question: '',
  message: '',
  roleOther: '',
  sourceOther: '',
  consent: false
}
const ORDER: SignupField[] = [
  'name',
  'phone',
  'email',
  'wechat',
  'org',
  'role',
  'roleOther',
  'used',
  'sources',
  'sourceOther',
  'question',
  'message',
  'consent'
]

const joined = () => {
  try {
    return localStorage.getItem(JOINED_KEY) === '1'
  } catch {
    return false
  }
}

/**
 * Prefills the poster editor (which re-validates it) with the name and 报名编号, stored only in this browser; keeps
 * earlier line / theme choices if there were any.
 */
function seedPoster(name: string, role: string, roleOther = '', no = '') {
  try {
    const prev = JSON.parse(localStorage.getItem(ME_KEY) ?? 'null') as Record<string, unknown> | null
    const own = role === '其他' ? cleanText(roleOther, TAG_MAX).trim() : ''
    const tag = own || (ROLE_TAG[role] ?? (TAGS.includes(role) ? role : TAGS[0]))
    localStorage.setItem(
      ME_KEY,
      JSON.stringify({ ...prev, name: cleanText(name, NICK_MAX).trim(), tag, no: /^\d{4}$/.test(no) ? no : '' })
    )
    localStorage.setItem(JOINED_KEY, '1')
  } catch {
    // Private mode: the poster just starts blank.
  }
}

type Outcome = { ok: true; duplicate: boolean; no: string } | { ok: false; message: string }

async function register(body: SignupInput): Promise<Outcome> {
  let res: Response
  try {
    res = await fetch(REGISTER_API, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body)
    })
  } catch {
    return { ok: false, message: '网络不太好，请检查网络后重试' }
  }
  // Ops replies { ok, duplicate, no } or { error: '<code>', message }; the proxies' own failures carry no such message.
  const data = (await res.json().catch(() => null)) as {
    ok?: boolean
    duplicate?: boolean
    no?: string
    error?: unknown
    message?: string
  } | null
  if (res.ok && (data?.ok || data?.duplicate))
    return { ok: true, duplicate: Boolean(data.duplicate), no: data.no ?? '' }
  if (data?.error === 'closed') return { ok: false, message: data.message ?? '报名已截止' }
  if (data?.error === 'not_configured') return { ok: false, message: '报名通道暂未开放，请稍后再试' }
  if (typeof data?.error === 'string' && data.message) return { ok: false, message: data.message }
  return { ok: false, message: '网络开小差了，请稍后再试' }
}

/** `/events/2026-12-27-shanghai/join`: signup form (Ops stores it in the Feishu 报名 table), then the share poster. */
export default function JoinPage() {
  const [done, setDone] = useState<null | 'new' | 'duplicate' | 'back'>(() => (joined() ? 'back' : null))

  const again = () => {
    try {
      localStorage.removeItem(JOINED_KEY)
    } catch {
      // ignore
    }
    setDone(null)
    window.scrollTo(0, 0)
  }

  if (!done)
    return (
      <SignupForm
        onDone={(form, duplicate, no) => {
          seedPoster(form.name, form.role, form.roleOther, no)
          setDone(duplicate ? 'duplicate' : 'new')
          window.scrollTo(0, 0)
        }}
      />
    )

  return (
    <div style={{ background: '#e4e4df', color: INK, fontFamily: FONT_HAN }}>
      <div className="mx-auto max-w-md" style={{ padding: '16px 16px 0' }}>
        <div data-testid="join-done" role="status">
          <Glass style={{ padding: '16px 16px 14px' }}>
            <div
              className="flex items-center"
              style={{ gap: 8, fontFamily: FONT_MONO, fontSize: 10, letterSpacing: '0.16em', color: '#9a9a95' }}>
              <Led on color={GREEN} size={9} />
              {done === 'duplicate' ? 'ALREADY IN · 已报名' : 'SUBMITTED · 已提交'}
            </div>
            <div style={{ fontSize: 19, fontWeight: 800, margin: '8px 0 4px' }}>
              {done === 'duplicate'
                ? '这个手机号已经报过名了'
                : done === 'new'
                  ? '报名成功，等待审核'
                  : '你已报名，等待审核'}
            </div>
            <p style={{ fontSize: 13, lineHeight: 1.6, color: '#b9b9b4', margin: 0 }}>
              {done === 'duplicate' ? '不用重复提交。' : ''}
              审核结果和入场信息会通过短信、邮件发给你。把下面的「我报名了」海报分享到朋友圈，现场会从报名观众里抽 3
              个报名编号，送 AI Passport ↓
            </p>
            <button
              type="button"
              data-testid="join-again"
              onClick={again}
              style={{
                marginTop: 8,
                border: 0,
                background: 'none',
                padding: 0,
                fontSize: 12,
                color: '#8d8d88',
                textDecoration: 'underline',
                textUnderlineOffset: 3,
                cursor: 'pointer'
              }}>
              再报一个
            </button>
          </Glass>
        </div>
      </div>
      <PosterEditor />
    </div>
  )
}

function Header() {
  return (
    <header className="flex items-center justify-between" style={{ padding: '6px 2px 0' }}>
      <div className="flex flex-col" style={{ gap: 4 }}>
        <span
          style={{
            fontFamily: FONT_DISPLAY,
            fontWeight: 700,
            fontSize: 22,
            color: INK,
            textShadow: '0 1px 0 rgb(255 255 255 / 0.85)'
          }}>
          CS-01
        </span>
        <Etch size={10}>Local AI Unit · Sign Up</Etch>
      </div>
      <div className="flex items-center" style={{ gap: 10 }}>
        <div className="flex items-center max-[359px]:hidden" style={{ gap: 7 }}>
          <Led on color={YELLOW} size={10} />
          <Led on color={GREEN} size={10} />
          <Led on={false} color="#000" size={10} />
        </div>
        <span
          style={{
            fontFamily: FONT_MONO,
            fontWeight: 700,
            fontSize: 11,
            letterSpacing: '0.16em',
            color: YELLOW,
            padding: '7px 10px',
            borderRadius: 6,
            background: 'linear-gradient(180deg, #2a2a28 0%, #121211 100%)',
            boxShadow: 'inset 0 1px 0 rgb(255 255 255 / 0.16), 0 0 0 1px #000',
            whiteSpace: 'nowrap'
          }}>
          JOIN · 12.27
        </span>
      </div>
    </header>
  )
}

function Fact({ k, children }: { k: string; children: ReactNode }) {
  return (
    <div
      className="flex items-baseline"
      style={{ gap: 12, padding: '5px 0', borderTop: '1px solid rgb(255 255 255 / 0.08)' }}>
      <span
        style={{
          width: 44,
          flexShrink: 0,
          fontFamily: FONT_MONO,
          fontSize: 10,
          letterSpacing: '0.14em',
          color: '#8d8d88'
        }}>
        {k}
      </span>
      <span style={{ fontSize: 14, lineHeight: 1.5 }}>{children}</span>
    </div>
  )
}

function Hero({ width }: { width: number }) {
  // `width` is the column incl. its 16 px side padding; the glass adds another 16 px each side.
  const inner = Math.max(0, width - 64)
  // 「报名中，来现场。」 = 8 full-width cells × 16 px font grid, one line.
  const pitch = inner ? Math.floor((inner / 128) * 100) / 100 : 2
  return (
    <Glass style={{ padding: '14px 16px' }}>
      <div
        className="flex items-center justify-between"
        style={{ fontFamily: FONT_MONO, fontSize: 11, letterSpacing: '0.14em', color: '#8d8d88' }}>
        <span className="flex items-center" style={{ gap: 8 }}>
          <span className="ev-blink" style={{ display: 'inline-flex' }}>
            <Led on color={YELLOW} size={8} />
          </span>
          报名开放中
        </span>
        <span>2026.12.27 周日</span>
      </div>
      <div style={{ margin: '14px 0 12px' }}>{inner > 0 && <DotTitle width={inner} />}</div>
      {inner > 0 && (
        <PixelHan
          lines={['报名中，来现场。']}
          pitch={pitch}
          color="#f2f2f0"
          dim="rgb(255 255 255 / 0.07)"
          tint={(ch) => (ch === '。' || ch === '，' ? YELLOW : undefined)}
        />
      )}
      <p style={{ fontSize: 15, fontWeight: 800, lineHeight: 1.45, margin: '12px 0 6px' }}>
        Cherry Studio × AMD 端侧 AI 开发者开放日
      </p>
      <div data-testid="join-event">
        <Fact k="TIME">12 月 27 日（周日）14:00–17:40</Fact>
        <Fact k="PLACE">
          上海 · 徐汇龙华
          <span style={{ display: 'block', fontSize: 12, color: '#b9b9b4' }}>具体地址审核通过后通知</span>
        </Fact>
        <Fact k="NOTE">13:30 开始签到 · 不用带电脑</Fact>
        <Fact k="UNTIL">报名截止：12 月 25 日 00:00</Fact>
        <div
          className="inline-flex items-center"
          style={{
            gap: 7,
            marginTop: 8,
            padding: '6px 11px',
            borderRadius: 8,
            background: 'linear-gradient(180deg, #1c1c1b, #0d0d0d)',
            boxShadow: '0 0 0 1px #000, inset 0 1px 0 rgb(255 255 255 / 0.08)',
            fontSize: 14,
            fontWeight: 800,
            color: YELLOW
          }}>
          <Led on color={YELLOW} size={7} />
          免费 · 审核制 · 限 200 席
        </div>
      </div>
    </Glass>
  )
}

/** Slim section header on the plate: mono label + an etched rule (dark line over a light lip). */
function Section({ index, title, children }: { index: string; title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col" style={{ gap: 18 }}>
      <div
        className="flex items-center"
        style={{
          gap: 10,
          fontFamily: FONT_MONO,
          fontSize: 11,
          fontWeight: 600,
          letterSpacing: '0.16em',
          textTransform: 'uppercase',
          color: '#4a4a46',
          textShadow: '0 1px 0 rgb(255 255 255 / 0.85)'
        }}>
        <span style={{ color: CORAL }}>{index}</span>
        <span style={{ whiteSpace: 'nowrap' }}>{title}</span>
        <span
          aria-hidden="true"
          style={{
            flex: 1,
            borderTop: '1px solid rgb(0 0 0 / 0.16)',
            borderBottom: '1px solid rgb(255 255 255 / 0.85)'
          }}
        />
      </div>
      {children}
    </section>
  )
}

const fieldStyle = (bad: boolean): CSSProperties => ({
  width: '100%',
  minHeight: 48,
  borderRadius: 12,
  // A recessed well cut into the plate: shade inside the top edge, a light lip under the bottom one.
  border: `1px solid ${bad ? CORAL : 'rgb(0 0 0 / 0.14)'}`,
  backgroundColor: bad ? 'rgb(234 94 93 / 0.08)' : 'rgb(0 0 0 / 0.035)',
  boxShadow: 'inset 0 2px 4px rgb(0 0 0 / 0.14), inset 0 1px 1px rgb(0 0 0 / 0.08), 0 1px 0 rgb(255 255 255 / 0.9)',
  padding: '11px 12px',
  fontFamily: FONT_HAN,
  // ≥ 16 px so iOS Safari / WeChat don't zoom on focus.
  fontSize: 16,
  color: INK,
  outline: 'none'
})

function SignupForm({ onDone }: { onDone: (form: SignupInput, duplicate: boolean, no: string) => void }) {
  const [f, setF] = useState<SignupInput>(EMPTY)
  const [touched, setTouched] = useState<Partial<Record<SignupField, boolean>>>({})
  const [tried, setTried] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const refs = useRef<Partial<Record<SignupField, HTMLElement | null>>>({})
  const [colRef, width] = useWidth<HTMLDivElement>()

  useEffect(() => {
    document.title = '报名 · Cherry Studio × AMD 12.27'
  }, [])

  const errors = signupErrors(f)
  const shown = (k: SignupField) => (tried || touched[k] ? errors[k] : undefined)
  const patch = (p: Partial<SignupInput>) => {
    setF((x) => ({ ...x, ...p }))
    setError('')
  }
  const blur = (k: SignupField) => () => setTouched((x) => ({ ...x, [k]: true }))
  const reg = (k: SignupField) => (el: HTMLElement | null) => {
    refs.current[k] = el
  }

  const submit = async () => {
    setTried(true)
    setError('')
    const first = ORDER.find((k) => errors[k])
    if (first) {
      const el = refs.current[first]
      el?.scrollIntoView({ block: 'center', behavior: 'smooth' })
      if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement || el instanceof HTMLButtonElement)
        el.focus({ preventScroll: true })
      return
    }
    setBusy(true)
    const out = await register(f)
    setBusy(false)
    if (out.ok) onDone(f, out.duplicate, out.no)
    else setError(out.message)
  }

  const input = (
    k: 'name' | 'phone' | 'email' | 'wechat' | 'org' | 'roleOther' | 'sourceOther',
    props: InputHTMLAttributes<HTMLInputElement>
  ) => (
    <input
      ref={reg(k)}
      id={`join-${k}`}
      data-testid={`join-${k}`}
      value={f[k]}
      maxLength={MAX[k]}
      aria-invalid={Boolean(shown(k))}
      onChange={(e) => patch({ [k]: e.target.value })}
      onBlur={blur(k)}
      style={fieldStyle(Boolean(shown(k)))}
      {...props}
    />
  )
  const area = (k: 'question' | 'message', placeholder: string) => (
    <textarea
      ref={reg(k)}
      id={`join-${k}`}
      data-testid={`join-${k}`}
      value={f[k]}
      rows={3}
      maxLength={MAX[k]}
      placeholder={placeholder}
      aria-invalid={Boolean(shown(k))}
      onChange={(e) => patch({ [k]: e.target.value })}
      onBlur={blur(k)}
      style={{ ...fieldStyle(Boolean(shown(k))), resize: 'none', lineHeight: 1.6 }}
    />
  )
  const dropdown = (k: 'role' | 'used' | 'sources', options: string[], placeholder: string) => (
    <Dropdown
      id={`join-${k}`}
      options={options}
      value={f[k]}
      onChange={(v) => patch({ [k]: v })}
      placeholder={placeholder}
      invalid={Boolean(shown(k))}
      style={fieldStyle(Boolean(shown(k)))}
      onClose={blur(k)}
      triggerRef={reg(k)}
    />
  )
  const otherErr = (k: 'roleOther' | 'sourceOther') => shown(k) && <Err>{shown(k)}</Err>

  return (
    <div className="relative" style={{ minHeight: '100dvh', background: ALU_PLATE, color: INK, fontFamily: FONT_HAN }}>
      <EventKeyframes />
      <Screw size={12} rotate={18} style={{ left: 6, top: 6 }} />
      <Screw size={12} rotate={-27} style={{ right: 6, top: 6 }} />
      <Screw size={12} rotate={61} style={{ left: 6, bottom: 6 }} />
      <Screw size={12} rotate={5} style={{ right: 6, bottom: 6 }} />
      <div ref={colRef} className="mx-auto flex flex-col" style={{ maxWidth: 430, padding: '14px 16px 0', gap: 28 }}>
        <Header />
        <div className="ev-rise">
          <Hero width={width} />
        </div>

        <Section index="01" title="Contact · 联系方式">
          <Field en="Name" label="姓名" htmlFor="join-name" hint="请填写真实姓名，用于签到核验" error={shown('name')}>
            {input('name', { autoComplete: 'name', enterKeyHint: 'next' })}
          </Field>
          <Field
            en="Mobile"
            label="手机号"
            htmlFor="join-phone"
            hint="审核结果和入场信息会通过短信发送"
            error={shown('phone')}>
            {input('phone', {
              type: 'tel',
              inputMode: 'tel',
              autoComplete: 'tel',
              enterKeyHint: 'next',
              placeholder: '138 0000 0000'
            })}
          </Field>
          <Field
            en="Email"
            label="邮箱"
            htmlFor="join-email"
            hint="用于接收审核通知和电子入场券"
            error={shown('email')}>
            {input('email', {
              type: 'email',
              inputMode: 'email',
              autoComplete: 'email',
              autoCapitalize: 'off',
              enterKeyHint: 'next',
              placeholder: 'name@example.com'
            })}
          </Field>
          <Field en="WeChat" label="微信号" htmlFor="join-wechat" hint="方便拉你进参会群" error={shown('wechat')}>
            {input('wechat', { autoComplete: 'off', autoCapitalize: 'off', enterKeyHint: 'next' })}
          </Field>
        </Section>

        <Section index="02" title="About · 关于你">
          <Field en="Org" label="公司 / 学校" htmlFor="join-org" error={shown('org')}>
            {input('org', { autoComplete: 'organization', enterKeyHint: 'done' })}
          </Field>
          <Field en="Role" label="你的身份" htmlFor="join-role" error={shown('role')}>
            {dropdown('role', ROLES, '请选择')}
            {f.role === OTHER &&
              input('roleOther', { placeholder: '请填写你的身份', 'aria-label': '其他身份', autoComplete: 'off' })}
            {f.role === OTHER && otherErr('roleOther')}
          </Field>
          <Field en="Cherry Studio" label="用过 Cherry Studio 吗" htmlFor="join-used" error={shown('used')}>
            {dropdown('used', USED, '请选择')}
          </Field>
          <Field en="Found via" label="从哪里知道这场活动" htmlFor="join-sources" error={shown('sources')}>
            {dropdown('sources', SOURCES, '请选择（可多选）')}
            {f.sources.includes(OTHER) &&
              input('sourceOther', { placeholder: '请填写渠道', 'aria-label': '其他渠道', autoComplete: 'off' })}
            {f.sources.includes(OTHER) && otherErr('sourceOther')}
          </Field>
          <Field
            en="Ask"
            label="最想问嘉宾的一个问题"
            htmlFor="join-question"
            optional
            hint="选填，好问题会带到 16:40 的圆桌"
            error={shown('question')}>
            {area('question', '比如：本地模型该怎么选？')}
          </Field>
          <Field
            en="Note"
            label="有什么想对我们说的"
            htmlFor="join-message"
            optional
            hint="选填，期待、建议、吐槽都可以"
            error={shown('message')}>
            {area('message', '')}
          </Field>
        </Section>

        <Section index="03" title="Consent · 个人信息">
          <div ref={reg('consent')} className="flex flex-col" style={{ gap: 12 }}>
            <p style={{ fontSize: 13, lineHeight: 1.65, color: SUB, margin: 0 }}>
              你填写的信息仅用于本次活动的审核、通知和签到，由主办方 Cherry Studio 保存，活动结束后按规定删除。
            </p>
            <label
              className="flex items-center"
              style={{
                ...fieldStyle(Boolean(shown('consent'))),
                gap: 12,
                padding: '0 14px',
                fontWeight: 700,
                cursor: 'pointer'
              }}>
              <input
                type="checkbox"
                data-testid="join-consent"
                checked={f.consent}
                onChange={(e) => {
                  patch({ consent: e.target.checked })
                  setTouched((x) => ({ ...x, consent: true }))
                }}
                style={{ width: 20, height: 20, accentColor: INK, colorScheme: 'dark' }}
              />
              <span>
                我已阅读并同意<span style={{ color: CORAL, marginLeft: 3 }}>*</span>
              </span>
            </label>
            {shown('consent') && <Err>{shown('consent')}</Err>}
          </div>
        </Section>

        <div className="flex flex-col" style={{ gap: 10 }}>
          {error && (
            <p
              role="alert"
              data-testid="join-error"
              className="ev-shake"
              style={{ fontSize: 14, color: CORAL, fontWeight: 700, margin: 0, textAlign: 'center' }}>
              {error}
            </p>
          )}
          {tried && !error && Object.keys(errors).length > 0 && (
            <p style={{ fontSize: 14, color: CORAL, fontWeight: 700, margin: 0, textAlign: 'center' }}>
              还有 {Object.keys(errors).length} 项需要补充
            </p>
          )}
          <KeyButton onClick={() => void submit()} disabled={busy} style={{ minHeight: 54 }}>
            <span data-testid="join-submit">{busy ? '正在提交…' : '提交报名 ⏎'}</span>
          </KeyButton>
          <p style={{ fontSize: 12, color: FAINT, margin: 0, textAlign: 'center' }}>
            提交后可以马上生成「我报名了」分享海报
          </p>
        </div>

        <footer className="flex flex-col items-center" style={{ gap: 12, padding: '6px 0 30px' }}>
          <Lockup height={30} color={SUB} />
          <Etch size={9}>S/N 2026-1227-JOIN · 主办 Cherry Studio · AMD</Etch>
        </footer>
      </div>
    </div>
  )
}

const Err = ({ children }: { children: ReactNode }) => (
  <span style={{ fontSize: 13, fontWeight: 600, color: CORAL }}>{children}</span>
)

/** Chinese label flush left (one clean edge), the mono English tag right-aligned; label → control → error at one 8 px rhythm. */
function Field(p: {
  en: string
  label: string
  htmlFor?: string
  hint?: string
  optional?: boolean
  error?: string
  children: ReactNode
}) {
  const { en, label, htmlFor, hint, optional, error, children } = p
  return (
    <div className="flex flex-col" style={{ gap: 8 }}>
      <div className="flex flex-col" style={{ gap: 2 }}>
        <div className="flex items-baseline justify-between" style={{ gap: 12 }}>
          <label htmlFor={htmlFor} style={{ fontSize: 15, fontWeight: 700 }}>
            {label}
            {!optional && <span style={{ color: CORAL, marginLeft: 3 }}>*</span>}
          </label>
          <span
            aria-hidden="true"
            style={{
              fontFamily: FONT_MONO,
              fontSize: 10,
              fontWeight: 600,
              letterSpacing: '0.14em',
              textTransform: 'uppercase',
              color: '#7a7a74',
              whiteSpace: 'nowrap',
              textShadow: '0 1px 0 rgb(255 255 255 / 0.85)'
            }}>
            {en}
          </span>
        </div>
        {hint && <span style={{ fontSize: 12, lineHeight: 1.5, color: FAINT }}>{hint}</span>}
      </div>
      {children}
      {error && <Err>{error}</Err>}
    </div>
  )
}
