import { useEffect } from 'react'

import WebsiteBanner from '@/components/website/WebsiteBanner'
import { usePageMeta } from '@/hooks/usePageMeta'
import { getDocsUrl } from '@/utils/urls'
import { PaperHome } from './PaperHome'
import { PaperNavigation } from './PaperNavigation'
import { ProductHero, productTheme, useProductSettings } from './ProductLayout'

export default function AgentsHome() {
  usePageMeta('home')
  const { language, zh, dark, c, toggle } = useProductSettings()

  // The initial hash can arrive before the homepage has mounted.
  useEffect(() => {
    const id = window.location.hash.slice(1)
    if (
      id.startsWith('example-') ||
      id.startsWith('feature-') ||
      ['workspace', 'practice', 'testimonials', 'contributors', 'Community'].includes(id)
    ) {
      document.getElementById(id)?.scrollIntoView({ behavior: 'instant' })
    }
  }, [])

  return (
    <div id="agents" lang={language} data-zh={zh} data-dark={dark} className={productTheme(dark)}>
      <PaperNavigation language={language} c={c} dark={dark} toggle={toggle} />
      <main id="paper-content" tabIndex={-1}>
        <WebsiteBanner />
        <ProductHero zh={zh} dark={dark} headline={c.headline} alternate={c.mobile} />
        <PaperHome c={c} docs={getDocsUrl(language)} language={language} />
      </main>
    </div>
  )
}
