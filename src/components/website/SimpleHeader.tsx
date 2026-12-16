import { useLayoutEffect } from 'react'

import { PaperNavigation } from '@/pages/home-agents/PaperNavigation'
import { useProductSettings } from '@/pages/home-agents/ProductLayout'

export default function SimpleHeader() {
  const { language, c, dark, toggle } = useProductSettings()

  useLayoutEffect(() => {
    const root = document.documentElement.classList
    root.toggle('light', !dark)
    root.toggle('dark', dark)
    return () => {
      root.remove('light')
      root.add('dark')
    }
  }, [dark])

  return <PaperNavigation fixed mainId="site-content" language={language} c={c} dark={dark} toggle={toggle} />
}
