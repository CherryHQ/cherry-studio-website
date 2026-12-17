import { useEffect, useState } from 'react'

export interface Theme {
  id: string
  name: string
  author: string
  version: string
  title: string[] | string
  light_mode: boolean
  dark_mode: boolean
  light_pic?: string
  dark_pic?: string
  code: string
  cdn_link?: string | null
  date_created: string
}

export const categories = ['all', 'light', 'dark', 'effects', 'background'] as const
export type Category = (typeof categories)[number]
export const pageSize = 12

export function tagsOf(theme: Theme) {
  const tags = Array.isArray(theme.title) ? theme.title : [theme.title]
  return [...new Set(tags.filter(Boolean))]
}

function matches(theme: Theme, category: Category) {
  if (category === 'all') return true
  if (category === 'light') return theme.light_mode
  if (category === 'dark') return theme.dark_mode
  const text = [theme.name, ...tagsOf(theme)].join(' ')
  return category === 'effects'
    ? /动效|动态效果|动画|animation|animated/i.test(text)
    : /自定义.*背景|custom background/i.test(text)
}

export function searchParams(value: string) {
  const params = new URLSearchParams()
  const words = []
  for (const term of value.trim().split(/\s+/)) {
    if (!term) continue
    if (term.startsWith('#') || term.startsWith('@')) {
      const key = term.startsWith('#') ? 'tag' : 'author'
      if (term.length > 1 && !params.has(key)) params.set(key, term.slice(1))
    } else words.push(term)
  }
  if (words.length) params.set('search', words.join(' '))
  return params
}

const empty = { items: [] as Theme[], offset: 0, more: true }

// The API filters by text, author and tag. Keep fetched pages when changing
// categories, and continue scanning until there is a full page of matches.
export function useThemes(query: string, category: Category, count: number) {
  const [data, setData] = useState(empty)
  const [failed, setFailed] = useState(false)
  const matchesCategory = data.items.filter((item) => matches(item, category))
  const needsMore = data.more && matchesCategory.length < count
  const limit = category === 'all' ? pageSize : pageSize * 2

  useEffect(() => {
    if (!needsMore || failed) return
    const controller = new AbortController()
    async function load() {
      const params = new URLSearchParams(query)
      params.set('limit', String(limit))
      params.set('offset', String(data.offset))
      const response = await fetch(`/api/website/themes?${params}`, { signal: controller.signal })
      if (!response.ok) throw new Error(`HTTP ${response.status}`)
      const { items, total }: { items: Theme[]; total: number } = await response.json()
      if (!Array.isArray(items) || !Number.isFinite(total)) throw new Error('Invalid theme response')
      if (controller.signal.aborted) return
      const offset = data.offset + items.length
      const unique = new Map([...data.items, ...items].map((item) => [item.id, item]))
      setData({ items: [...unique.values()], offset, more: offset < total && unique.size > data.items.length })
    }
    load().catch(() => {
      if (!controller.signal.aborted) setFailed(true)
    })
    return () => controller.abort()
  }, [data, failed, limit, needsMore, query])

  return {
    items: matchesCategory.slice(0, count),
    hasMore: matchesCategory.length > count || data.more,
    loading: needsMore && !failed,
    failed: needsMore && failed,
    retry: () => setFailed(false)
  }
}
