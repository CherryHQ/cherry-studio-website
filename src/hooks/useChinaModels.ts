import { useEffect, useState } from 'react'

import { fetchWebsiteConfigs } from '@/assets/js/website-api'
import { type ChinaModels, featuredChinaModels } from '@/content/chinaModels'

declare const __CHINA_MODEL_SNAPSHOT__: ChinaModels

const catalog = __CHINA_MODEL_SNAPSHOT__

export function useChinaModels() {
  const [order, setOrder] = useState<unknown>()
  useEffect(() => {
    let active = true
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
  }, [])
  return { count: catalog.count, families: featuredChinaModels(catalog, order) }
}
