import { useEffect, useRef, useState } from 'react'

import Card from './Card'
import { type Dot, Matrix, move } from './matrix'
import { cardIcon, chipIcon, stick, tapIcon } from './pictures'
import { MEMORY, modelFor, type PatchPlay, type Play } from './play'
import { HEAVY, Head, Option, PRIMARY, Sub, Title } from './ui'

/** Pick your memory, see which local model fits. */
function Fit({ memory, onPick }: { memory?: string; onPick: (memory: string) => void }) {
  const at = MEMORY.findIndex((m) => m.label === memory)
  const picked = MEMORY[at]
  return (
    <>
      <div className="mt-3">
        <Matrix cols={82} rows={28} dots={move(stick(at < 0 ? 0 : 2 * (at + 1)), 10, 5)} />
      </div>
      <Title className="mt-4">
        你的电脑，
        <span className="block">
          能跑<span className="text-[#ffd400]">哪个模型？</span>
        </span>
      </Title>
      <div className="mt-4 grid grid-cols-2 gap-2.5">
        {MEMORY.map((m) => (
          <Option
            key={m.label}
            on={m.label === memory}
            onClick={() => onPick(m.label)}
            className="min-h-[56px] !px-2 text-[17px] whitespace-nowrap">
            {m.label}
          </Option>
        ))}
      </div>
      <div aria-live="polite" className="mt-6">
        {picked ? (
          <div key={picked.label} className="ev-rise">
            <div className={`text-[40px] leading-[1.2] text-[#ffd400] ${HEAVY}`}>{picked.model || '先别急着装'}</div>
            <Sub className="mt-1.5">{picked.note}</Sub>
          </div>
        ) : (
          <Sub className="text-[14px]">
            不知道多大？Windows 按 Ctrl + Shift + Esc，在「性能」里看「内存」；Mac 点左上角苹果图标，看「关于本机」。
          </Sub>
        )}
      </div>
    </>
  )
}

const RACE_SECONDS = 5
const REPLAY_COOLDOWN_MS = 2000
const TITLE = (
  <>
    5 秒，你点得过
    <span className="block text-[#ffd400]">本地模型吗？</span>
  </>
)
/** Measured inside Cherry Studio, mean of three chat turns; see the caption under the race. */
const MODEL_RATE = 25
const CHARS_PER_TOKEN = 1.5
const MODEL_TEXT =
  '你好，我是本地模型，平时住在锐龙 AI PC 里。这段话是提前写好的，出字的快慢按我在电脑上的实测速度来。合同、病历、还没公开的方案，这些不方便上传的东西，可以在电脑上交给我，不用发给任何服务器。我能帮你读文件、写周报、整理会议纪要，在飞机上、高铁里也能接着干活。想看我真的跑起来，去现场的 AI PC 体验区试试。要是你还在点，我就再多写一句：谢谢你今天来。'

/** Tap as fast as you can for five seconds while the model's text streams at its measured speed. */
function Race({ best, onDone }: { best?: number; onDone: (taps: number) => void }) {
  const [start, setStart] = useState<number | null>(null)
  const [taps, setTaps] = useState(0)
  const [elapsed, setElapsed] = useState(0)
  const [ready, setReady] = useState(false)
  const count = useRef(0)
  const onDoneRef = useRef(onDone)
  const bestRef = useRef(best)
  const running = start !== null
  const finished = !running && elapsed >= RACE_SECONDS

  useEffect(() => {
    onDoneRef.current = onDone
    bestRef.current = best
  }, [onDone, best])

  useEffect(() => {
    if (!finished) return
    const timer = setTimeout(() => setReady(true), REPLAY_COOLDOWN_MS)
    return () => clearTimeout(timer)
  }, [finished])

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
        setReady(false)
        onDoneRef.current(Math.max(bestRef.current ?? 0, count.current))
      }
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [start])

  const tap = () => {
    const now = performance.now()
    if (!running) {
      count.current = 0
      setElapsed(0)
      setStart(now)
    } else if (start !== null && now - start >= RACE_SECONDS * 1000) {
      return
    }
    count.current += 1
    setTaps(count.current)
  }
  const tokens = Math.round(elapsed * MODEL_RATE)
  const written = [...MODEL_TEXT].slice(0, Math.round(tokens * CHARS_PER_TOKEN)).join('')
  const ratio = finished ? tokens / Math.max(1, taps) : 0

  return (
    <>
      <Title className="mt-3">
        {finished
          ? ratio > 1
            ? `它的速度是你的 ${ratio < 10 ? ratio.toFixed(1) : Math.round(ratio)} 倍`
            : '你赢了，这手速不一般'
          : TITLE}
      </Title>
      <Sub className="mt-1.5">你点一下算一个 token，它同时在下面写字。</Sub>
      <div className="mt-4 flex items-end justify-between text-[14px] text-[#b4b4ac]">
        <span>
          你 <b className={`text-[38px] leading-none text-white ${HEAVY}`}>{taps}</b> 下
        </span>
        <span className="pb-1 tabular-nums">
          {running ? `${(RACE_SECONDS - elapsed).toFixed(1)} 秒` : best !== undefined ? `最好 ${best} 下` : ''}
        </span>
        <span>
          模型 <b className={`text-[38px] leading-none text-[#ffd400] ${HEAVY}`}>{tokens}</b> token
        </span>
      </div>
      <div className="mt-4">
        {finished ? (
          <button
            key={ready ? 'again' : 'cooldown'}
            type="button"
            disabled={!ready}
            className={`${PRIMARY} !min-h-[96px] touch-manipulation select-none !rounded-[20px] !text-[24px]`}
            onClick={() => {
              if (!ready) return
              setReady(false)
              count.current = 0
              setElapsed(0)
              setTaps(0)
            }}>
            {ready ? '再来一次' : '先看看成绩…'}
          </button>
        ) : (
          <button
            type="button"
            onPointerDown={tap}
            onKeyDown={(e) => {
              if (!e.repeat && (e.key === 'Enter' || e.key === ' ')) tap()
            }}
            className={`${PRIMARY} !min-h-[96px] touch-manipulation select-none !rounded-[20px] !text-[24px]`}>
            {running ? '快点！' : '点这里开始'}
          </button>
        )}
      </div>
      {/* The whole text is there, unlit, from the start; the model lights it up at its measured speed. */}
      <p className="m-0 mt-5 text-[15px] leading-[1.65] text-[#3b3b38]">
        <span className="text-white">{written}</span>
        {MODEL_TEXT.slice(written.length)}
      </p>
      <Sub className="mt-4 text-[12px] text-[#8a8a83]">
        模型不在你手机上跑。速度取自电脑实测：Cherry Studio 开发版，Qwen3.6 35B，锐龙 AI 9 HX 470，约 25
        token/秒。上面的文字按这个速度亮起，1 个 token 按 1.5 个字算。
      </Sub>
    </>
  )
}

function MenuRow({ icon, title, note, onClick }: { icon: Dot[]; title: string; note: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full cursor-pointer items-center gap-4 border-0 bg-transparent p-0 text-left text-white [-webkit-tap-highlight-color:transparent]">
      <Matrix cols={28} rows={28} dots={move(icon, 2, 2)} className="w-[92px] shrink-0" />
      <span className="min-w-0">
        <span className={`block text-[length:min(23px,5.6vw)] leading-[1.3] ${HEAVY}`}>{title}</span>
        <span className="mt-1 block text-[14px] leading-[1.5] text-[#b4b4ac]">{note}</span>
      </span>
    </button>
  )
}

/** A menu of three; each opens on the whole screen. */
export default function Games({ play, patch, openCard }: { play: Play; patch: PatchPlay; openCard: boolean }) {
  const [view, setView] = useState<'menu' | 'fit' | 'race' | 'card'>(openCard ? 'card' : 'menu')
  const go = (next: typeof view) => {
    setView(next)
    window.scrollTo(0, 0)
  }
  const model = modelFor(play.memory)
  return (
    <div className="ph-no-capture flex flex-1 flex-col">
      {view === 'menu' ? (
        <>
          <Head left="玩一下" right="LOCAL AI, RUN WILD." />
          <Title className="mt-3">
            等下一场，<span className="text-[#ffd400]">先玩会儿</span>
          </Title>
          <div className="flex flex-1 flex-col justify-evenly gap-6 pt-6">
            <MenuRow
              icon={chipIcon()}
              title="看看能跑哪个模型"
              note={model ? `${play.memory}，${model}` : '选内存大小，马上知道'}
              onClick={() => go('fit')}
            />
            <MenuRow
              icon={tapIcon()}
              title="和本地模型比手速"
              note={play.taps === undefined ? '5 秒，看谁快' : `最好 ${play.taps} 下，再来一次？`}
              onClick={() => go('race')}
            />
            <MenuRow
              icon={cardIcon()}
              title="做一张本地 AI 名片"
              note="填个名字，存图发朋友圈"
              onClick={() => go('card')}
            />
          </div>
        </>
      ) : (
        <Head left="返回" onBack={() => go('menu')} />
      )}
      {view === 'fit' && <Fit memory={play.memory} onPick={(memory) => patch({ memory })} />}
      {view === 'race' && <Race best={play.taps} onDone={(taps) => patch({ taps })} />}
      {/* Stays mounted, so a finished card survives going back to the menu. */}
      <div className={view === 'card' ? 'contents' : 'hidden'}>
        <Card play={play} />
      </div>
    </div>
  )
}
