import { useEffect, useState } from 'react'

/** Event facts for the NFC on-site page. Times are local (Shanghai). */

/** Section numbers on the page. */
export const SECTION_NO = { perks: '05', survey: '06', rules: '07', privacy: '08' }

export const EVENT = {
  name: 'Cherry Studio × AMD 端侧 AI 开发者开放日',
  sub: '本地模型分享 · 锐龙 AI PC 上手',
  date: '2026-12-27',
  dateLabel: '2026.12.27 周日',
  hours: '14:00–17:40',
  venue: '上海荟立方 SPACE 艺术中心（龙华店）1 号厅',
  address: '上海市徐汇区天钥桥路 1188 号 A 座 1 楼',
  mapQuery: '上海荟立方SPACE艺术中心 龙华店',
  wifiSsid: 'TopSpeed5GCPE-5G-7337',
  wifiPassword: '1234567890',
  staffHint: '有问题，找佩戴工作牌的同学'
}

export interface AgendaItem {
  time: string
  title: string
  who?: string
}

export const AGENDA: AgendaItem[] = [
  { time: '13:30', title: '签到入场', who: '扫码签到 · 领取开场礼包' },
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
    title: '圆桌对话：本地模型的机遇与挑战',
    who: '高策 / 延君晨 / 胡学文 / 俞昊晟 / 昝仲阳 · 主持 王瑞馨（Cherry Studio Co-founder）'
  },
  { time: '17:35', title: '闭场', who: '填问卷，领礼品' },
  { time: '17:40', title: '散场' }
]

/** The survey opens at this time on the event day (and stays open afterwards). */
export const SURVEY_OPENS = '17:25'

/** Option values must match the survey table's select options exactly (Ops re-validates them). */
export const FAVORITES = ['主题分享', '企业版分享', '特邀嘉宾分享', '圆桌对话', '锐龙 AI PC 体验'] as const
export const TRY_LOCAL = ['会', '可能', '暂时不会'] as const

export const toMinutes = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number)
  return h * 60 + m
}

const PRESHOW = '13:40'

// `?now=HH:MM` shifts the wall clock (still ticking) so the page can be rehearsed at any time.
// Off the event day the clock sits just before doors open.
const NOW_OFFSET = (() => {
  const today = new Date()
  const isEventDay =
    `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}` ===
    EVENT.date
  const raw = new URLSearchParams(location.search).get('now') ?? (isEventDay ? null : PRESHOW)
  const match = raw?.match(/^(\d{1,2}):(\d{2})$/)
  if (!match) return 0
  const target = new Date()
  target.setHours(Number(match[1]), Number(match[2]), 0, 0)
  return target.getTime() - Date.now()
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
  const d = new Date(now)
  const today = Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())
  const [y, mo, da] = EVENT.date.split('-').map(Number)
  const eventDay = Date.UTC(y, mo - 1, da)
  const diff = Math.round((eventDay - today) / 86400000)
  if (!rehearsal && diff > 0) return { kind: 'before', days: diff }
  if (!rehearsal && diff < 0) return { kind: 'after' }
  const minutes = d.getHours() * 60 + d.getMinutes() + d.getSeconds() / 60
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
