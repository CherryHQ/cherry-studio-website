import { QRCodeSVG } from 'qrcode.react'
import type { CSSProperties, ReactNode } from 'react'

import { PUBLIC } from '../lib/config'
import { FONT_HAN, FONT_MONO, POSTER_FONT_VARS, YELLOW } from '../lib/tokens'
import { DotTitle } from './DotTitle'
import {
  Badge,
  darkTheme,
  Etch,
  engraved,
  Footer,
  Led,
  lightTheme,
  Plate,
  Screen,
  ScreenHeader,
  Seg7,
  type Theme,
  TopBar
} from './hardware'
import { gridCols, PIXEL_EM, PixelHan, useMissingGlyphs } from './PixelHan'

export const POSTER_W = 1080
export const POSTER_H = 1440

export interface PosterData {
  name: string
  tag: string
  line: string
  /** 报名编号 (unique, also the raffle number); empty → the seven-seg shows the date. */
  no: string
  dark: boolean
}

const DIM = '#1b1b1b'
const INNER = 872
const NAME_SLOT = 224
/** CORAL darkened just enough for 3 : 1 on the aluminium plate. */
const CORAL_ON_PLATE = '#d55554'

/** The 3:4 「我报名了」 share poster. Pure render: nothing here touches the network. */
export function Poster({ data, qr }: { data: PosterData; qr: string }) {
  const theme = data.dark ? darkTheme(YELLOW) : lightTheme(YELLOW)
  const name = data.name.trim() || '你的昵称'
  return (
    <div style={POSTER_FONT_VARS}>
      <Plate theme={theme} w={POSTER_W} h={POSTER_H}>
        <div className="absolute inset-0 flex flex-col justify-between" style={{ padding: '56px 64px 50px' }}>
          <TopBar theme={theme} edition={`${data.tag} · 已报名`} sub="Local AI Unit · I'm In" />
          <Screen theme={theme} style={{ padding: '36px 40px 32px' }}>
            <div className="flex flex-col" style={{ width: INNER }}>
              <ScreenHeader left="我报名了 · REGISTERED" right="2026.12.27 周日" size={19} />
              <div style={{ marginTop: 22 }}>
                <DotTitle width={INNER} still />
              </div>
              <div className="flex items-center justify-center" style={{ height: NAME_SLOT, marginTop: 26 }}>
                <PixelName text={name} />
              </div>
              <div style={{ marginTop: 26 }}>
                <PixelLine text="我报名了 · 12.27 见" />
              </div>
              <div
                style={{
                  marginTop: 22,
                  fontSize: 23,
                  color: '#a9a9a4',
                  letterSpacing: '0.02em',
                  whiteSpace: 'nowrap'
                }}>
                Cherry Studio × AMD · {PUBLIC.event}
              </div>
            </div>
          </Screen>
          <Quote theme={theme} tag={data.tag} line={data.line} />
          <InfoBay theme={theme} no={data.no} qr={qr} />
          <Footer theme={theme} serial={data.no ? `ME${data.no}` : 'ME'} />
        </div>
      </Plate>
    </div>
  )
}

/** Split a long name into two balanced lines (at a space when it has one). */
function nameLines(text: string): string[] {
  const chars = [...text]
  if (chars.length < 7) return [text]
  const mid = Math.round(chars.length / 2)
  const spaces = chars.map((c, i) => (c === ' ' ? i : -1)).filter((i) => i > 0)
  const cut = spaces.length ? spaces.reduce((a, b) => (Math.abs(b - mid) < Math.abs(a - mid) ? b : a)) : mid
  return [chars.slice(0, cut).join('').trim(), chars.slice(cut).join('').trim()]
}

/** The nickname on the LED matrix, one line or two, centred on a full-width dim panel. */
function PixelName({ text }: { text: string }) {
  const one = [text]
  const two = nameLines(text)
  const cols = (ls: string[]) => Math.max(...ls.map(gridCols))
  const p1 = Math.min(14, INNER / cols(one))
  const p2 = two.length > 1 ? Math.min(INNER / cols(two), NAME_SLOT / (PIXEL_EM * 2 + 2)) : 0
  const lines = p2 > p1 * 1.15 ? two : one
  const pitch = Math.floor((lines === two ? p2 : p1) * 100) / 100
  const missing = useMissingGlyphs(lines)
  if (missing?.length)
    return (
      <div
        style={{
          fontFamily: FONT_HAN,
          fontWeight: 800,
          fontSize: Math.min(150, (INNER / Math.max(1, ...lines.map((l) => [...l].length))) * 0.95),
          lineHeight: 1.1,
          color: '#f2f2f0',
          textAlign: 'center'
        }}>
        {lines.map((l) => (
          <div key={l}>{l}</div>
        ))}
      </div>
    )
  return <PixelHan lines={lines} pitch={pitch} color="#f2f2f0" dim={DIM} panelCols={Math.floor(INNER / pitch)} />
}

/** 「我报名了 · 12.27 见」 across the screen; the date lit in yellow. */
function PixelLine({ text }: { text: string }) {
  const pitch = Math.floor((INNER / gridCols(text)) * 100) / 100
  return (
    <PixelHan
      lines={[text]}
      pitch={pitch}
      color="#f2f2f0"
      dim={DIM}
      panelCols={Math.floor(INNER / pitch)}
      tint={(ch) => (/[\d.见]/.test(ch) ? YELLOW : undefined)}
    />
  )
}

function Quote({ theme, tag, line }: { theme: Theme; tag: string; line: string }) {
  const text = line.trim() || '我的 AI 住在本地'
  const len = [...text].length + 2
  const size = len <= 14 ? 64 : 54
  const mark = theme.dark ? YELLOW : CORAL_ON_PLATE
  return (
    <div className="flex flex-col" style={{ gap: 22 }}>
      <div className="flex items-center" style={{ gap: 18 }}>
        <Badge theme={theme} size={22}>
          {tag}
        </Badge>
        <Etch dark={theme.dark} size={17}>
          我的一句话 · My Line
        </Etch>
      </div>
      <div
        style={{
          fontFamily: FONT_HAN,
          fontSize: size,
          fontWeight: 800,
          lineHeight: 1.18,
          letterSpacing: '-0.01em',
          color: theme.ink,
          textWrap: 'balance',
          ...engraved(theme.dark)
        }}>
        <span style={{ color: mark }}>「</span>
        {text}
        <span style={{ color: mark }}>」</span>
      </div>
    </div>
  )
}

const LCD_BG = 'linear-gradient(180deg, #111111, #060606)'

function InfoBay({ theme, no, qr }: { theme: Theme; no: string; qr: string }) {
  const bay: CSSProperties = theme.dark
    ? {
        background: 'linear-gradient(180deg, rgb(0 0 0 / 0.42), rgb(0 0 0 / 0.3))',
        boxShadow: 'inset 0 2px 8px rgb(0 0 0 / 0.65), 0 1px 0 rgb(255 255 255 / 0.07)'
      }
    : {
        background: 'linear-gradient(180deg, rgb(0 0 0 / 0.06), rgb(0 0 0 / 0.03))',
        boxShadow: 'inset 0 2px 6px rgb(0 0 0 / 0.18), 0 1px 0 rgb(255 255 255 / 0.9)'
      }
  return (
    <div className="flex items-center" style={{ ...bay, borderRadius: 22, padding: 24, gap: 28 }}>
      <div
        className="flex flex-col items-start"
        style={{
          flex: 'none',
          background: LCD_BG,
          borderRadius: 16,
          padding: '20px 24px 16px',
          gap: 12,
          boxShadow: 'inset 0 3px 10px rgb(0 0 0 / 0.85), 0 0 0 2px #050505, 0 1px 0 3px rgb(255 255 255 / 0.5)'
        }}>
        <span style={{ fontFamily: FONT_MONO, fontSize: 15, color: '#a3a39e', letterSpacing: '0.16em' }}>
          {no ? 'NO. · 报名编号' : 'DATE · 日期'}
        </span>
        <Seg7 text={no || '12.27'} height={84} color={YELLOW} />
      </div>
      <div className="flex min-w-0 flex-1 flex-col" style={{ gap: 14 }}>
        <Bullet theme={theme} on>
          {PUBLIC.place}
        </Bullet>
        <Bullet theme={theme}>{PUBLIC.day}</Bullet>
        <Bullet theme={theme}>{PUBLIC.talk}</Bullet>
      </div>
      <QrBlock url={qr} theme={theme} />
    </div>
  )
}

function Bullet({ theme, on, children }: { theme: Theme; on?: boolean; children: ReactNode }) {
  return (
    <div
      className="flex items-center"
      style={{
        gap: 14,
        fontSize: 27,
        fontWeight: 600,
        color: theme.ink,
        lineHeight: 1.3,
        whiteSpace: 'nowrap',
        ...engraved(theme.dark)
      }}>
      <span style={{ flex: 'none', display: 'flex' }}>
        <Led on color={on ? YELLOW : theme.dark ? '#cfcfca' : '#3a3a36'} size={13} />
      </span>
      {children}
    </div>
  )
}

const QR = 184

function QrBlock({ url, theme }: { url: string; theme: Theme }) {
  return (
    <div className="flex flex-col items-center" style={{ flex: 'none', gap: 10 }}>
      <div
        className="grid place-items-center"
        style={{
          width: QR,
          height: QR,
          background: '#fff',
          borderRadius: 14,
          padding: 14,
          boxShadow: '0 0 0 3px #0a0a0a'
        }}>
        <QRCodeSVG value={url} size={QR - 28} level="M" fgColor="#0a0a0a" />
      </div>
      <span style={{ fontSize: 20, fontWeight: 700, color: theme.sub, whiteSpace: 'nowrap' }}>扫码报名</span>
    </div>
  )
}
