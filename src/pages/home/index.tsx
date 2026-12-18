import { type FC, lazy, Suspense } from 'react'

import WebsiteBanner from '@/components/website/WebsiteBanner'
import { usePageMeta } from '@/hooks/usePageMeta'
import ContributorsSection from './components/ContributorsSection'
import FAQSection from './components/FAQSection'
import HeroSection from './components/HeroSection'
import HomeDownloadSection from './components/HomeDownloadSection'
import { AgentSection, ProductSections } from './components/ProductSections'
import ProvidersSection from './components/ProvidersSection'
import { useFeatureReveals } from './components/useFeatureReveals'
import { HomeDesignContext, useLocalizedDesign } from './components/useHomeDesign'

const TestimonialsSection = lazy(() => import('./components/TestimonialsSection'))

const HomePage: FC = () => {
  usePageMeta('home')

  const design = useLocalizedDesign()
  const content = useFeatureReveals()
  return (
    <HomeDesignContext.Provider value={design}>
      <div className="home-design min-h-screen overflow-clip bg-background text-foreground dark:[--background:#07080a]! dark:[--foreground:#f6f6f7]! dark:[--muted-foreground:#a3a4ae]!">
        <main ref={content} id="home-content" tabIndex={-1} className="pt-16 md:pt-[72px]">
          <WebsiteBanner />
          <HeroSection />
          <ProvidersSection />
          <AgentSection />
          <ProductSections />
          <Suspense fallback={<div className="min-h-[760px]" />}>
            <TestimonialsSection />
          </Suspense>
          <ContributorsSection />
          <FAQSection />
          <HomeDownloadSection />
        </main>
      </div>
    </HomeDesignContext.Provider>
  )
}

export default HomePage
