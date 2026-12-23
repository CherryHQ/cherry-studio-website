import { type ReactNode, useEffect, useRef, useState } from 'react'

import { Led, Seg7 } from '../components/hardware'
import { Glass, KeyButton } from '../components/ui'
import { FONT_HAN, FONT_MONO, GREEN, SUB, YELLOW } from '../lib/tokens'
import { SECTION_NO } from './data'
import { duration, MEMORY, modelFor, type PatchPlay, type Play } from './play'
import { Bay, Chip, H2, Label } from './ui'

const DIM = '#b9b9b4'

function Panel({ done, tag, title, children }: { done: boolean; tag: string; title: string; children: ReactNode }) {
  return (
    <Glass style={{ padding: 16 }}>
      <div
        className="flex items-center"
        style={{ gap: 8, fontFamily: FONT_MONO, fontSize: 11, letterSpacing: '0.12em', color: '#9a9a95' }}>
        <Led on={done} color={GREEN} size={9} />
        {tag}
      </div>
      <h3 style={{ fontFamily: FONT_HAN, fontSize: 20, fontWeight: 800, lineHeight: 1.35, margin: '10px 0 8px' }}>
        {title}
      </h3>
      {children}
    </Glass>
  )
}

const P = ({ children }: { children: ReactNode }) => (
  <p style={{ fontSize: 14, lineHeight: 1.65, color: DIM, margin: 0 }}>{children}</p>
)

/** Go offline: the page notices, keeps running and counts the seconds. */
function Unplug({ best, onDone }: { best?: number; onDone: (seconds: number) => void }) {
  const [since, setSince] = useState<number | null>(() => (navigator.onLine ? null : Date.now()))
  const [now, setNow] = useState(() => Date.now())
  const seconds = since === null ? 0 : Math.max(0, Math.floor((now - since) / 1000))

  useEffect(() => {
    if (since !== null) {
      const back = () => {
        onDone(Math.max(best ?? 0, 1, Math.floor((Date.now() - since) / 1000)))
        setSince(null)
      }
      const timer = setInterval(() => setNow(Date.now()), 250)
      window.addEventListener('online', back)
      return () => {
        clearInterval(timer)
        window.removeEventListener('online', back)
      }
    }
    const gone = () => {
      setNow(Date.now())
      setSince(Date.now())
    }
    window.addEventListener('offline', gone)
    return () => window.removeEventListener('offline', gone)
  }, [since, best, onDone])

  if (since !== null)
    return (
      <Panel done tag="实验 1 · 断网中" title="网断了，这一页没停。">
        <div className="flex items-center" style={{ gap: 14, margin: '6px 0 12px' }} data-testid="offline-clock">
          <Seg7 text={String(seconds).padStart(3, '0')} height={52} color={YELLOW} />
          <span style={{ fontSize: 14, color: DIM }}>秒，没有网络</span>
        </div>
        <P>因为它已经在你手机里了。本地模型也一样：模型在电脑上，断网照样干活。看完可以把网络打开。</P>
      </Panel>
    )
  return (
    <Panel
      done={best !== undefined}
      tag="实验 1 · 断网"
      title={best === undefined ? '把手机的网断掉试试。' : `断网 ${duration(best)}，页面照常。`}>
      <P>
        {best === undefined
          ? '打开飞行模式，Wi-Fi 也关掉，然后回来看这里。'
          : '这个成绩会印在你的 AI 名片上。想再试一次，重新断网就行。'}
      </P>
    </Panel>
  )
}

/** Pick your memory, see which local model fits. */
function Fit({ memory, onPick }: { memory?: string; onPick: (memory: string) => void }) {
  const picked = MEMORY.find((m) => m.label === memory)
  return (
    <Panel done={Boolean(picked)} tag="实验 2 · 看内存" title="你的电脑能跑哪个模型？">
      <div className="flex flex-wrap" style={{ gap: 8, margin: '4px 0 0' }}>
        {MEMORY.map((m) => (
          <Chip key={m.label} on={m.label === memory} onClick={() => onPick(m.label)}>
            {m.label}
          </Chip>
        ))}
      </div>
      <div aria-live="polite">
        {picked ? (
          <div key={picked.label} className="ev-rise" style={{ marginTop: 16 }}>
            <div style={{ fontFamily: FONT_HAN, fontSize: 30, fontWeight: 900, lineHeight: 1.2, color: YELLOW }}>
              {picked.model || '先别急着装'}
            </div>
            <p style={{ fontSize: 14, lineHeight: 1.65, color: DIM, margin: '6px 0 0' }}>{picked.note}</p>
          </div>
        ) : (
          <p style={{ fontSize: 13, lineHeight: 1.65, color: DIM, margin: '14px 0 0' }}>
            不知道多大？Windows 按 Ctrl + Shift + Esc，看「性能 → 内存」；Mac 点左上角苹果图标，看「关于本机」。
          </p>
        )}
      </div>
    </Panel>
  )
}

const RACE_SECONDS = 5
/** Measured inside Cherry Studio, mean of three chat turns; see the caption under the race. */
const MODEL_RATE = 25
const CHARS_PER_TOKEN = 1.5
const MODEL_TEXT =
  '你好，我是跑在这台电脑里的模型。你现在看到的每个字，都是它自己算出来的，没有发给任何服务器。合同、病历、还没公开的方案，这些不方便上传的东西，可以放心交给我。我能帮你读文件、写周报、整理会议纪要，也能在飞机上、高铁里接着干活。没有排队，没有次数限制，也不用等网络。你点屏幕的时候，我已经写到这里了。要是你还在点，我就再多写一句：谢谢你今天来。'

/** Tap as fast as you can for five seconds while the model's text streams at its measured speed. */
function Race({ best, onDone }: { best?: number; onDone: (taps: number) => void }) {
  const [start, setStart] = useState<number | null>(null)
  const [taps, setTaps] = useState(0)
  const [elapsed, setElapsed] = useState(0)
  const count = useRef(0)
  const running = start !== null
  const finished = !running && elapsed >= RACE_SECONDS

  useEffect(() => {
    if (start === null) return
    let frame = 0
    const tick = () => {
      const t = (performance.now() - start) / 1000
      setElapsed(Math.min(RACE_SECONDS, t))
      if (t < RACE_SECONDS) {
        frame = requestAnimationFrame(tick)
      } else {
        setStart(null)
        onDone(Math.max(best ?? 0, count.current))
      }
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [start, best, onDone])

  const tap = () => {
    if (!running) {
      count.current = 0
      setElapsed(0)
      setStart(performance.now())
    }
    count.current += 1
    setTaps(count.current)
  }
  const tokens = Math.round(elapsed * MODEL_RATE)
  const ratio = finished ? tokens / Math.max(1, taps) : 0

  return (
    <Panel
      done={best !== undefined}
      tag="实验 3 · 手速"
      title={
        finished
          ? ratio > 1
            ? `它的速度是你的 ${ratio.toFixed(1)} 倍。`
            : '你赢了，这手速不一般。'
          : '5 秒，你点得过本地模型吗？'
      }>
      <div
        style={{
          borderRadius: 10,
          padding: '10px 12px',
          background: '#161615',
          boxShadow: 'inset 0 0 0 1px rgb(255 255 255 / 0.07)'
        }}>
        <div
          className="flex flex-col justify-end overflow-hidden"
          style={{ height: 110, fontSize: 14, lineHeight: '22px', color: '#e6e6e1' }}>
          <span>
            {elapsed > 0
              ? [...MODEL_TEXT].slice(0, Math.round(tokens * CHARS_PER_TOKEN)).join('')
              : '你点一下算一个 token，它同时开始写字。'}
          </span>
        </div>
      </div>
      <div className="flex items-baseline justify-between" style={{ margin: '14px 0', fontSize: 13, color: DIM }}>
        <span>
          你 <b style={{ fontFamily: FONT_MONO, fontSize: 24, color: '#f2f2f0' }}>{taps}</b> 下
        </span>
        <span style={{ fontFamily: FONT_MONO }}>
          {running ? `${(RACE_SECONDS - elapsed).toFixed(1)} s` : best !== undefined ? `最好 ${best} 下` : ''}
        </span>
        <span>
          模型 <b style={{ fontFamily: FONT_MONO, fontSize: 24, color: YELLOW }}>{tokens}</b> token
        </span>
      </div>
      {finished ? (
        <KeyButton
          onClick={() => {
            setElapsed(0)
            setTaps(0)
          }}>
          再来一次
        </KeyButton>
      ) : (
        <button
          type="button"
          onPointerDown={tap}
          onKeyDown={(e) => {
            if (!e.repeat && (e.key === 'Enter' || e.key === ' ')) tap()
          }}
          className="select-none transition-transform duration-[60ms] active:scale-[0.98]"
          style={{
            width: '100%',
            minHeight: 84,
            borderRadius: 14,
            border: 0,
            fontFamily: FONT_HAN,
            fontSize: 20,
            fontWeight: 800,
            color: '#151515',
            background: YELLOW,
            touchAction: 'manipulation',
            cursor: 'pointer'
          }}>
          {running ? '快点！' : '点这里开始'}
        </button>
      )}
      <p style={{ fontSize: 11, lineHeight: 1.6, color: '#8d8d88', margin: '12px 0 0' }}>
        模型速度取自实测：Cherry Studio 开发版，Qwen3.6 35B，锐龙 AI 9 HX 470，约 25
        token/秒。上面的文字按这个速度播放，1 个 token 按 1.5 个字算。
      </p>
    </Panel>
  )
}

/** Three things to play with, all computed on the phone. */
export default function Lab({ play, patch }: { play: Play; patch: PatchPlay }) {
  const done = [play.offline, play.memory, play.taps].filter((v) => v !== undefined).length
  return (
    <Bay id="lab" className="ph-no-capture">
      <Label index={SECTION_NO.lab} right={<span>{done} / 3</span>}>
        Lab · 动手试试
      </Label>
      <H2>三个小实验</H2>
      <p style={{ fontSize: 13, lineHeight: 1.6, color: SUB, margin: '0 0 16px' }}>
        全在你手机上运行，不联网也能玩。{modelFor(play.memory) || play.offline ? '结果会印到下面的 AI 名片上。' : ''}
      </p>
      <div className="flex flex-col" style={{ gap: 18 }}>
        <Unplug best={play.offline} onDone={(offline) => patch({ offline })} />
        <Fit memory={play.memory} onPick={(memory) => patch({ memory })} />
        <Race best={play.taps} onDone={(taps) => patch({ taps })} />
      </div>
    </Bay>
  )
}
