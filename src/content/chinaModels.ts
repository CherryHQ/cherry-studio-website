// The search index uses the registry's ownedBy value, not the service hosting the model.
const domesticOwners = new Set([
  'alibaba',
  'baai',
  'baidu',
  'bailing',
  'bytedance',
  'deepseek',
  'kling',
  'meituan',
  'minimax',
  'moonshot',
  'stepfun',
  'streamlake',
  'tencent',
  'vidu',
  'xiaomi',
  'youdao',
  'zhipu'
])

// Only these families have approved labels and logos on the Chinese product pages.
const families = [
  { owner: 'deepseek', name: 'DeepSeek', label: 'DeepSeek' },
  { owner: 'alibaba', name: 'Qwen', label: '通义千问' },
  { owner: 'minimax', name: 'MiniMax', label: 'MiniMax' },
  { owner: 'moonshot', name: 'Kimi', label: 'Kimi' },
  { owner: 'bytedance', name: 'Doubao', label: '豆包' },
  { owner: 'zhipu', name: 'GLM', label: 'GLM' },
  { owner: 'tencent', name: 'Hunyuan', label: '混元' }
] as const

export function summarizeChinaModels(data: unknown) {
  if (!data || typeof data !== 'object' || !('models' in data) || !Array.isArray(data.models)) return null
  const ids = new Set<string>()
  const available = new Set<string>()
  for (const model of data.models) {
    if (
      !model ||
      typeof model.id !== 'string' ||
      !model.id.trim() ||
      typeof model.name !== 'string' ||
      !model.name.trim() ||
      !domesticOwners.has(model.provider)
    )
      continue
    ids.add(model.id.trim())
    const family = families.find(({ owner }) => owner === model.provider)
    if (family && model.name.toLowerCase().startsWith(family.name.toLowerCase())) available.add(family.name)
  }
  if (!ids.size || !available.size) return null
  return { count: ids.size, families: families.filter(({ name }) => available.has(name)) }
}

export type ChinaModels = NonNullable<ReturnType<typeof summarizeChinaModels>>

// Ops can select and order families, but never inject labels or image URLs.
export function featuredChinaModels(catalog: ChinaModels, order: unknown) {
  if (!Array.isArray(order)) return catalog.families
  const selected = new Set<ChinaModels['families'][number]>()
  for (const value of order) {
    if (typeof value !== 'string') continue
    const family = catalog.families.find(({ name }) => name.toLowerCase() === value.trim().toLowerCase())
    if (family) selected.add(family)
  }
  return selected.size ? [...selected] : catalog.families
}
