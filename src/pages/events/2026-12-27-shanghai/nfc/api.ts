/**
 * Client for the survey / redeem routes. When they are unreachable or not configured (404 / 405 / 503, e.g. before
 * the Ops routes ship) the page runs in 「演示模式」: everything is stored locally and the staff code is 0000.
 */

/** Same-origin Ops routes (nginx.conf / scripts/website-worker.mjs / vite.config.ts proxy them to Ops). */
const SURVEY_API = '/api/events/2026-12-27-shanghai/survey'
const REDEEM_API = '/api/events/2026-12-27-shanghai/redeem'

const STORE = 'cs-nfc:v1'
const DEMO_CODE = '0000'

export interface SurveyAnswers {
  rating: number
  favorites: string[]
  nps: number
  wish: string
  tryLocal: string
  advice: string
  contact: string
  consent: boolean
}

export interface Voucher {
  voucherId: string
  submittedAt: number
  redeemedAt?: number
  demo: boolean
}

interface Stored {
  deviceId: string
  voucher?: Voucher
}

function read(): Stored {
  try {
    const raw = JSON.parse(localStorage.getItem(STORE) ?? 'null') as Stored | null
    if (raw?.deviceId) return raw
  } catch {
    /* fall through */
  }
  const fresh: Stored = { deviceId: randomId(10) }
  localStorage.setItem(STORE, JSON.stringify(fresh))
  return fresh
}

function write(next: Stored) {
  localStorage.setItem(STORE, JSON.stringify(next))
}

function randomId(n: number) {
  const alphabet = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'
  const bytes = crypto.getRandomValues(new Uint8Array(n))
  return [...bytes].map((b) => alphabet[b % alphabet.length]).join('')
}

export const deviceId = () => read().deviceId
export const savedVoucher = () => read().voucher

type Result<T> = { kind: 'ok'; data: T } | { kind: 'demo' } | { kind: 'error'; status: number; message: string }

async function post<T>(path: string, body: unknown): Promise<Result<T>> {
  let res: Response
  try {
    res = await fetch(path, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body)
    })
  } catch {
    return { kind: 'demo' }
  }
  // No route here (dev server / static host) or not configured yet → demo mode.
  if (res.status === 404 || res.status === 405 || res.status === 503) return { kind: 'demo' }
  const json = (await res.json().catch(() => null)) as (T & { error?: string; message?: string }) | null
  if (!json) return { kind: 'demo' }
  if (!res.ok) return { kind: 'error', status: res.status, message: json.message ?? json.error ?? '提交失败' }
  return { kind: 'ok', data: json }
}

export async function submitSurvey(answers: SurveyAnswers): Promise<{ voucher?: Voucher; error?: string }> {
  const store = read()
  if (store.voucher) return { voucher: store.voucher }
  const res = await post<{ voucherId: string }>(SURVEY_API, { ...answers, deviceId: store.deviceId })
  if (res.kind === 'error') return { error: res.message }
  const voucher: Voucher =
    res.kind === 'ok'
      ? { voucherId: res.data.voucherId, submittedAt: Date.now(), demo: false }
      : { voucherId: `DEMO-${randomId(6)}`, submittedAt: Date.now(), demo: true }
  write({ ...store, voucher })
  return { voucher }
}

export type RedeemOutcome =
  | { ok: true; voucher: Voucher }
  | { ok: false; reason: 'code' | 'already' | 'rate' | 'other'; message: string }

export async function redeem(code: string): Promise<RedeemOutcome> {
  const store = read()
  const voucher = store.voucher
  if (!voucher) return { ok: false, reason: 'other', message: '还没有凭证' }
  if (voucher.redeemedAt) return { ok: false, reason: 'already', message: '这张凭证已核销' }
  const save = (redeemedAt: number): RedeemOutcome => {
    const next = { ...voucher, redeemedAt }
    write({ ...store, voucher: next })
    return { ok: true, voucher: next }
  }
  if (voucher.demo) {
    return code === DEMO_CODE ? save(Date.now()) : { ok: false, reason: 'code', message: '核销码错误' }
  }
  const res = await post<{ ok: boolean; redeemedAt: number }>(REDEEM_API, { voucherId: voucher.voucherId, code })
  if (res.kind === 'ok') return save(res.data.redeemedAt ?? Date.now())
  if (res.kind === 'demo') return { ok: false, reason: 'other', message: '网络异常，请稍后再试' }
  if (res.status === 401) return { ok: false, reason: 'code', message: '核销码错误' }
  if (res.status === 409) {
    save(Date.now())
    return { ok: false, reason: 'already', message: '这张凭证已核销' }
  }
  if (res.status === 429) return { ok: false, reason: 'rate', message: '尝试次数过多，请稍后再试' }
  return { ok: false, reason: 'other', message: res.message }
}
