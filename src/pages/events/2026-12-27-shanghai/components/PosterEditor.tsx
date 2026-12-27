import { type ReactNode, useEffect, useLayoutEffect, useRef, useState } from 'react'

import { cn } from '@/lib/utils'
import { capturePoster, download, safeName, toDataUrl } from '../lib/capture'
import {
  blocked,
  cleanText,
  LINE_MAX,
  LINES,
  ME_KEY,
  NICK_MAX,
  REGISTER_URL,
  TAG_MAX,
  TAGS,
  units
} from '../lib/config'
import { FONT_MONO } from '../lib/tokens'
import { POSTER_H, POSTER_W, Poster } from './Poster'

interface MeState {
  name: string
  tag: string
  /** Index into LINES, or -1 for the custom line. */
  preset: number
  custom: string
  /** 报名编号 handed over by the signup page (4 digits); '' when the poster is made without signing up here. */
  no: string
  dark: boolean
}

const WECHAT = typeof navigator !== 'undefined' && /MicroMessenger/i.test(navigator.userAgent)

function load(): MeState {
  const base: MeState = { name: '', tag: TAGS[0], preset: 0, custom: '', no: '', dark: false }
  try {
    const r = JSON.parse(localStorage.getItem(ME_KEY) ?? 'null') as Partial<MeState> | null
    if (!r) return base
    return {
      name: cleanText(String(r.name ?? ''), NICK_MAX),
      tag: (r.tag && !blocked(String(r.tag)) && cleanText(String(r.tag), TAG_MAX).trim()) || base.tag,
      preset: Number.isInteger(r.preset) && r.preset! >= -1 && r.preset! < LINES.length ? r.preset! : 0,
      custom: cleanText(String(r.custom ?? ''), LINE_MAX),
      no: /^\d{4}$/.test(String(r.no ?? '')) ? String(r.no) : '',
      dark: Boolean(r.dark)
    }
  } catch {
    return base
  }
}

/** A registrant's 「我报名了」 share poster editor. Everything happens on this phone; nothing is uploaded. */
export function PosterEditor() {
  const [s, setS] = useState(load)
  const [result, setResult] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [shareTarget, setShareFile] = useState<File | null>(null)
  const posterRef = useRef<HTMLDivElement>(null)
  const nameRef = useRef<HTMLInputElement>(null)
  const patch = (p: Partial<MeState>) => setS((x) => ({ ...x, ...p }))

  useEffect(() => {
    document.title = '我报名了 · Cherry Studio × AMD 12.27'
  }, [])
  useEffect(() => {
    // Local only: the nickname never leaves this browser.
    const t = setTimeout(() => {
      try {
        localStorage.setItem(ME_KEY, JSON.stringify(s))
      } catch {
        // Private mode: still works, just not remembered.
      }
    }, 250)
    return () => clearTimeout(t)
  }, [s])

  // Any edit clears the last save attempt's message.
  useEffect(() => setError(''), [s])

  const line = s.preset < 0 ? s.custom : LINES[s.preset]
  const nameBad = blocked(s.name)
  const lineBad = s.preset < 0 && blocked(s.custom)

  const again = () => {
    setResult(null)
    setShareFile(null)
    setS((x) => ({
      ...x,
      dark: !x.dark,
      preset: x.preset < 0 ? -1 : (x.preset + 1) % LINES.length
    }))
  }

  const shareFile = async (file: File) => {
    try {
      await navigator.share({
        files: [file],
        title: '我报名了 · 12.27 见',
        text: 'Cherry Studio × AMD 端侧 AI 开发者开放日，12.27 上海见'
      })
    } catch {
      // Cancelled or blocked: the image stays on screen for a long-press save.
    }
  }

  const save = async (viaShare = false) => {
    setError('')
    if (!s.name.trim()) {
      setError('先写个昵称')
      nameRef.current?.focus()
      return
    }
    if (nameBad || lineBad) {
      setError('这句不太适合上海报，换个说法吧')
      return
    }
    if (s.preset < 0 && !s.custom.trim()) {
      setError('写一句话，或选一句现成的')
      return
    }
    const node = posterRef.current
    if (!node) return
    setBusy(true)
    try {
      const blob = await capturePoster(node, POSTER_W, POSTER_H)
      setResult(await toDataUrl(blob))
      const file = new File([blob], `我报名了-${safeName(s.name)}.png`, { type: 'image/png' })
      // System share sheet with the image where the browser supports it (iOS Safari, Android Chrome); WeChat's
      // in-app browser has neither share nor downloads, so the long-press image below is the way there.
      const sharable = !WECHAT && Boolean(navigator.canShare?.({ files: [file] }))
      if (sharable) setShareFile(file)
      if (viaShare && sharable) await shareFile(file)
      else if (!WECHAT) download(blob, file.name)
    } catch (e) {
      setError(`生成失败，请重试（${(e as Error).message}）`)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="min-h-dvh bg-[#e4e4df] pb-28 text-[#151515]">
      <header className="mx-auto flex max-w-md items-center justify-between px-5 pt-5 pb-3">
        <div className="flex flex-col">
          <span className="text-[11px] tracking-[0.22em] text-neutral-500" style={{ fontFamily: FONT_MONO }}>
            CS-01 · I'M IN
          </span>
          <h1 className="text-xl font-bold tracking-tight">我报名了 · 12.27 见</h1>
        </div>
        <button
          type="button"
          disabled={busy}
          onClick={() => void save(true)}
          data-testid="me-share"
          style={{ fontFamily: FONT_MONO }}
          className="rounded-md bg-[#121211] px-2.5 py-1.5 text-[11px] font-bold tracking-[0.16em] text-[#ffd400] active:bg-black disabled:opacity-60">
          SHARE
        </button>
      </header>

      <main className="mx-auto flex max-w-md flex-col gap-5 px-4">
        <ScaledPoster>
          <div ref={posterRef} data-testid="me-poster" style={{ width: POSTER_W, height: POSTER_H }}>
            <Poster data={{ name: s.name, tag: s.tag, line, no: s.no, dark: s.dark }} qr={REGISTER_URL} />
          </div>
        </ScaledPoster>

        <section className="flex flex-col gap-5 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5">
          <label className="flex flex-col gap-2">
            <span className="flex items-baseline justify-between text-sm font-semibold">
              昵称
              <span className="text-xs font-normal text-neutral-400" style={{ fontFamily: FONT_MONO }}>
                {Math.ceil(units(s.name))}/{NICK_MAX}
              </span>
            </span>
            <input
              ref={nameRef}
              data-testid="me-name"
              value={s.name}
              placeholder="海报上显示的名字"
              autoComplete="off"
              enterKeyHint="done"
              onChange={(e) => patch({ name: cleanText(e.target.value, NICK_MAX) })}
              className={cn(
                'h-12 rounded-xl border px-4 text-base outline-none focus:border-neutral-900',
                nameBad ? 'border-red-400 bg-red-50' : 'border-neutral-300 bg-white'
              )}
            />
            {nameBad && <span className="text-xs text-red-600">这个昵称不太适合上海报，换一个吧</span>}
          </label>

          <div className="flex flex-col gap-2">
            <span className="text-sm font-semibold">身份</span>
            <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="身份">
              {(TAGS.includes(s.tag) ? TAGS : [s.tag, ...TAGS]).map((t) => (
                <Chip key={t} on={s.tag === t} onClick={() => patch({ tag: t })}>
                  {t}
                </Chip>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <span className="text-sm font-semibold">一句话</span>
            <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="一句话">
              {LINES.map((l, i) => (
                <Chip key={l} on={s.preset === i} onClick={() => patch({ preset: i })}>
                  {l}
                </Chip>
              ))}
              <Chip on={s.preset < 0} onClick={() => patch({ preset: -1 })}>
                ✎ 自己写
              </Chip>
            </div>
            {s.preset < 0 && (
              <label className="mt-1 flex flex-col gap-1.5">
                <input
                  data-testid="me-custom"
                  value={s.custom}
                  placeholder={`最多 ${LINE_MAX} 个字`}
                  autoComplete="off"
                  onChange={(e) => patch({ custom: cleanText(e.target.value, LINE_MAX) })}
                  className={cn(
                    'h-12 rounded-xl border px-4 text-base outline-none focus:border-neutral-900',
                    lineBad ? 'border-red-400 bg-red-50' : 'border-neutral-300 bg-white'
                  )}
                />
                <span className={cn('text-xs', lineBad ? 'text-red-600' : 'text-neutral-400')}>
                  {lineBad ? '这句不太适合上海报，换个说法吧' : `${Math.ceil(units(s.custom))}/${LINE_MAX}`}
                </span>
              </label>
            )}
          </div>

          <p className="flex items-start gap-2 text-xs leading-relaxed text-neutral-500">
            <span className="mt-1 inline-block size-1.5 shrink-0 rounded-full bg-[#3ddc6f]" />
            图片在这台手机上生成，昵称不会上传，也不会出现在链接里。
          </p>
        </section>
      </main>

      <div className="fixed inset-x-0 bottom-0 z-10 border-t border-black/10 bg-[#e4e4df]/95 backdrop-blur">
        <div className="mx-auto flex max-w-md flex-col gap-2 px-4 pt-3 pb-[max(12px,env(safe-area-inset-bottom))]">
          {error && (
            <span role="alert" className="text-center text-sm font-medium text-red-600">
              {error}
            </span>
          )}
          <div className="flex gap-3">
            <button
              type="button"
              data-testid="me-again"
              onClick={again}
              className="h-12 flex-1 rounded-xl border border-neutral-400 bg-white text-base font-semibold active:bg-neutral-100">
              再换一个
            </button>
            <button
              type="button"
              data-testid="me-save"
              disabled={busy}
              onClick={() => void save()}
              className="h-12 flex-[1.4] rounded-xl bg-[#121211] text-base font-semibold text-white active:bg-black disabled:opacity-60">
              {busy ? '正在生成…' : '保存图片'}
            </button>
          </div>
        </div>
      </div>

      {result && (
        <div
          className="fixed inset-0 z-20 flex flex-col items-center justify-center gap-4 bg-black/85 p-6"
          role="dialog"
          aria-label="保存图片">
          <img
            src={result}
            alt="我报名了海报"
            data-testid="me-result"
            className="max-h-[72dvh] w-auto max-w-full rounded-lg shadow-2xl"
            style={{ WebkitTouchCallout: 'default' }}
          />
          <p className="text-center text-sm leading-relaxed text-white/90">
            {WECHAT
              ? '长按图片保存或转发，发到朋友圈'
              : shareTarget
                ? '点「分享」发到朋友圈，或长按图片保存到相册'
                : '已开始下载；也可以长按图片保存到相册'}
          </p>
          {s.no && (
            <p className="text-center text-xs leading-relaxed text-[#ffd400]">
              现场会从报名观众里抽 3 个报名编号，送 AI Passport
            </p>
          )}
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => setResult(null)}
              className="h-11 rounded-xl border border-white/30 px-5 text-sm font-semibold text-white">
              返回修改
            </button>
            <button
              type="button"
              onClick={again}
              className="h-11 rounded-xl border border-white/30 px-5 text-sm font-semibold text-white">
              再换一个
            </button>
            {shareTarget && (
              <button
                type="button"
                onClick={() => void shareFile(shareTarget)}
                className="h-11 rounded-xl bg-[#ffd400] px-5 text-sm font-bold text-[#121211]">
                分享
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

/** The true-size poster scaled to the column width (export captures the unscaled node, so export == preview). */
function ScaledPoster({ children }: { children: ReactNode }) {
  const host = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(0.3)
  useLayoutEffect(() => {
    const el = host.current
    if (!el) return
    const fit = () => setScale(el.clientWidth / POSTER_W)
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return (
    <div
      ref={host}
      data-testid="me-preview-host"
      className="relative w-full overflow-hidden rounded-xl shadow-xl"
      style={{ height: POSTER_H * scale }}>
      <div
        className="origin-top-left"
        data-testid="me-preview-card"
        style={{ width: POSTER_W, height: POSTER_H, transform: `scale(${scale})` }}>
        {children}
      </div>
    </div>
  )
}

function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={on}
      onClick={onClick}
      className={cn(
        'rounded-full px-3.5 py-2 text-sm font-medium transition-colors',
        on ? 'bg-[#121211] text-[#ffd400]' : 'bg-neutral-100 text-neutral-700 ring-1 ring-black/5 active:bg-neutral-200'
      )}>
      {children}
    </button>
  )
}
