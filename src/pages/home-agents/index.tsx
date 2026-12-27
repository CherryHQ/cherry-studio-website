import { useTranslation } from 'react-i18next'

import WebsiteBanner from '@/components/website/WebsiteBanner'
import { usePageMeta } from '@/hooks/usePageMeta'
import { getDocsUrl } from '@/utils/urls'
import type { Copy } from './assets'
import { PaperHome } from './PaperHome'
import { PaperNavigation } from './PaperNavigation'
import { ProductHero, productTheme, useProductSettings } from './ProductLayout'

export default function AgentsHome() {
  usePageMeta('home')
  const { language, zh, dark } = useProductSettings()
  const { t } = useTranslation()
  const c = t('agents_home', { returnObjects: true }) as Copy

  return (
    <div id="agents" lang={language} data-zh={zh} data-dark={dark} className={productTheme(dark)}>
      <PaperNavigation />
      <main id="paper-content" tabIndex={-1}>
        <WebsiteBanner />
        <ProductHero zh={zh} dark={dark} headline={c.headline} alternate={c.mobile} />
        <PaperHome c={c} docs={getDocsUrl(language)} language={language} />
      </main>
    </div>
  )
}
