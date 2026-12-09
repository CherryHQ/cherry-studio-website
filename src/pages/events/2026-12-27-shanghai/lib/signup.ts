// Client copy of the signup rules in amd-cherry-deck api/_signup.js + api/_moderation.js (the Vercel server
// re-validates every field). Keep option values and messages identical to the server's.

export interface SignupInput {
  name: string
  phone: string
  email: string
  wechat: string
  org: string
  role: string
  used: string
  sources: string[]
  question: string
  message: string
  /** Free text for 你的身份 = 其他 (optional). */
  roleOther: string
  /** Free text for 从哪里知道 ∋ 其他 (optional). */
  sourceOther: string
  consent: boolean
}
export type SignupField = keyof SignupInput
type TextField = Exclude<SignupField, 'role' | 'used' | 'sources' | 'consent'>

/** Option values must match the 报名 table's select options exactly. */
export const ROLES = ['开发者', '学生', '产品经理', '设计师', '创业者', '媒体', '其他']
export const USED = ['经常用', '用过几次', '还没用过']
export const SOURCES = ['公众号', '小红书', '朋友推荐', '开发者社群', 'X / Twitter', '其他']
export const OTHER = '其他'
export const MAX: Record<TextField, number> = {
  name: 20,
  phone: 20,
  email: 80,
  wechat: 40,
  org: 60,
  question: 200,
  message: 500,
  roleOther: 20,
  sourceOther: 20
}
/** Poster nickname limit (the server's danmaku nickname limit). */
export const NICK_MAX = 12

/** Blocked words (case-insensitive; spaces and separators are ignored when matching). */
const BLOCKLIST = [
  // profanity
  '傻逼',
  '煞笔',
  '沙比',
  '傻b',
  '操你',
  '草泥马',
  '尼玛',
  '你妈',
  '他妈',
  '妈的',
  '去死',
  '智障',
  '脑残',
  '贱人',
  'cnm',
  'nmsl',
  'fuck',
  'shit',
  'bitch',
  // ads / contact / scams
  '加微信',
  '加我微信',
  '微信号',
  '加v',
  '加vx',
  '加我v',
  '加群',
  '进群',
  '威信',
  '薇信',
  '加q',
  'qq群',
  '私聊',
  '私信我',
  '兼职',
  '刷单',
  '返利',
  '优惠券',
  '领券',
  '代购',
  '博彩',
  '赌博',
  '彩票',
  '色情',
  '约炮',
  '裸聊',
  '网贷',
  '套现',
  '贷款'
]
const PATTERNS = [/https?:\/\//i, /www\./i, /[a-z0-9-]+\.(com|cn|net|org|top|xyz|io|cc|me|vip|shop|site)\b/i, /\d{7,}/]
// Mainland mobile, also when split by spaces or dashes.
const MOBILE = /1[3-9]\d{9}/

const squash = (s: string) => s.toLowerCase().replace(/[\s._\-*·•|/\\,，。、'"`~]+/g, '')

/** True if `text` contains a blocked word, link or contact number. */
export function isBlocked(text: string) {
  const flat = squash(text)
  if (BLOCKLIST.some((w) => flat.includes(squash(w)))) return true
  return PATTERNS.some((re) => re.test(text)) || MOBILE.test(flat)
}

const PHONE = /^1\d{10}$/
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const len = (s: string) => [...s].length
/** Drops spaces / dashes and a leading +86, so pasted numbers still pass. */
const normalizePhone = (v: string) =>
  v
    .trim()
    .replace(/[\s-]/g, '')
    .replace(/^\+?86(?=1\d{10}$)/, '')

/** Per-field error messages; an empty object means valid. */
export function signupErrors(b: SignupInput) {
  const e: Partial<Record<SignupField, string>> = {}
  const need = (key: TextField, empty: string) => {
    const v = b[key].trim()
    if (!v) e[key] = empty
    else if (len(v) > MAX[key]) e[key] = `最多 ${MAX[key]} 个字`
  }
  need('name', '请填写姓名')
  const phone = normalizePhone(b.phone)
  if (!phone) e.phone = '请填写手机号'
  else if (!PHONE.test(phone)) e.phone = '请填写 11 位手机号'
  need('email', '请填写邮箱')
  if (!e.email && !EMAIL.test(b.email.trim())) e.email = '邮箱格式不对'
  need('wechat', '请填写微信号')
  need('org', '请填写公司或学校')
  if (!ROLES.includes(b.role)) e.role = '请选择你的身份'
  if (!USED.includes(b.used)) e.used = '请选择一项'
  if (!b.sources.some((s) => SOURCES.includes(s))) e.sources = '至少选一项'
  const optional: TextField[] = ['question', 'message']
  if (b.role === OTHER) optional.push('roleOther')
  if (b.sources.includes(OTHER)) optional.push('sourceOther')
  for (const key of optional) {
    const v = b[key].trim()
    if (len(v) > MAX[key]) e[key] = `最多 ${MAX[key]} 个字`
    else if (v && isBlocked(v)) e[key] = '请不要填写链接、电话号码或不当用语'
  }
  if (!b.consent) e.consent = '请阅读并同意个人信息使用说明'
  return e
}
