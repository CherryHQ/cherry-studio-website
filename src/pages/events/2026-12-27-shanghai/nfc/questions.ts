import { FAVORITES } from './data'
import { MEMORY, MEMORY_UNKNOWN } from './play'

/** Share link of the Feishu form that stores the answers. Empty = the page says the form is not open yet. */
export const SURVEY_FORM = ''

export interface Question {
  /** Column name in the Feishu form; must match exactly, or that answer is not carried over. */
  field: string
  title: string
  hint?: string
  /** Options must match the 单选 options in Feishu. No options = a text answer. */
  options?: readonly string[]
  layout?: 'list' | 'score'
  placeholder?: string
  optional?: boolean
  when?: (answers: Record<string, string>) => boolean
}

export const F_MEMORY = '电脑内存'
export const F_WISH = '最想交给本地AI的事'
const F_TRY = '会装本地模型吗'

export const QUESTIONS: Question[] = [
  { field: '整体感受', title: '今天来得值吗？', options: ['很值', '还不错', '一般', '不太值'] },
  { field: '最值的环节', title: '只能留一段，你留哪段？', options: FAVORITES },
  {
    field: F_MEMORY,
    title: '你平时用的电脑，内存多大？',
    options: [...MEMORY.map((m) => m.label), MEMORY_UNKNOWN]
  },
  { field: F_TRY, title: '回去会装一个本地模型试试吗？', options: ['会', '可能', '暂时不会'] },
  {
    field: '卡在哪',
    title: '主要卡在哪？',
    options: ['电脑不够', '不知道怎么装', '担心效果不好', '暂时用不上'],
    when: (a) => a[F_TRY] === '可能' || a[F_TRY] === '暂时不会'
  },
  {
    field: F_WISH,
    title: '最想把哪件事交给本地 AI？',
    placeholder: '比如：整理会议纪要，内容不出电脑',
    optional: true
  },
  {
    field: '推荐意愿',
    title: '有多大可能把 Cherry Studio 推荐给朋友？',
    hint: '0 完全不会，10 一定会',
    options: Array.from({ length: 11 }, (_, n) => String(n)),
    layout: 'score'
  },
  { field: '想说的话', title: '最后一句，想对我们说什么？', placeholder: '建议、吐槽、下次想听什么', optional: true }
]

export const askedOf = (answers: Record<string, string>) => QUESTIONS.filter((q) => !q.when || q.when(answers))

/** The Feishu form with the answers already filled in (`prefill_<column>`). */
export function formUrl(answers: Record<string, string>) {
  const url = new URL(SURVEY_FORM)
  for (const q of askedOf(answers)) if (answers[q.field]) url.searchParams.set(`prefill_${q.field}`, answers[q.field])
  // Feishu reads %20, not the + that URLSearchParams writes for a space.
  return url.href.replace(/\+/g, '%20')
}
