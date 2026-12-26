import { useEffect, useState } from 'react'

/** Event facts for the NFC on-site page. Times are local (Shanghai). */

export const EVENT = {
  name: ['Cherry Studio × AMD', '端侧 AI 开发者开放日'],
  sub: '本地模型分享 · 锐龙 AI PC 上手',
  date: '2026-12-27',
  hours: '14:00–17:40',
  venue: '上海荟立方 SPACE 艺术中心（龙华店）1 号厅',
  address: '上海市徐汇区天钥桥路 1188 号 朵云轩艺术中心 A 座 1 楼',
  amapUrl: 'https://uri.amap.com/marker?poiid=B0FFGK1HNI&src=cherry-nfc',
  baiduUrl:
    'https://api.map.baidu.com/place/detail?uid=1d5220d537f1d6d74f5547da&output=html&src=webapp.cherrystudio.nfc',
  wifiSsid: 'TopSpeed5GCPE-5G-7337',
  wifiPassword: '1234567890',
  staffHint: '有问题，找佩戴工作牌的工作人员'
}

export interface AgendaItem {
  time: string
  title: string
  who?: string
}

export const AGENDA: AgendaItem[] = [
  { time: '13:30', title: '签到入场', who: '报姓名签到 · 领取开场礼包' },
  { time: '14:00', title: '开场', who: '' },
  { time: '14:05', title: 'AMD 主题分享', who: '昝仲阳 · 携手创新，共赢智能体 AI 新时代' },
  { time: '14:25', title: 'Cherry Studio 主题分享', who: 'Siin · Local Agent：Cherry Studio 的新玩法' },
  { time: '14:50', title: '特邀嘉宾分享', who: '高策 · Personal Agent 与本地模型结合的机会' },
  { time: '15:10', title: '全场大合照' },
  { time: '15:15', title: '茶歇', who: '自由交流 · 锐龙 AI PC 体验' },
  { time: '15:35', title: 'Cherry Studio 企业版分享', who: 'Yinsen · 本地模型在 Cherry Studio 企业版中的应用' },
  { time: '16:00', title: '特邀嘉宾分享', who: '延君晨 · 本地模型在企业的落地' },
  { time: '16:20', title: '茶歇', who: '补给交流 · 锐龙 AI PC 体验' },
  {
    time: '16:40',
    title: '圆桌对话',
    who: '本地模型的机遇与挑战\n高策 / 延君晨 / 胡学文 / Michael / 昝仲阳\n主持 王瑞馨（Cherry Studio Co-founder）'
  },
  { time: '17:35', title: '闭场' },
  { time: '17:40', title: '散场' }
]

/** The survey opens at this time on the event day, when the desk starts handing out the merch. Nothing mentions it before: stock is limited. */
export const SURVEY_OPENS = '17:35'

export const FAVORITES = ['主题分享', '企业版分享', '特邀嘉宾分享', '圆桌对话', '锐龙 AI PC 体验'] as const

export const toMinutes = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number)
  return h * 60 + m
}

const PRESHOW = '13:40'

/** The page runs on Beijing time (UTC+8) whatever zone the phone is set to: read the result with `getUTC*`. */
const beijing = (ms: number) => new Date(ms + 8 * 3600000)

/** `YYYY-MM-DD` in Beijing. */
const dateOf = (ms: number) => beijing(ms).toISOString().slice(0, 10)

/** `HH:MM` in Beijing. */
export const hhmm = (ms: number) => beijing(ms).toISOString().slice(11, 16)

// `?now=HH:MM` shifts the wall clock (still ticking) so the page can be rehearsed at any time.
// Off the event day the clock sits just before doors open.
const NOW_OFFSET = (() => {
  const today = dateOf(Date.now())
  const raw = new URLSearchParams(location.search).get('now') ?? (today === EVENT.date ? null : PRESHOW)
  if (!raw || !/^\d{1,2}:\d{2}$/.test(raw)) return 0
  return Date.parse(`${today}T00:00:00+08:00`) + toMinutes(raw) * 60000 - Date.now()
})()

/** Current wall-clock time in ms (honours `?now=HH:MM`), ticking every `every` ms. */
export function useNow(every = 1000) {
  const [now, setNow] = useState(() => Date.now() + NOW_OFFSET)
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now() + NOW_OFFSET), every)
    return () => clearInterval(timer)
  }, [every])
  return now
}

export type Phase =
  | { kind: 'before'; days: number }
  | { kind: 'day'; minutes: number; current: number; next: number }
  | { kind: 'after' }

/** Where we are relative to the event. `rehearsal` (a `?now=` URL) treats today as the event day. */
export function phaseAt(now: number, rehearsal: boolean): Phase {
  const diff = Math.round((Date.parse(EVENT.date) - Date.parse(dateOf(now))) / 86400000)
  if (!rehearsal && diff > 0) return { kind: 'before', days: diff }
  if (!rehearsal && diff < 0) return { kind: 'after' }
  const d = beijing(now)
  const minutes = d.getUTCHours() * 60 + d.getUTCMinutes() + d.getUTCSeconds() / 60
  let current = -1
  AGENDA.forEach((item, i) => {
    if (minutes >= toMinutes(item.time)) current = i
  })
  // 散场 counts as "now" for half an hour, then the day is over.
  if (current === AGENDA.length - 1 && minutes >= toMinutes(AGENDA[current].time) + 30) return { kind: 'after' }
  return { kind: 'day', minutes, current, next: current + 1 < AGENDA.length ? current + 1 : -1 }
}

export function surveyOpen(phase: Phase) {
  if (phase.kind === 'after') return true
  return phase.kind === 'day' && phase.minutes >= toMinutes(SURVEY_OPENS)
}
