import { LazyMotion, MotionConfig } from 'framer-motion'
import type { FC } from 'react'

import { usePageMeta } from '@/hooks/usePageMeta'
import CapabilitiesSection from './components/CapabilitiesSection'
import CommunitySection from './components/CommunitySection'
import ContributorsSection from './components/ContributorsSection'
import FAQSection from './components/FAQSection'
import HeroSection from './components/HeroSection'
import HomeBanner from './components/HomeBanner'
import HomeFooter from './components/HomeFooter'
import HomeHeader from './components/HomeHeader'
import ProvidersSection from './components/ProvidersSection'
import TestimonialsSection from './components/TestimonialsSection'
import WhySection from './components/WhySection'

const loadFeatures = () => import('@/lib/motion-features').then((module) => module.default)

const HomePage: FC = () => {
  usePageMeta('home')

  return (
    <MotionConfig reducedMotion="user">
      <LazyMotion features={loadFeatures} strict>
        <div className="home-design min-h-screen bg-background text-foreground">
          <HomeHeader />
          <main id="home-content" tabIndex={-1}>
            <HomeBanner />
            <HeroSection />
            <ProvidersSection />
            <CapabilitiesSection />
            <WhySection />
            <TestimonialsSection />
            <ContributorsSection />
            <FAQSection />
            <CommunitySection />
          </main>
          <HomeFooter />
        </div>
      </LazyMotion>
    </MotionConfig>
  )
}

export default HomePage
