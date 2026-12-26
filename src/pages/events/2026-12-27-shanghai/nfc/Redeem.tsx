import { useEffect, useState } from 'react'

import { Screw, Seg7 } from '../components/hardware'
import { GREEN, YELLOW } from '../lib/tokens'
import { type Inks, Matrix, move } from './matrix'
import { gift } from './pictures'
import { METAL, SEAT } from './Unit'
import { HEAVY, Head } from './ui'

const hhmm = (ms: number) => new Date(ms).toTimeString().slice(0, 5)

/** The screen's colour is the status, readable across the desk: green to hand over, yellow to confirm, dark once used. */
const LOOK = {
  ready: { screen: GREEN, text: '#0c1a10', inks: { unlit: 'rgb(0 0 0 / 0.07)', ink: '#0c1a10', accent: '#ffffff' } },
  asking: { screen: YELLOW, text: '#151514', inks: { unlit: 'rgb(0 0 0 / 0.07)', ink: '#151514', accent: '#ffffff' } },
  used: { screen: '#1b1b1a', text: '#a3a39c', inks: { unlit: '#262625', ink: '#5c5c56', accent: '#5c5c56' } }
} satisfies Record<string, { screen: string; text: string; inks: Inks }>

const BUTTON =
  'flex h-[54px] cursor-pointer items-center justify-center rounded-[16px] text-[17px] font-bold transition-transform duration-100 [-webkit-tap-highlight-color:transparent] active:scale-[0.97]'
const SOLID = `${BUTTON} flex-1 border-0 bg-[#111110] text-white`
const LINE = `${BUTTON} w-[112px] shrink-0 border-[1.5px] border-solid border-current bg-transparent text-inherit`

/**
 * The second-level page at the merch desk: the whole phone is one screen. Staff match the number with the name sticker,
 * tap 核销, then confirm, so a stray tap doesn't use it up.
 */
export default function Redeem({
  no,
  sentAt,
  redeemedAt,
  onRedeem,
  onClose
}: {
  no: string
  sentAt: number
  redeemedAt?: number
  onRedeem: () => void
  onClose: () => void
}) {
  // When 核销 was tapped, 0 before that.
  const [asked, setAsked] = useState(0)
  useEffect(() => {
    // In a body: newer Chrome returns a promise here, which React would call as a cleanup.
    window.scrollTo(0, 0)
  }, [])
  const state = redeemedAt ? 'used' : asked ? 'asking' : 'ready'
  const look = LOOK[state]
  const [title, note] = {
    ready: ['可以领取', '和姓名贴纸对一下'],
    asking: ['给到了吗？', '核销后不能撤回'],
    used: ['已领取', '每人一份，谢谢你来！']
  }[state]
  return (
    <div
      className="relative mx-auto box-border flex min-h-[100dvh] max-w-[430px] flex-col px-[14px] pt-[26px]"
      style={{ background: METAL, paddingBottom: 'max(26px, env(safe-area-inset-bottom))' }}>
      <Screw size={11} rotate={22} style={{ left: 9, top: 6 }} />
      <Screw size={11} rotate={-35} style={{ right: 9, top: 6 }} />
      <Screw size={11} rotate={-28} style={{ left: 9, bottom: 6 }} />
      <Screw size={11} rotate={8} style={{ right: 9, bottom: 6 }} />
      <main
        data-state={state}
        className="flex flex-1 flex-col overflow-hidden rounded-[26px] px-[18px] pt-3 pb-[18px] transition-colors duration-200"
        style={{ boxShadow: SEAT, background: look.screen, color: look.text }}>
        <Head left="返回" right={`${hhmm(sentAt)} 提交`} onBack={onClose} lit />
        <div className="flex flex-1 flex-col justify-center py-4">
          <Matrix cols={82} rows={60} dots={move(gift(1.4), 11, 3)} inks={look.inks} />
          <div role="status" className="mt-6">
            <h1 className={`m-0 text-[length:min(60px,15vw)] leading-[1.15] ${HEAVY}`}>{title}</h1>
            <div className="mt-3 flex items-center gap-4">
              <Seg7 text={no} height={38} color={look.text} />
              <p className="m-0 text-[15px] leading-[1.5] font-medium [text-wrap:balance]">{note}</p>
            </div>
          </div>
        </div>
        {redeemedAt ? (
          <div className="flex h-[54px] items-center gap-4">
            <Seg7 text={hhmm(redeemedAt)} height={44} color={look.text} />
            <span className="text-[15px]">核销时间</span>
          </div>
        ) : asked ? (
          <div className="flex gap-2.5">
            <button type="button" className={LINE} onClick={() => setAsked(0)}>
              取消
            </button>
            {/* It sits where 核销 was: a double tap must not count as the confirmation. */}
            <button type="button" className={SOLID} onClick={() => Date.now() - asked > 600 && onRedeem()}>
              确认核销
            </button>
          </div>
        ) : (
          <div className="flex">
            <button type="button" className={SOLID} onClick={() => setAsked(Date.now())}>
              工作人员核销
            </button>
          </div>
        )}
      </main>
    </div>
  )
}
