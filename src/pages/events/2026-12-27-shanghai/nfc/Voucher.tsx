import { useState } from 'react'

import { DotText } from '../components/DotTitle'
import { Led, Seg7 } from '../components/hardware'
import { KeyButton } from '../components/ui'
import { CORAL, FONT_HAN, FONT_MONO, GREEN, INK, SUB, YELLOW } from '../lib/tokens'
import { deviceId, redeem, savedVoucher, type Voucher as VoucherData } from './api'
import { SECTION_NO, useNow } from './data'
import { H2, Label } from './ui'

const pad = (n: number) => String(n).padStart(2, '0')
const clock = (ms: number) => {
  const d = new Date(ms)
  return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
}
const stampTime = (ms: number) => {
  const d = new Date(ms)
  return `${d.getMonth() + 1}.${d.getDate()} ${pad(d.getHours())}:${pad(d.getMinutes())}`
}

/** Staff-only 4-digit pad (bottom sheet). */
function CodePad({ onClose, onRedeemed }: { onClose: () => void; onRedeemed: (v: VoucherData) => void }) {
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const [shake, setShake] = useState(0)
  const [busy, setBusy] = useState(false)

  const press = async (digit: string) => {
    if (busy) return
    const next = (code + digit).slice(0, 4)
    setCode(next)
    setError('')
    if (next.length < 4) return
    setBusy(true)
    const res = await redeem(next)
    setBusy(false)
    if (res.ok) return onRedeemed(res.voucher)
    if (res.reason === 'already') {
      const v = savedVoucher()
      if (v) return onRedeemed(v)
    }
    setError(res.message)
    setShake((n) => n + 1)
    setCode('')
  }

  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '⌫']
  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center"
      style={{ background: 'rgb(0 0 0 / 0.55)' }}
      onClick={onClose}>
      <div
        role="dialog"
        aria-label="工作人员核销"
        onClick={(e) => e.stopPropagation()}
        className="ev-rise w-full"
        style={{
          maxWidth: 430,
          borderRadius: '22px 22px 0 0',
          padding: '18px 18px calc(18px + env(safe-area-inset-bottom))',
          background: 'linear-gradient(180deg, #f3f3ef 0%, #dcdcd6 100%)',
          boxShadow: '0 -10px 30px rgb(0 0 0 / 0.3)'
        }}>
        <div className="flex items-center justify-between" style={{ marginBottom: 6 }}>
          <span style={{ fontFamily: FONT_MONO, fontSize: 11, letterSpacing: '0.16em', color: '#4a4a46' }}>
            STAFF ONLY · 工作人员
          </span>
          <button
            type="button"
            onClick={onClose}
            style={{ border: 0, background: 'none', fontSize: 14, color: SUB, cursor: 'pointer' }}>
            取消
          </button>
        </div>
        <H2>输入 4 位核销码</H2>
        <div
          key={shake}
          className={shake ? 'ev-shake flex justify-center' : 'flex justify-center'}
          style={{ gap: 14, margin: '6px 0 8px' }}>
          {[0, 1, 2, 3].map((i) => (
            <span
              key={i}
              style={{
                width: 18,
                height: 18,
                borderRadius: 99,
                background: i < code.length ? INK : 'transparent',
                boxShadow: `0 0 0 2px ${error ? CORAL : INK}`
              }}
            />
          ))}
        </div>
        <p
          role="alert"
          style={{
            minHeight: 20,
            textAlign: 'center',
            fontSize: 13,
            fontWeight: 700,
            color: CORAL,
            margin: '0 0 10px'
          }}>
          {busy ? '核销中…' : error}
        </p>
        <div className="grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
          {keys.map((k, i) =>
            k ? (
              <KeyButton
                key={i}
                tone={k === '⌫' ? 'alu' : 'black'}
                onClick={() => (k === '⌫' ? setCode((c) => c.slice(0, -1)) : void press(k))}
                style={{ minHeight: 56, fontFamily: FONT_MONO, fontSize: 22 }}>
                {k}
              </KeyButton>
            ) : (
              <span key={i} />
            )
          )}
        </div>
      </div>
    </div>
  )
}

/** The merch pickup voucher: live clock + scanning matrix (screenshots are obvious) and staff redeem. */
export default function Voucher({ voucher: initial }: { voucher: VoucherData }) {
  const [voucher, setVoucher] = useState(initial)
  const [padOpen, setPadOpen] = useState(false)
  const [justStamped, setJustStamped] = useState(false)
  const now = useNow(250)
  const device = deviceId().slice(0, 6)
  const redeemed = Boolean(voucher.redeemedAt)
  const [prefix, ...rest] = voucher.voucherId.split('-')

  return (
    <section
      id="voucher"
      className="ev-rise"
      style={{ animation: justStamped ? 'nfc-thud 360ms ease 380ms' : undefined }}>
      <Label
        index={SECTION_NO.survey}
        right={voucher.demo ? <span style={{ color: CORAL }}>演示模式 · 数据未上传</span> : undefined}>
        Voucher · 领取凭证
      </Label>
      <div
        className="relative overflow-hidden"
        style={{
          borderRadius: 20,
          padding: '18px 16px 16px',
          color: '#f2f2f0',
          background: 'linear-gradient(180deg, #111 0%, #070707 100%)',
          boxShadow:
            '0 0 0 2px #050505, 0 0 0 5px #c9c9c3, 0 0 0 6px rgb(0 0 0 / 0.16), 0 12px 24px -10px rgb(0 0 0 / 0.5), inset 0 5px 14px rgb(0 0 0 / 0.8)'
        }}>
        {/* Live dot matrix with a sweeping scan band: a static screenshot can't reproduce the motion. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage: 'radial-gradient(circle, rgb(255 255 255 / 0.07) 1.1px, transparent 1.5px)',
            backgroundSize: '8px 8px'
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0"
          style={{
            width: '45%',
            background: `linear-gradient(90deg, transparent, ${redeemed ? 'rgb(61 220 111 / 0.18)' : 'rgb(255 212 0 / 0.16)'}, transparent)`,
            animation: 'nfc-sweep 2.4s linear infinite'
          }}
        />
        <div className="relative">
          <div
            className="flex items-center justify-between"
            style={{ fontFamily: FONT_MONO, fontSize: 11, letterSpacing: '0.14em', color: '#9a9a95' }}>
            <span className="flex items-center" style={{ gap: 8 }}>
              <span className="ev-blink" style={{ display: 'inline-flex' }}>
                <Led on color={redeemed ? GREEN : YELLOW} size={10} />
              </span>
              {redeemed ? 'REDEEMED · 已领取' : 'LIVE · 有效凭证'}
            </span>
            <span>DEV {device}</span>
          </div>
          <div style={{ margin: '16px 0 6px' }}>
            <DotText text="MERCH NO." pitch={5} />
          </div>
          <div data-testid="voucher-ticket" style={{ margin: '12px 0 10px', lineHeight: 1 }}>
            <div
              style={{
                fontFamily: FONT_MONO,
                fontSize: 10,
                letterSpacing: '0.14em',
                color: '#7c7c78',
                marginBottom: 8
              }}>
              NO. · 问卷号 = 凭证号
            </div>
            <div
              className="flex items-baseline"
              style={{ gap: 6, fontFamily: FONT_MONO, fontWeight: 800, whiteSpace: 'nowrap' }}>
              <span style={{ fontSize: 18, color: '#9a9a95' }}>{prefix}-</span>
              <span style={{ fontSize: 38, letterSpacing: '0.08em', color: YELLOW }}>{rest.join('-')}</span>
            </div>
          </div>
          <p style={{ fontFamily: FONT_HAN, fontSize: 19, fontWeight: 800, lineHeight: 1.4, margin: '12px 0 4px' }}>
            凭此页到签到台领取周边
          </p>
          <p style={{ fontSize: 12, color: '#9a9a95', lineHeight: 1.6, margin: 0 }}>
            {redeemed ? '周边已领取 · 谢谢你的反馈' : '所有填写者都能领 · 请把手机交给工作人员核销 · 截图无效'}
          </p>
          <div className="flex items-end justify-between" style={{ marginTop: 18, gap: 12 }}>
            <div>
              <div
                style={{
                  fontFamily: FONT_MONO,
                  fontSize: 10,
                  letterSpacing: '0.14em',
                  color: '#7c7c78',
                  marginBottom: 6
                }}>
                NOW · 实时
              </div>
              <Seg7 text={clock(now)} height={34} color={redeemed ? GREEN : YELLOW} />
            </div>
            <div style={{ textAlign: 'right' }}>
              <div
                style={{
                  fontFamily: FONT_MONO,
                  fontSize: 10,
                  letterSpacing: '0.14em',
                  color: '#7c7c78',
                  marginBottom: 6
                }}>
                MERCH · 现场周边
              </div>
              <div style={{ fontFamily: FONT_HAN, fontSize: 17, fontWeight: 800, color: redeemed ? GREEN : '#f2f2f0' }}>
                {redeemed ? '已领取' : '待领取'}
              </div>
            </div>
          </div>
        </div>
        {redeemed && voucher.redeemedAt && (
          <div
            role="img"
            aria-label={`已领取 ${stampTime(voucher.redeemedAt)}`}
            className="pointer-events-none absolute"
            style={{
              left: '76%',
              top: '21%',
              width: 136,
              height: 136,
              borderRadius: 999,
              border: `5px solid ${CORAL}`,
              boxShadow: `inset 0 0 0 3px #0a0a0a, inset 0 0 0 6px ${CORAL}`,
              color: CORAL,
              display: 'grid',
              placeItems: 'center',
              textAlign: 'center',
              transform: 'translate(-50%, -50%) rotate(-12deg)',
              animation: justStamped ? 'nfc-stamp 520ms cubic-bezier(.2,.9,.3,1.2) both' : undefined,
              background: 'rgb(10 10 10 / 0.35)'
            }}>
            <div>
              <div style={{ fontFamily: FONT_MONO, fontSize: 10, letterSpacing: '0.18em' }}>CHERRY × AMD</div>
              <div
                style={{
                  fontFamily: FONT_HAN,
                  fontSize: 32,
                  fontWeight: 900,
                  letterSpacing: '0.06em',
                  lineHeight: 1.15
                }}>
                已领取
              </div>
              <div style={{ fontFamily: FONT_MONO, fontSize: 12, fontWeight: 700 }}>
                {stampTime(voucher.redeemedAt)}
              </div>
            </div>
          </div>
        )}
      </div>
      {voucher.demo && (
        <p
          data-testid="voucher-demo"
          style={{ fontSize: 12, lineHeight: 1.55, color: CORAL, fontWeight: 700, margin: '14px 2px 0' }}>
          演示模式 · 数据未上传：问卷和核销只保存在这台手机上，后台接入后才会记录。演示核销码 0000。
        </p>
      )}
      {!redeemed && (
        <KeyButton onClick={() => setPadOpen(true)} style={{ marginTop: 18 }}>
          工作人员核销 ⏎
        </KeyButton>
      )}
      {padOpen && (
        <CodePad
          onClose={() => setPadOpen(false)}
          onRedeemed={(v) => {
            setPadOpen(false)
            setVoucher(v)
            setJustStamped(true)
          }}
        />
      )}
    </section>
  )
}
