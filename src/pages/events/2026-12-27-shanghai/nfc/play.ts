import { useEffect, useState } from 'react'

/** Everything a visitor does on this page. It lives in this browser; only the survey answers are sent. */
export interface Play {
  /** One of `MEMORY`'s labels, or 不清楚. */
  memory?: string
  /** Taps in the 5-second race. */
  taps?: number
  answers: Record<string, string>
  /** The 纪念编号 of a send that got no clear reply yet: its answers may already be stored. */
  unsure?: string
  /** When the survey was stored, in ms. */
  sentAt?: number
  /** When staff handed over the merch and tapped 核销 on this phone, in ms. */
  redeemedAt?: number
}

const KEY = 'cs-nfc:v1'

function load(): Play | null {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Play | null
    if (saved?.answers) return saved
  } catch {
    // Private mode or a broken entry: start fresh.
  }
  return null
}

export function usePlay() {
  const [play, setPlay] = useState<Play>(() => load() ?? { answers: {} })
  // Every NFC tap opens another tab: an older one must learn that the survey was sent or the merch handed over.
  useEffect(() => {
    const sync = () => setPlay((prev) => load() ?? prev)
    window.addEventListener('storage', sync)
    document.addEventListener('visibilitychange', sync)
    return () => {
      window.removeEventListener('storage', sync)
      document.removeEventListener('visibilitychange', sync)
    }
  }, [])
  const patch = (next: Partial<Play>) =>
    setPlay((prev) => {
      const merged = { ...prev, ...next }
      try {
        localStorage.setItem(KEY, JSON.stringify(merged))
      } catch {
        // Not persisted; the page still works until it is closed.
      }
      return merged
    })
  return [play, patch] as const
}

export type PatchPlay = ReturnType<typeof usePlay>[1]

/** Which local model a machine can take, by memory. 16 GB is an estimate, 32 and 64 GB were run by the team. */
export const MEMORY = [
  { label: '不到 16 GB', model: '', note: '本地模型会比较吃力。先用云端模型，今天可以到体验区上手锐龙 AI PC。' },
  { label: '16 GB', model: 'Qwen3.5 4B', note: '小模型够用：翻译、摘要、改写。按内存估算。' },
  { label: '32 GB', model: 'Qwen3.5 9B', note: '日常问答、整理文档都行。团队实测能跑。' },
  { label: '64 GB 以上', model: 'Qwen3.6 35B', note: '可以带着 Agent 干活了。团队实测能跑。' }
]
export const MEMORY_UNKNOWN = '不清楚'

export const modelFor = (memory?: string) => MEMORY.find((m) => m.label === memory)?.model ?? ''
