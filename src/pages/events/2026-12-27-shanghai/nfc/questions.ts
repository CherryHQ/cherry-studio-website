import { FAVORITES } from './data'
import { MEMORY, MEMORY_UNKNOWN } from './play'

/** Same-origin Ops route (nginx.conf / scripts/website-worker.mjs / vite.config.ts proxy it to Ops). */
const SURVEY_API = '/api/events/2026-12-27-shanghai/survey'

export interface Question {
  /** Key in the request body. */
  field: string
  title: string
  /** Must match the lists in Ops internal/event/survey.go. */
  options?: readonly string[]
}

export const F_MEMORY = 'memory'
/** The 纪念编号 on the name sticker: Ops takes one answer per number, whatever the browser. */
export const F_NO = 'no'
export const isNo = (value?: string) => /^\d{4}$/.test(value ?? '')

/** No options = 1 to 5 stars, except the 纪念编号. */
export const QUESTIONS: Question[] = [
  { field: 'rating', title: '今天整体打几星？' },
  { field: 'favorite', title: '最喜欢哪个环节？', options: FAVORITES },
  { field: F_MEMORY, title: '你的电脑内存多大？', options: [...MEMORY.map((m) => m.label), MEMORY_UNKNOWN] },
  { field: 'tryLocal', title: '回去会装本地模型试试吗？', options: ['会', '可能', '暂时不会'] },
  { field: 'recommend', title: '愿意把 Cherry Studio 推荐给朋友吗？' },
  { field: F_NO, title: '你的纪念编号？' }
]

const RETRY_MS = [1000, 2500]

/**
 * Sends the answers. `message` is '' once they are stored. `unsure`: a send got no clear reply, so it may have been
 * stored; the number then counting as used means it was.
 */
export async function submitSurvey(answers: Record<string, string>, unsure: boolean) {
  const body = JSON.stringify(
    Object.fromEntries(
      QUESTIONS.map((q) => [q.field, q.options || q.field === F_NO ? answers[q.field] : Number(answers[q.field])])
    )
  )
  for (let attempt = 0; ; attempt++) {
    const res = await fetch(SURVEY_API, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body
    }).catch(() => null)
    const data = (await res?.json().catch(() => null)) as
      | { ok?: boolean; error?: string; message?: string }
      | null
      | undefined
    if ((res?.ok && data?.ok) || (unsure && data?.error === 'used_no')) return { message: '', unsure: false }
    // The whole room submits at once: a busy moment is retried here instead of shown.
    const busy = !res || res.status >= 502
    unsure ||= busy
    if (!busy || attempt >= RETRY_MS.length)
      return {
        message: res ? (data?.message ?? '网络开小差了，请再点一次') : '网络不太好，请检查网络后再点一次',
        unsure
      }
    await new Promise((resolve) => setTimeout(resolve, RETRY_MS[attempt]))
  }
}
