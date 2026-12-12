import { useEffect, useMemo, useState } from 'react'

import { DotTitle } from '../components/DotTitle'
import { ALU_PLATE, Etch, Led, Seg7 } from '../components/hardware'
import { Lockup } from '../components/logos'
import { PixelHan } from '../components/PixelHan'
import { EventKeyframes, Glass, KeyButton, PRESSABLE, useWidth } from '../components/ui'
import { FAINT, FONT_DISPLAY, FONT_HAN, FONT_MONO, GREEN, INK, SUB, YELLOW } from '../lib/tokens'
import { savedVoucher, type Voucher as VoucherData } from './api'
import Card from './Card'
import { AGENDA, EVENT, phaseAt, SECTION_NO, SURVEY_OPENS, surveyOpen, toMinutes, useNow } from './data'
import { goTo, PrivacySection, RulesSection } from './FinePrint'
import Survey from './Survey'
import { Bay, H2, Label, NfcKeyframes } from './ui'
import Voucher from './Voucher'

const params = new URLSearchParams(location.search)
const REHEARSAL = params.has('now')
const pad2 = (n: number) => String(n).padStart(2, '0')
const hhmm = (ms: number) => {
  const d = new Date(ms)
  return `${pad2(d.getHours())}:${pad2(d.getMinutes())}`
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
        <Etch size={10}>Local AI Unit · On Site</Etch>
      </div>
      <div className="flex items-center" style={{ gap: 10 }}>
        {/* At 320 px the LEDs would push the badge past the screen edge. */}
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
          NFC · 12.27
        </span>
      </div>
    </header>
  )
}

function Hero({ width }: { width: number }) {
  // `width` is the column incl. its 16 px side padding; the glass adds another 16 px each side.
  const inner = Math.max(0, width - 64)
  // 「从云端，」 = 4 full-width cells × 16 px font grid.
  const pitch = inner ? Math.floor((inner / 64) * 100) / 100 : 4
  return (
    <Glass style={{ padding: '16px 16px 18px' }}>
      <div
        className="flex items-center justify-between"
        style={{ fontFamily: FONT_MONO, fontSize: 11, letterSpacing: '0.14em', color: '#8d8d88' }}>
        <span className="flex items-center" style={{ gap: 8 }}>
          <span style={{ width: 7, height: 7, borderRadius: 9, background: '#ff4a1c', display: 'inline-block' }} />
          欢迎来到现场
        </span>
        <span>{EVENT.dateLabel}</span>
      </div>
      <div style={{ margin: '16px 0 14px' }}>{inner > 0 && <DotTitle width={inner} split />}</div>
      {inner > 0 && (
        <PixelHan
          lines={['从云端，', '到指尖。']}
          pitch={pitch}
          color="#f2f2f0"
          dim="rgb(255 255 255 / 0.07)"
          tint={(ch) => (ch === '。' || ch === '，' ? YELLOW : undefined)}
        />
      )}
      <p style={{ fontFamily: FONT_HAN, fontSize: 16, fontWeight: 700, lineHeight: 1.5, margin: '16px 0 2px' }}>
        {EVENT.name}
      </p>
      <p style={{ fontSize: 13, color: '#b9b9b4', margin: 0 }}>
        {EVENT.sub} · {EVENT.hours}
      </p>
    </Glass>
  )
}

/** The live "now / next" strip. */
function NowStrip({ now }: { now: number }) {
  const phase = phaseAt(now, REHEARSAL)
  let label = ''
  let main = ''
  let sub = ''
  let tail = ''
  if (phase.kind === 'before') {
    label = 'COMING · 即将开始'
    main = `距离活动还有 ${phase.days} 天`
    sub = `${EVENT.dateLabel} · 13:30 开始签到`
  } else if (phase.kind === 'after') {
    label = 'ENDED · 已散场'
    main = '谢谢你来，下次见'
    sub = '别忘了填问卷，领取周边'
  } else if (phase.current < 0) {
    const first = AGENDA[0]
    label = 'SOON · 即将开始'
    main = `${first.time} ${first.title}`
    sub = `还有 ${Math.ceil(toMinutes(first.time) - phase.minutes)} 分钟开始签到`
  } else {
    const cur = AGENDA[phase.current]
    const next = phase.next >= 0 ? AGENDA[phase.next] : undefined
    label = 'NOW · 进行中'
    main = cur.who && !cur.who.includes('·') ? `${cur.title} · ${cur.who}` : cur.title
    sub = next ? `下一项 ${next.time} ${next.title}` : '今天的最后一项'
    tail = next ? `还有 ${Math.max(1, Math.ceil(toMinutes(next.time) - phase.minutes))} 分钟` : ''
  }
  return (
    <Glass style={{ padding: '14px 16px' }}>
      <div className="flex items-center" style={{ gap: 14 }}>
        <div className="shrink-0">
          <Seg7 text={hhmm(now)} height={38} color={YELLOW} blinkColon />
        </div>
        <div className="min-w-0">
          <div
            className="flex items-center"
            style={{ gap: 7, fontFamily: FONT_MONO, fontSize: 10, letterSpacing: '0.14em', color: '#9a9a95' }}>
            <span className="ev-blink" style={{ display: 'inline-flex' }}>
              <Led on color={YELLOW} size={8} />
            </span>
            {label}
          </div>
          <div style={{ fontFamily: FONT_HAN, fontSize: 16, fontWeight: 800, margin: '4px 0 2px', lineHeight: 1.35 }}>
            {main}
          </div>
          <div style={{ fontSize: 12, color: '#b9b9b4', lineHeight: 1.5 }}>{sub}</div>
          {tail && <div style={{ fontSize: 12, fontWeight: 700, color: YELLOW, lineHeight: 1.5 }}>{tail}</div>}
        </div>
      </div>
    </Glass>
  )
}

function Agenda({ now }: { now: number }) {
  const phase = phaseAt(now, REHEARSAL)
  const current = phase.kind === 'day' ? phase.current : phase.kind === 'after' ? AGENDA.length : -1
  return (
    <Bay>
      <Label index="02">Agenda · 议程</Label>
      <ol style={{ listStyle: 'none', margin: 0, padding: 0 }}>
        {AGENDA.map((item, i) => {
          const live = i === current
          const past = i < current
          return (
            <li
              key={item.time}
              className="flex items-center"
              style={{
                gap: 12,
                padding: live ? '11px 12px' : '10px 4px',
                margin: live ? '4px -4px' : 0,
                borderRadius: live ? 12 : 0,
                background: live ? 'linear-gradient(180deg, #1a1a19, #0b0b0b)' : undefined,
                boxShadow: live ? '0 0 0 1px #000, inset 0 1px 0 rgb(255 255 255 / 0.08)' : undefined,
                borderTop: !live && i > 0 && i - 1 !== current ? '1px solid rgb(0 0 0 / 0.08)' : undefined,
                color: live ? '#f2f2f0' : past ? FAINT : INK
              }}>
              <span
                style={{
                  width: 46,
                  fontFamily: FONT_MONO,
                  fontSize: 14,
                  fontWeight: 700,
                  color: live ? YELLOW : past ? FAINT : SUB
                }}>
                {item.time}
              </span>
              <span className="min-w-0 flex-1">
                <span style={{ fontSize: 15, fontWeight: live ? 800 : 600 }}>{item.title}</span>
                {item.who && (
                  <span style={{ display: 'block', fontSize: 12, marginTop: 2, color: live ? '#b9b9b4' : FAINT }}>
                    {item.who}
                  </span>
                )}
              </span>
              {live ? (
                <span
                  className="flex items-center"
                  style={{ gap: 6, fontFamily: FONT_MONO, fontSize: 10, letterSpacing: '0.12em', color: YELLOW }}>
                  <span className="ev-blink" style={{ display: 'inline-flex' }}>
                    <Led on color={YELLOW} size={9} />
                  </span>
                  NOW
                </span>
              ) : past ? (
                <span style={{ fontSize: 12, color: FAINT }}>✓</span>
              ) : null}
            </li>
          )
        })}
      </ol>
    </Bay>
  )
}

function CopyLine({ label, value }: { label: string; value: string }) {
  const [copied, setCopied] = useState(false)
  const ready = value && value !== '待补'
  return (
    <div className="flex items-center justify-between" style={{ gap: 10, padding: '8px 0' }}>
      <span style={{ fontSize: 13, color: FAINT, width: 40 }}>{label}</span>
      <span
        className="min-w-0 flex-1"
        style={{
          fontFamily: FONT_MONO,
          fontSize: 16,
          fontWeight: 700,
          color: ready ? INK : FAINT,
          overflowWrap: 'anywhere'
        }}>
        {value}
      </span>
      <button
        type="button"
        disabled={!ready}
        onClick={() => {
          void navigator.clipboard?.writeText(value).then(() => {
            setCopied(true)
            setTimeout(() => setCopied(false), 1500)
          })
        }}
        className={PRESSABLE}
        style={{
          border: 0,
          borderRadius: 8,
          padding: '6px 12px',
          fontSize: 12,
          fontWeight: 700,
          color: ready ? YELLOW : FAINT,
          background: ready ? 'linear-gradient(180deg, #2c2c2a, #141413)' : 'rgb(0 0 0 / 0.06)',
          boxShadow: ready ? '0 0 0 1px #000, 0 2px 0 #000' : undefined,
          cursor: ready ? 'pointer' : 'default'
        }}>
        {copied ? '已复制' : '复制'}
      </button>
    </div>
  )
}

function Venue() {
  const q = encodeURIComponent(EVENT.mapQuery)
  return (
    <Bay>
      <Label index="03">Venue · 场地</Label>
      {/* The branch in brackets never splits (「（龙 / 华店）」 at 375 px). */}
      <H2>
        {EVENT.venue.split(/(（[^）]*）)/).map((p, i) =>
          i % 2 ? (
            <span key={i} style={{ whiteSpace: 'nowrap' }}>
              {p}
            </span>
          ) : (
            p
          )
        )}
      </H2>
      <p style={{ fontSize: 14, color: SUB, lineHeight: 1.6, margin: '0 0 14px' }}>{EVENT.address}</p>
      <div className="flex" style={{ gap: 10, marginBottom: 18 }}>
        <a
          href={`https://uri.amap.com/search?keyword=${q}&city=310000&src=cherry-nfc`}
          target="_blank"
          rel="noreferrer"
          style={{ flex: '1 1 0' }}>
          <KeyButton tone="alu" style={{ minHeight: 44, fontSize: 15 }}>
            高德地图 ↗
          </KeyButton>
        </a>
        <a
          href={`https://map.baidu.com/search/${q}?querytype=s`}
          target="_blank"
          rel="noreferrer"
          style={{ flex: '1 1 0' }}>
          <KeyButton tone="alu" style={{ minHeight: 44, fontSize: 15 }}>
            百度地图 ↗
          </KeyButton>
        </a>
      </div>
      <div
        style={{
          borderRadius: 14,
          padding: '6px 14px',
          background: 'rgb(255 255 255 / 0.55)',
          boxShadow: '0 0 0 1px rgb(0 0 0 / 0.1), inset 0 1px 0 #fff'
        }}>
        <div
          style={{
            fontFamily: FONT_MONO,
            fontSize: 10,
            letterSpacing: '0.16em',
            color: '#4a4a46',
            padding: '8px 0 2px'
          }}>
          WI-FI · 现场网络
        </div>
        <CopyLine label="网络" value={EVENT.wifiSsid} />
        <div style={{ height: 1, background: 'rgb(0 0 0 / 0.08)' }} />
        <CopyLine label="密码" value={EVENT.wifiPassword} />
      </div>
      <p className="flex items-center" style={{ gap: 8, fontSize: 13, color: SUB, margin: '14px 0 0' }}>
        <Led on color={GREEN} size={9} />
        {EVENT.staffHint}
      </p>
    </Bay>
  )
}

function Perks() {
  return (
    <Glass style={{ padding: '16px' }}>
      <Label index={SECTION_NO.perks} dark>
        Perks · 现场有礼
      </Label>
      <H2 dark>惊喜周边</H2>
      <p style={{ fontSize: 13, color: '#b9b9b4', lineHeight: 1.65, margin: 0 }}>
        现场准备了 Cherry Studio 周边：帆布袋、毛绒公仔、马克杯……散场前填问卷，凭领取凭证到签到台领一份。16:40
        圆桌好问题也送周边。
      </p>
      <button
        type="button"
        onClick={() => goTo('rules')}
        style={{
          marginTop: 10,
          border: 0,
          background: 'none',
          padding: 0,
          fontSize: 13,
          fontWeight: 700,
          color: '#d9d9d4',
          textDecoration: 'underline',
          textUnderlineOffset: 3,
          cursor: 'pointer'
        }}>
        留言有奖规则 ↓
      </button>
    </Glass>
  )
}

function SurveyGate({ now, onOpen }: { now: number; onOpen: () => void }) {
  const phase = phaseAt(now, REHEARSAL)
  const left = phase.kind === 'day' ? Math.max(0, toMinutes(SURVEY_OPENS) - phase.minutes) : 0
  return (
    <Bay id="survey">
      <Label index={SECTION_NO.survey}>Survey · 问卷</Label>
      <div className="flex items-center" style={{ gap: 14 }}>
        <div
          className="shrink-0 rounded-xl"
          style={{
            padding: '10px 12px',
            background: 'linear-gradient(180deg, #111, #070707)',
            boxShadow: '0 0 0 2px #050505'
          }}>
          <Seg7 text={SURVEY_OPENS} height={30} color={YELLOW} />
        </div>
        <div>
          <H2>散场前开放问卷</H2>
          <p style={{ fontSize: 13, color: SUB, margin: 0, lineHeight: 1.55 }}>
            {phase.kind === 'before' ? `活动当天 ${SURVEY_OPENS} 开放` : `还有 ${Math.ceil(left)} 分钟开放`}
            ，填完生成周边领取凭证。
          </p>
        </div>
      </div>
      <button
        type="button"
        onClick={onOpen}
        style={{
          marginTop: 14,
          border: 0,
          background: 'none',
          padding: 0,
          fontSize: 13,
          color: SUB,
          textDecoration: 'underline',
          cursor: 'pointer'
        }}>
        提前填写
      </button>
    </Bay>
  )
}

function Footer() {
  return (
    <footer className="flex flex-col items-center" style={{ gap: 12, padding: '10px 0 26px' }}>
      <Lockup height={20} />
      <Etch size={9}>S/N 2026-1227-NFC · 主办 Cherry Studio · AMD</Etch>
    </footer>
  )
}

/** `/events/2026-12-27-shanghai/nfc`: the on-site page behind the NFC fridge magnets. */
export default function NfcPage() {
  const now = useNow(1000)
  const [hostRef, width] = useWidth<HTMLDivElement>()
  const [voucher, setVoucher] = useState<VoucherData | undefined>(() => savedVoucher())
  const [early, setEarly] = useState(() => params.has('survey'))
  const phase = useMemo(() => phaseAt(now, REHEARSAL), [now])
  const open = early || surveyOpen(phase)

  useEffect(() => {
    document.title = '12.27 现场 · Cherry Studio × AMD'
    // Sections mount after first paint, so scroll to a `#section` link once they exist.
    const id = location.hash.slice(1)
    if (id) setTimeout(() => document.getElementById(id)?.scrollIntoView({ block: 'start' }), 300)
  }, [])

  return (
    <div style={{ minHeight: '100dvh', background: ALU_PLATE, color: INK, fontFamily: FONT_HAN }}>
      <EventKeyframes />
      <NfcKeyframes />
      <div ref={hostRef} className="mx-auto flex flex-col" style={{ maxWidth: 430, padding: '14px 16px 0', gap: 18 }}>
        <Header />
        <div className="ev-rise">
          <Hero width={width} />
        </div>
        <div className="ev-rise" style={{ animationDelay: '80ms' }}>
          <NowStrip now={now} />
        </div>
        <div className="ev-rise" style={{ animationDelay: '140ms' }}>
          <Agenda now={now} />
        </div>
        <Venue />
        <Card />
        <Perks />
        {voucher ? (
          <Voucher key={voucher.voucherId} voucher={voucher} />
        ) : open ? (
          <Survey
            onDone={(v) => {
              setVoucher(v)
              requestAnimationFrame(() =>
                document.getElementById('voucher')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
              )
            }}
          />
        ) : (
          <SurveyGate
            now={now}
            onOpen={() => {
              setEarly(true)
              requestAnimationFrame(() =>
                document.getElementById('survey')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
              )
            }}
          />
        )}
        <RulesSection />
        <PrivacySection />
        <Footer />
      </div>
    </div>
  )
}
