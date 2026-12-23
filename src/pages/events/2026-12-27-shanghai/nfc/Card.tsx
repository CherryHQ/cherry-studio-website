import { type ReactNode, useRef, useState } from 'react'

import { DotTitle } from '../components/DotTitle'
import { Etch, Led, lightTheme, Plate, Screen, ScreenHeader } from '../components/hardware'
import { Lockup } from '../components/logos'
import { KeyButton } from '../components/ui'
import { capturePoster, download, toDataUrl } from '../lib/capture'
import {
  CORAL,
  FAINT,
  FONT_DISPLAY,
  FONT_HAN,
  FONT_MONO,
  GREEN,
  INK,
  POSTER_FONT_VARS,
  SUB,
  YELLOW
} from '../lib/tokens'
import { SECTION_NO } from './data'
import { duration, modelFor, type PatchPlay, type Play } from './play'
import { F_WISH } from './questions'
import { Bay, Chip, FIELD, H2, Label } from './ui'

const W = 1080
const H = 1440
const PAD = 72
const ALU = lightTheme(YELLOW)
const ROLES = ['开发者', '产品', '设计', '学生', '创业者', '其他']
const WISHES = ['写周报', '整理会议纪要', '读完论文', '写代码', '管好私人资料']
const NAME_MAX = 10
const WISH_MAX = 20

/** Approximate rendered width (Latin ≈ 0.62 em, everything else 1 em). */
const textWidth = (text: string, size: number) =>
  Math.ceil([...text].reduce((w, ch) => w + (/[\x20-\x7e]/.test(ch) ? size * 0.62 : size), 0))

/** Two animation frames: enough for React to commit and the browser to lay out the card. */
const nextPaint = () => new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())))

interface CardData {
  name: string
  role: string
  wish: string
  serial: string
  /** Lab results, e.g. 「32 GB · Qwen3.5 9B」. */
  badges: string[]
}

/** The 1080 × 1440 card that gets rasterised. Pure layout, drawn still. */
function CardFace({ name, role, wish, serial, badges }: CardData) {
  const inner = W - PAD * 2
  const nameSize = Math.min(168, Math.floor((inner * 168) / Math.max(1, textWidth(name, 168))))
  const wishLine = `${wish}。`
  const wishSize = Math.min(76, Math.floor((inner * 76) / Math.max(1, textWidth(wishLine, 76))))
  return (
    <div style={POSTER_FONT_VARS}>
      <Plate theme={ALU} w={W} h={H}>
        <div className="flex flex-col" style={{ position: 'absolute', inset: PAD, gap: 0 }}>
          <div className="flex items-center justify-between">
            <div className="flex flex-col" style={{ gap: 8 }}>
              <span style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 52, lineHeight: 1, color: INK }}>
                CS-01
              </span>
              <Etch size={20}>Local AI Card · 本地 AI 名片</Etch>
            </div>
            <div className="flex items-center" style={{ gap: 22 }}>
              <div className="flex" style={{ gap: 12 }}>
                <Led on color={YELLOW} size={20} />
                <Led on color={GREEN} size={20} />
                <Led on={false} color="#000" size={20} />
              </div>
              <span
                style={{
                  fontFamily: FONT_MONO,
                  fontWeight: 700,
                  fontSize: 26,
                  letterSpacing: '0.14em',
                  color: YELLOW,
                  padding: '12px 18px',
                  borderRadius: 10,
                  background: 'linear-gradient(180deg, #2a2a28 0%, #121211 100%)',
                  boxShadow: 'inset 0 1px 0 rgb(255 255 255 / 0.16), 0 0 0 2px #000'
                }}>
                No. {serial}
              </span>
            </div>
          </div>

          <Screen theme={ALU} style={{ marginTop: 44, padding: '34px 44px 40px' }}>
            <ScreenHeader left="LOCAL AI UNIT · ONLINE" right="12.27 · SH" size={20} />
            <div style={{ marginTop: 34 }}>
              <DotTitle width={inner - 88} split still />
            </div>
          </Screen>

          <div className="flex flex-1 flex-col justify-center" style={{ gap: 72, paddingBottom: 24 }}>
            <div>
              <Etch size={20}>Name · 名字</Etch>
              <div
                style={{
                  fontFamily: FONT_HAN,
                  fontWeight: 900,
                  fontSize: nameSize,
                  lineHeight: 1.1,
                  color: INK,
                  margin: '14px 0 22px',
                  whiteSpace: 'nowrap'
                }}>
                {name}
              </div>
              <div className="flex flex-wrap items-center" style={{ gap: 16 }}>
                <Pill>{role}</Pill>
                {badges.map((b) => (
                  <Pill key={b} light>
                    {b}
                  </Pill>
                ))}
              </div>
            </div>

            <div>
              <Etch size={20}>Wish · 我最想让本地 AI 帮我</Etch>
              <div
                style={{
                  fontFamily: FONT_HAN,
                  fontWeight: 900,
                  fontSize: wishSize,
                  lineHeight: 1.2,
                  color: CORAL,
                  marginTop: 14,
                  whiteSpace: 'nowrap'
                }}>
                {wishLine}
              </div>
            </div>
          </div>

          <div
            className="flex items-end justify-between"
            style={{ paddingTop: 30, borderTop: '2px solid rgb(0 0 0 / 0.12)' }}>
            <div className="flex flex-col" style={{ gap: 10 }}>
              <Etch size={18}>12.27 · 上海 · Cherry Studio × AMD</Etch>
              <Etch size={16} style={{ color: FAINT }}>
                端侧 AI 开发者开放日
              </Etch>
            </div>
            <Lockup height={39} />
          </div>
        </div>
      </Plate>
    </div>
  )
}

function Pill({ children, light }: { children: ReactNode; light?: boolean }) {
  return (
    <span
      className="inline-flex items-center"
      style={{
        gap: 12,
        padding: '12px 26px',
        borderRadius: 99,
        fontFamily: FONT_HAN,
        fontSize: 30,
        fontWeight: 800,
        whiteSpace: 'nowrap',
        color: light ? INK : YELLOW,
        background: light ? 'rgb(255 255 255 / 0.6)' : 'linear-gradient(180deg, #2c2c2a, #121211)',
        boxShadow: light ? '0 0 0 2px rgb(0 0 0 / 0.35)' : '0 0 0 2px #000'
      }}>
      {children}
    </span>
  )
}

function Chips({ options, value, onPick }: { options: string[]; value: string; onPick: (v: string) => void }) {
  return (
    <div className="flex flex-wrap" style={{ gap: 8 }}>
      {options.map((o) => (
        <Chip key={o} on={o === value} onClick={() => onPick(o)}>
          {o}
        </Chip>
      ))}
    </div>
  )
}

/** 「我的本地 AI 名片」: fill three things, get a PNG to long-press-save (WeChat) or download. */
export default function Card({ play, patch }: { play: Play; patch: PatchPlay }) {
  const [name, setName] = useState('')
  const [role, setRole] = useState('开发者')
  const [otherRole, setOtherRole] = useState('')
  const [wishChip, setWishChip] = useState(WISHES[0])
  const [wishText, setWishText] = useState('')
  const [wishChosen, setWishChosen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState<{ src: string; blob: Blob } | null>(null)
  const [face, setFace] = useState<CardData | null>(null)
  const [serial] = useState(() => `0${String(1 + Math.floor(Math.random() * 99)).padStart(2, '0')}`)
  const node = useRef<HTMLDivElement>(null)

  const wish = wishText.trim() || wishChip
  const model = modelFor(play.memory)
  const badges = [model && `${play.memory} · ${model}`, play.offline && `断网 ${duration(play.offline)}`].filter(
    (b): b is string => Boolean(b)
  )
  const roleLabel = role === '其他' ? otherRole.trim() || '其他' : role

  const generate = async () => {
    if (!name.trim()) return setError('先写上名字')
    setError('')
    setBusy(true)
    setFace({ name: name.trim(), role: roleLabel, wish, serial, badges })
    try {
      await nextPaint()
      if (!node.current) throw new Error('名片未渲染')
      const blob = await capturePoster(node.current, W, H)
      setResult({ src: await toDataUrl(blob), blob })
      // The untouched default is not an answer to the survey's question.
      if ((wishChosen || wishText.trim()) && !play.answers[F_WISH])
        patch({ answers: { ...play.answers, [F_WISH]: wish } })
      requestAnimationFrame(() =>
        document.getElementById('card')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      )
    } catch (err) {
      if (!navigator.onLine) setError('手机还断着网，名片字体没加载完。连上网再点一次。')
      else setError(err instanceof Error ? err.message : '生成失败，请重试')
    } finally {
      setFace(null)
      setBusy(false)
    }
  }

  return (
    <Bay id="card" className="ph-no-capture">
      <Label index={SECTION_NO.card} right={<span style={{ color: FAINT }}>1080 × 1440</span>}>
        Card · 本地 AI 名片
      </Label>
      {result ? (
        <>
          <H2>你的名片好了</H2>
          <p style={{ fontSize: 13, color: SUB, margin: '0 0 12px' }}>长按图片保存，或点下载。</p>
          <img
            src={result.src}
            alt={`${name} 的本地 AI 名片`}
            style={{
              display: 'block',
              width: '100%',
              borderRadius: 14,
              boxShadow: '0 0 0 1px rgb(0 0 0 / 0.15), 0 12px 28px -12px rgb(0 0 0 / 0.5)'
            }}
          />
          <div className="flex" style={{ gap: 10, marginTop: 14 }}>
            <KeyButton onClick={() => download(result.blob, `本地AI名片-${name.trim() || 'CS01'}.png`)}>
              下载 ⏎
            </KeyButton>
            <KeyButton tone="alu" onClick={() => setResult(null)} style={{ width: 120 }}>
              重新编辑
            </KeyButton>
          </div>
        </>
      ) : (
        <>
          <H2>生成我的本地 AI 名片</H2>
          <p style={{ fontSize: 13, color: SUB, lineHeight: 1.6, margin: '0 0 16px' }}>
            填好名字，存图发朋友圈。{badges.length > 0 && `会印上你的实验结果：${badges.join('，')}。`}
          </p>
          <div className="flex flex-col" style={{ gap: 16 }}>
            <label className="flex flex-col" style={{ gap: 8, fontSize: 14, fontWeight: 700 }}>
              名字
              <input
                aria-label="名字"
                style={FIELD}
                maxLength={NAME_MAX}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="印在名片上的名字"
              />
            </label>
            <div className="flex flex-col" style={{ gap: 8 }}>
              <span style={{ fontSize: 14, fontWeight: 700 }}>身份</span>
              <Chips options={ROLES} value={role} onPick={setRole} />
              {role === '其他' && (
                <input
                  aria-label="其他身份"
                  style={FIELD}
                  maxLength={8}
                  value={otherRole}
                  onChange={(e) => setOtherRole(e.target.value)}
                  placeholder="比如：独立开发者"
                />
              )}
            </div>
            <div className="flex flex-col" style={{ gap: 8 }}>
              <span style={{ fontSize: 14, fontWeight: 700 }}>我最想让本地 AI 帮我…</span>
              <Chips
                options={WISHES}
                value={wishText.trim() ? '' : wishChip}
                onPick={(v) => {
                  setWishChip(v)
                  setWishChosen(true)
                  setWishText('')
                }}
              />
              <input
                aria-label="自定义心愿"
                style={FIELD}
                maxLength={WISH_MAX}
                value={wishText}
                onChange={(e) => setWishText(e.target.value)}
                placeholder={`或者自己写（≤ ${WISH_MAX} 字）`}
              />
            </div>
          </div>
          {error && (
            <p
              role="alert"
              className="ev-shake"
              style={{ fontSize: 13, color: CORAL, fontWeight: 700, margin: '12px 0 0' }}>
              {error}
            </p>
          )}
          <KeyButton onClick={() => void generate()} disabled={busy} style={{ marginTop: 16 }}>
            {busy ? '生成中…' : '生成名片 ⏎'}
          </KeyButton>
        </>
      )}
      {face && (
        <div aria-hidden="true" style={{ position: 'fixed', left: -20000, top: 0, pointerEvents: 'none' }}>
          <div ref={node} style={{ width: W, height: H }}>
            <CardFace {...face} />
          </div>
        </div>
      )}
    </Bay>
  )
}
