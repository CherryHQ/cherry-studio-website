import { useEffect, useState } from 'react'

import { fetchWebsiteConfigs } from '@/assets/js/website-api'
import { type ChinaModels, featuredChinaModels, summarizeChinaModels } from '@/content/chinaModels'

declare const __CHINA_MODEL_SNAPSHOT__: ChinaModels

let snapshot = __CHINA_MODEL_SNAPSHOT__
let expires = 0
let pending: Promise<ChinaModels> | undefined

function loadCatalog() {
  if (Date.now() < expires) return Promise.resolve(snapshot)
  pending ??= fetch('/docs/models-search/zh-cn.json', { signal: AbortSignal.timeout(8000) })
    .then(async (response) => {
      const catalog = response.ok && summarizeChinaModels(await response.json())
      if (catalog) {
        snapshot = catalog
        expires = Date.now() + 5 * 60_000
      }
      return snapshot
    })
    .catch(() => snapshot)
    .finally(() => {
      pending = undefined
    })
  return pending
}

export function useChinaModels(language: string) {
  const enabled = language.startsWith('zh')
  const [catalog, setCatalog] = useState(snapshot)
  const [order, setOrder] = useState<unknown>()
  useEffect(() => {
    if (!enabled) return
    let active = true
    loadCatalog().then((value) => {
      if (active) setCatalog(value)
    })
    fetchWebsiteConfigs()
      .then((configs) => {
        if (active) setOrder(configs['home.featured_models_cn'])
      })
      .catch(() => {
        // The optional ordering should never block the model list.
      })
    return () => {
      active = false
    }
  }, [enabled])
  return enabled ? { count: catalog.count, families: featuredChinaModels(catalog, order) } : null
}
