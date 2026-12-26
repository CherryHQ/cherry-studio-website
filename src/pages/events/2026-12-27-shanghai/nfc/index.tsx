import { useEffect, useState } from 'react'

import { DotText } from '../components/DotTitle'
import { Seg7 } from '../components/hardware'
import { EventKeyframes, useWidth } from '../components/ui'
import { INK, YELLOW } from '../lib/tokens'
import { AGENDA, EVENT, hhmm, phaseAt, surveyOpen, toMinutes, useNow } from './data'
import Games from './Games'
import { Matrix, morph, move, ripple, rnd, useClock } from './matrix'
import { cloud, phone, wifi } from './pictures'
import { usePlay } from './play'
import { F_NO } from './questions'
import Redeem from './Redeem'
import Survey from './Survey'
import { type Channel, Unit } from './Unit'
import { HEAVY, Head, PRIMARY, SECONDARY, Sub, Title } from './ui'

const params = new URLSearchParams(location.search)
const REHEARSAL = params.has('now')
/** `?survey` opens the survey ahead of time, to try it out. */
const EARLY = params.has('survey')

type ChannelId = 'now' | 'agenda' | 'wifi' | 'play' | 'survey'
const CHANNELS: { id: ChannelId; label: string }[] = [
  { id: 'now', label: '现场' },
  { id: 'agenda', label: '议程' },
  { id: 'wifi', label: 'Wi-Fi' },
  { id: 'play', label: '玩一下' },
  { id: 'survey', label: '问卷' }
]

const COLS = 82
const ROWS = 40
const LOOP = 11_000
const MAP_BTN = `${SECONDARY} !min-h-[44px] !rounded-[13px] !px-2 !text-[15px]`

/** 从云端，到指尖: the cloud rains, lets go of everything, and becomes the phone that was just tapped. */
function Story() {
  const t = useClock(6000) % LOOP
  const sky = move(cloud(), 11 + Math.round(2 * Math.sin(t / 700)), 1)
  const hand = move(phone(), 29, 1)
  const run = (from: number, to: number) => Math.min(1, Math.max(0, (t - from) / (to - from)))
  const rain = Array.from({ length: 26 }, (_, i) => ({
    x: Math.round(17 + rnd(i) * 46),
    y: Math.round(32 + ((t / 60 + rnd(i + 90) * 9) % 9)),
    c: i % 4 ? undefined : YELLOW,
    a: 0.8
  })).filter(() => t > 300 && t < 2400)
  const rings = [4300, 5500, 6700, 7900]
    .flatMap((at) => ripple(40, 20, run(at, at + 1700), 48, COLS, ROWS))
    .filter((d) => d.x < 28 || d.x > 52)
  const picture = t < 9400 ? morph(sky, hand, run(2300, 4200)) : morph(hand, sky, run(9400, 11_000))
  return <Matrix cols={COLS} rows={ROWS} dots={[...rings, ...rain, ...picture]} />
}

function Now({ now, onAgenda }: { now: number; onAgenda: () => void }) {
  const [box, width] = useWidth<HTMLDivElement>()
  const phase = phaseAt(now, REHEARSAL)
  let label: string
  let main: string
  let next = ''
  if (phase.kind === 'before') {
    label = `还有 ${phase.days} 天`
    main = '周日 13:30 开始签到'
  } else if (phase.kind === 'after') {
    label = '已散场'
    main = '谢谢你来，下次见'
  } else if (phase.current < 0) {
    label = `还有 ${Math.ceil(toMinutes(AGENDA[0].time) - phase.minutes)} 分钟`
    main = `${AGENDA[0].time} 开始签到`
  } else {
    const item = phase.next >= 0 ? AGENDA[phase.next] : undefined
    label = '正在进行'
    main = AGENDA[phase.current].title
    if (item)
      next = `${Math.max(1, Math.ceil(toMinutes(item.time) - phase.minutes))} 分钟后，${item.time} ${item.title}`
  }
  return (
    <>
      <Head left="CHERRY STUDIO × AMD" right={<span className="max-[359px]:hidden">12.27 · SHANGHAI</span>} />
      <div ref={box} className="mt-3">
        {width > 0 && <DotText text="LOCAL AI, RUN WILD." pitch={width / 113} />}
      </div>
      <h1 className={`m-0 mt-5 text-[length:calc((min(100vw,430px)-66px)/6.05)] leading-[1.16] ${HEAVY}`}>
        <span className="block">
          端侧 <span className="text-[#ffd400]">AI</span>
        </span>
        <span className="block whitespace-nowrap">开发者开放日</span>
      </h1>
      <Sub className="mt-2.5">从云端，到指尖。{EVENT.hours}</Sub>
      <button
        type="button"
        onClick={onAgenda}
        className="mt-5 block w-full cursor-pointer rounded-[16px] border-0 bg-[#ffd400] px-4 py-3 text-left text-[#151514] [-webkit-tap-highlight-color:transparent]">
        <span className="block text-[13px] font-semibold">{label}</span>
        <span className={`mt-0.5 block text-[21px] leading-[1.3] ${HEAVY}`}>{main}</span>
      </button>
      {next && <Sub className="mt-3 text-[14px]">{next}</Sub>}
      <div className="flex flex-1 items-end pt-5">
        <Story />
      </div>
    </>
  )
}

function Venue() {
  return (
    <section aria-label="场地" className="mt-2 border-b border-white/10 pb-3">
      <div className={`text-[15px] leading-[1.4] ${HEAVY}`}>{EVENT.venue}</div>
      <p className="m-0 mt-0.5 text-[13px] leading-[1.5] text-[#b4b4ac]">{EVENT.address}</p>
      <div className="mt-2.5 grid grid-cols-2 gap-2">
        <a href={EVENT.amapUrl} target="_blank" rel="noreferrer" className={MAP_BTN}>
          高德地图
        </a>
        <a href={EVENT.baiduUrl} target="_blank" rel="noreferrer" className={MAP_BTN}>
          百度地图
        </a>
      </div>
      <p className="m-0 mt-1.5 text-[12px] leading-[1.5] text-[#8a8a83]">
        地图定位为朵云轩艺术中心；高德可能显示 1180 号，同一园区。
      </p>
    </section>
  )
}

function Agenda({ now }: { now: number }) {
  const phase = phaseAt(now, REHEARSAL)
  const current = phase.kind === 'day' ? phase.current : phase.kind === 'after' ? AGENDA.length : -1
  return (
    <>
      <Head left="今日议程" right="13:30 – 17:40" />
      <Venue />
      <ol className="m-0 mt-2 list-none p-0">
        {AGENDA.map((item, i) => {
          const live = i === current
          return (
            <li
              key={item.time}
              className={`flex gap-4 py-[9px] ${
                live
                  ? '-mx-2.5 my-1 rounded-[14px] bg-[#ffd400] px-2.5 text-[#151514]'
                  : i < current
                    ? 'opacity-40'
                    : ''
              }`}>
              <span className="shrink-0 pt-1">
                <Seg7 text={item.time} height={19} color={live ? INK : YELLOW} />
              </span>
              <span className="min-w-0">
                <span className={`block text-[18px] leading-[1.4] ${HEAVY}`}>{item.title}</span>
                {item.who && (
                  <span
                    className={`mt-0.5 block text-[13px] leading-[1.55] whitespace-pre-line ${live ? '' : 'text-[#b4b4ac]'}`}>
                    {item.who}
                  </span>
                )}
              </span>
            </li>
          )
        })}
      </ol>
    </>
  )
}

function CopyLine({ label, value }: { label: string; value: string }) {
  const [copied, setCopied] = useState(false)
  return (
    <div className="flex items-center gap-3">
      <div className="min-w-0 flex-1">
        <div className="text-[13px] text-[#b4b4ac]">{label}</div>
        <div className="mt-0.5 font-['JetBrains_Mono_Variable',ui-monospace,monospace] text-[18px] leading-[1.4] font-bold break-all">
          {value}
        </div>
      </div>
      <button
        type="button"
        onClick={() => {
          void navigator.clipboard?.writeText(value).then(() => {
            setCopied(true)
            setTimeout(() => setCopied(false), 1500)
          })
        }}
        className={`${PRIMARY} !min-h-[44px] !w-[84px] shrink-0 !rounded-[13px] !px-0 !text-[15px]`}>
        {copied ? '已复制' : '复制'}
      </button>
    </div>
  )
}

function Signal() {
  const level = Math.min(3, Math.floor((useClock(3000) % 3600) / 500))
  return <Matrix cols={COLS} rows={36} dots={move(wifi(level), 18, 1)} />
}

function Wifi() {
  return (
    <>
      <Head left="现场网络" />
      <div className="mt-3">
        <Signal />
      </div>
      <Title className="mt-4">
        连上现场 <span className="text-[#ffd400]">Wi-Fi</span>
      </Title>
      <div className="mt-4 flex flex-col gap-4">
        <CopyLine label="网络" value={EVENT.wifiSsid} />
        <CopyLine label="密码" value={EVENT.wifiPassword} />
      </div>
      <Sub className="mt-5">{EVENT.staffHint}</Sub>
    </>
  )
}

/** `#card` and `#lab` are links from earlier versions of this page. */
const FROM_HASH: Record<string, ChannelId> = {
  agenda: 'agenda',
  wifi: 'wifi',
  play: 'play',
  card: 'play',
  lab: 'play',
  survey: 'survey'
}

/** `/events/2026-12-27-shanghai/nfc`: the on-site page behind the NFC fridge magnets. */
export default function NfcPage() {
  const now = useNow(1000)
  const [play, patch] = usePlay()
  const phase = phaseAt(now, REHEARSAL)
  const open = EARLY || surveyOpen(phase)
  const [current, setCurrent] = useState<ChannelId>(
    () => FROM_HASH[location.hash.slice(1)] ?? (EARLY || (play.sentAt && !play.redeemedAt) ? 'survey' : 'now')
  )

  // The redeem page is a history entry, so the phone's own back gesture leaves it. Someone at the merch desk who taps the
  // magnet again starts on it.
  const [redeeming, setRedeeming] = useState(() => Boolean(history.state?.redeem || (play.sentAt && !play.redeemedAt)))
  useEffect(() => {
    const sync = (e: PopStateEvent) => setRedeeming(Boolean(e.state?.redeem))
    window.addEventListener('popstate', sync)
    return () => window.removeEventListener('popstate', sync)
  }, [])
  const collect = () => {
    history.pushState({ redeem: true }, '')
    setRedeeming(true)
  }
  const leave = () => {
    setCurrent('survey')
    if (history.state?.redeem) history.back()
    else setRedeeming(false)
  }

  useEffect(() => {
    document.title = '12.27 现场 · Cherry Studio × AMD'
  }, [])

  const switchTo = (id: ChannelId) => {
    setCurrent(id)
    window.scrollTo(0, 0)
  }
  const channels: Channel[] = CHANNELS.map((c) => ({
    ...c,
    light: c.id === 'survey' && !play.redeemedAt && (open || Boolean(play.sentAt))
  }))

  const collecting = play.sentAt && redeeming

  return (
    <>
      <EventKeyframes />
      {play.sentAt && collecting && (
        <Redeem
          no={play.answers[F_NO]}
          sentAt={play.sentAt}
          redeemedAt={play.redeemedAt}
          onRedeem={() => patch({ redeemedAt: Date.now() })}
          onClose={leave}
        />
      )}
      <div className={collecting ? 'hidden' : undefined}>
        <Unit
          clock={phase.kind === 'day' ? hhmm(now) : '12.27'}
          channels={channels}
          current={current}
          onSwitch={(id) => switchTo(id as ChannelId)}>
          {current === 'now' && <Now now={now} onAgenda={() => switchTo('agenda')} />}
          {current === 'agenda' && <Agenda now={now} />}
          {current === 'wifi' && <Wifi />}
          {/* Stays mounted, so a finished name card is still there after a look at the agenda. */}
          <div className={current === 'play' ? 'contents' : 'hidden'}>
            <Games play={play} patch={patch} openCard={location.hash === '#card'} />
          </div>
          {current === 'survey' && <Survey play={play} patch={patch} open={open} phase={phase} onCollect={collect} />}
        </Unit>
      </div>
    </>
  )
}
