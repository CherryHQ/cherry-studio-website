import { type ReactNode, useState } from 'react'

import qrBoth from '../assets/qr-both.png'
import { DotTitle } from '../components/DotTitle'
import { Led } from '../components/hardware'
import { Lockup } from '../components/logos'
import { EventKeyframes, Glass, useWidth } from '../components/ui'
import { CORAL, FAINT, FONT_HAN, FONT_MONO, GREEN, INK, SUB, YELLOW } from '../lib/tokens'

// Smooth aluminium without the brushed lines: long small text on stripes reads as noise.
const PAGE = 'linear-gradient(180deg, #f1f1ed 0%, #e6e6e1 100%)'

// Short form of the approval email (.context/通知/邮件正文.html); keep times and facts in step.
const AGENDA: [string, string][] = [
  ['13:30', '签到，领开场礼包'],
  ['14:05', 'AMD 主题分享'],
  ['14:25', 'Cherry Studio：Local Agent 新玩法'],
  ['14:50', '嘉宾分享：Personal Agent × 本地模型'],
  ['15:15', '茶歇 · AI PC 体验'],
  ['15:35', 'Cherry Studio 企业版'],
  ['16:00', '嘉宾分享：本地模型在企业落地'],
  ['16:20', '茶歇 · AI PC 体验'],
  ['16:40', '圆桌：本地模型的机遇与挑战'],
  ['17:40', '结束']
]

const NOTES = [
  '龙华站 2 号口（11 / 12 号线），步行 600 米',
  '前三排为嘉宾席，请从第四排就座',
  '无需带电脑，现场有 AI PC',
  'Wi-Fi：TopSpeed5GCPE-5G-7337\n密码：1234567890'
]

/** `/events/2026-12-27-shanghai/go`: the link in the approval SMS — the approval email as a page, in the join page's style. */
export default function GoPage() {
  const [colRef, width] = useWidth<HTMLDivElement>()

  return (
    <div className="relative" style={{ minHeight: '100dvh', background: PAGE, color: INK, fontFamily: FONT_HAN }}>
      <EventKeyframes />
      <div ref={colRef} className="mx-auto flex flex-col" style={{ maxWidth: 430, padding: '20px 16px 32px', gap: 28 }}>
        <div className="ev-rise">
          <Hero width={width} />
        </div>

        <Section index="01" title="Group · 加入活动群">
          <img
            src={qrBoth}
            alt="活动群和工作人员微信二维码"
            width={1080}
            height={600}
            className="block h-auto w-full"
            style={{ borderRadius: 12, boxShadow: '0 0 0 1px rgb(0 0 0 / 0.12), 0 2px 0 rgb(0 0 0 / 0.08)' }}
          />
          <SaveButton />
          <p style={{ margin: '-8px 0 0', fontSize: 12, lineHeight: 1.6, color: FAINT, textAlign: 'center' }}>
            保存后打开微信「扫一扫」→ 右上角相册选这张图
          </p>
        </Section>

        <Section index="02" title="Agenda · 活动议程">
          <div>
            {AGENDA.map(([time, title]) => (
              <Row key={time} k={time}>
                {title}
              </Row>
            ))}
          </div>
        </Section>

        <Section index="03" title="Notes · 到场须知">
          <div>
            {NOTES.map((note, i) => (
              <Row key={note} k={`0${i + 1}`}>
                {note}
              </Row>
            ))}
          </div>
        </Section>

        <div className="flex justify-center" style={{ paddingTop: 4 }}>
          <Lockup height={18} />
        </div>
      </div>
    </div>
  )
}

function Hero({ width }: { width: number }) {
  // `width` is the column incl. its 16 px side padding; the glass adds another 16 px each side.
  const inner = Math.max(0, width - 64)
  return (
    <Glass style={{ padding: '14px 16px' }}>
      <div
        className="flex items-center justify-between"
        style={{ fontFamily: FONT_MONO, fontSize: 11, letterSpacing: '0.14em', color: '#8d8d88' }}>
        <span className="flex items-center" style={{ gap: 8 }}>
          <Led on color={GREEN} size={8} />
          报名已通过
        </span>
        <span>2026.12.27 周日</span>
      </div>
      <div style={{ margin: '14px 0 14px' }}>{inner > 0 && <DotTitle width={inner} />}</div>
      <h1 style={{ margin: 0, fontSize: 26, fontWeight: 800, lineHeight: 1.3, color: '#f2f2f0' }}>
        恭喜，报名通过啦<span style={{ color: YELLOW }}>！</span>
      </h1>
      <p style={{ fontSize: 14, lineHeight: 1.6, margin: '6px 0 10px', color: '#b9b9b4' }}>
        你已获得 Cherry Studio × AMD 端侧 AI 开发者开放日的入场资格，周日现场见。
      </p>
      <Fact k="TIME">12.27 周日 13:30 签到</Fact>
      <Fact k="PLACE">荟立方 SPACE（龙华店）1 号厅</Fact>
      <Fact k="ADDR">天钥桥路 1188 号 A 座 1 楼</Fact>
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
        出示报名邮件或报姓名入场
      </div>
    </Glass>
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

/** Slim section header on the plate: mono label + an etched rule (same as the join page). */
function Section({ index, title, children }: { index: string; title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col" style={{ gap: 16 }}>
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

/** A divided row: mono key on the left (time or step number). */
function Row({ k, children }: { k: string; children: ReactNode }) {
  return (
    <div className="flex" style={{ gap: 14, padding: '11px 0', borderBottom: '1px solid rgb(0 0 0 / 0.1)' }}>
      <span style={{ width: 40, flexShrink: 0, fontFamily: FONT_MONO, fontSize: 13, fontWeight: 600, color: SUB }}>
        {k}
      </span>
      <div style={{ fontSize: 14, lineHeight: 1.55, whiteSpace: 'pre-line' }}>{children}</div>
    </div>
  )
}

const FILE = 'cherry-amd-1227-二维码.png'
// WeChat's in-app browser blocks downloads and file sharing; there only long-press saves an image.
const IN_WECHAT = typeof navigator !== 'undefined' && /MicroMessenger/i.test(navigator.userAgent)

/** iOS: the share sheet's 「存储图像」 puts it in Photos; elsewhere a download link saves it. */
async function saveQr() {
  const blob = await (await fetch(qrBoth)).blob()
  const file = new File([blob], FILE, { type: 'image/png' })
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] })
      return
    } catch (e) {
      if ((e as Error).name === 'AbortError') return
    }
  }
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = FILE
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 10_000)
}

function SaveButton() {
  const [busy, setBusy] = useState(false)
  return (
    <button
      type="button"
      disabled={busy || IN_WECHAT}
      onClick={() => {
        setBusy(true)
        void saveQr().finally(() => setBusy(false))
      }}
      className="transition-transform duration-[90ms] [-webkit-tap-highlight-color:transparent] enabled:active:translate-y-[2px]"
      style={{
        minHeight: 48,
        borderRadius: 12,
        border: '1px solid rgb(0 0 0 / 0.16)',
        background: 'linear-gradient(180deg, #fbfbf9 0%, #e9e9e4 100%)',
        boxShadow: 'inset 0 1px 0 #fff, 0 2px 0 rgb(0 0 0 / 0.12)',
        fontFamily: FONT_HAN,
        fontSize: 16,
        fontWeight: 700,
        color: INK,
        cursor: IN_WECHAT ? 'default' : 'pointer'
      }}>
      {IN_WECHAT ? '长按上方图片保存或识别' : '保存二维码图片'}
    </button>
  )
}
