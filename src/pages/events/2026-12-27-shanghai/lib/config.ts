import { isBlocked } from './signup'

export { NICK_MAX } from './signup'

/** The signup page behind the poster's QR. */
export const REGISTER_URL = 'https://cherryai.com.cn/events/2026-12-27-shanghai/join'
/** Same-origin Ops route (nginx.conf / scripts/website-worker.mjs / vite.config.ts proxy it to Ops). */
export const REGISTER_API = '/api/events/2026-12-27-shanghai/register'

/** A yes/no flag that this browser has signed up (shows the poster instead of the form). */
export const JOINED_KEY = 'cs-join:v1'
/** The poster editor's state (nickname, tag, line, 报名编号): stored only in this browser, never uploaded. */
export const ME_KEY = 'cs-me:v1'

export const LINE_MAX = 16

export const TAGS = ['开发者', 'AI 玩家', '学生', '产品人', '设计师', '创业者', '媒体', '受邀嘉宾']
/** A self-described identity (the signup form's 「其他」 text) fits the badge at this width. */
export const TAG_MAX = 6

export const LINES = [
  '我的 AI 住在本地',
  '断网也能干活',
  '算力在手，模型在家',
  '数据不出门，灵感不断线',
  '本地跑，不排队',
  '来听企业版分享',
  '带上问题去考倒模型',
  '让 AI 回到指尖'
]

/** Public copy only: the district, never the venue or street address. */
export const PUBLIC = {
  place: '上海 · 徐汇龙华',
  day: '周日 · 14:00–17:40',
  event: '端侧 AI 开发者开放日',
  talk: '圆桌：本地模型的机遇与挑战'
}

/** Letters, digits, CJK, spaces and a few separators; drops emoji and symbols the pixel font can't draw. */
export const cleanText = (text: string, max: number) => {
  let out = ''
  for (const ch of text.replace(/[^\p{L}\p{N} _\-.·，,！!？?、]/gu, '').replace(/\s+/g, ' ')) {
    if (units(out + ch) > max) break
    out += ch
  }
  return out
}

/** Display width in CJK cells: ASCII counts half (so a Latin name can be twice as long). */
export const units = (text: string) => [...text].reduce((n, ch) => n + (/[\x20-\x7e]/.test(ch) ? 0.5 : 1), 0)

export const blocked = (text: string) => Boolean(text.trim()) && isBlocked(text)
