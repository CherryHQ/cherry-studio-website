import { MotionConfig } from 'framer-motion'
import { lazy, Suspense } from 'react'
import { BrowserRouter, Route, Routes, useLocation, useMatch } from 'react-router-dom'

import LoadBoundary from '@/components/LoadBoundary'
import ScrollToTop from '@/components/ScrollToTop'
import Footer from '@/components/website/Footer'
import { SiteTheme } from '@/hooks/useSiteDark'
import AgentsHome from '@/pages/home-agents'
import { PaperNavigation } from '@/pages/home-agents/PaperNavigation'
import LegacySubscriptionRedirect from '@/pages/subscription/legacy-redirect'

// Load each secondary route only when it is visited.
const VideosPage = lazy(() => import('@/pages/resources/videos'))
const ArticlesPage = lazy(() => import('@/pages/resources/articles'))
const AiPptUseCasePage = lazy(() => import('@/pages/resources/use-cases/ai-ppt'))
const CareersPage = lazy(() => import('@/pages/careers'))
const ComparePage = lazy(() => import('@/pages/compare'))
const LegacyCompareRedirect = lazy(() =>
  import('@/pages/compare').then(({ LegacyCompareRedirect }) => ({ default: LegacyCompareRedirect }))
)
const DownloadPage = lazy(() => import('@/pages/download'))
const SubscriptionPage = lazy(() => import('@/pages/subscription'))
const SubscriptionFaqPage = lazy(() => import('@/pages/subscription/faq'))
const SubscriptionUsagePage = lazy(() => import('@/pages/subscription/usage'))
const ThemePage = lazy(() => import('@/pages/theme'))
const NotFoundPage = lazy(() => import('@/pages/not-found'))
const MobilePage = lazy(() => import('@/pages/mobile'))

function RouteBoundary({ children }: { children: React.ReactNode }) {
  const { pathname } = useLocation()
  return <LoadBoundary resetKey={pathname}>{children}</LoadBoundary>
}

function WebsiteHeader() {
  const home = useMatch('/')
  const mobile = useMatch('/mobile')
  const subscription = useMatch('/subscription')
  const articles = useMatch('/resources/articles')
  if (home || mobile || subscription || articles) return null
  return <PaperNavigation fixed mainId="site-content" />
}

function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <SiteTheme>
          <WebsiteHeader />
          <div id="site-content" tabIndex={-1} className="min-h-dvh">
            <RouteBoundary>
              <Suspense fallback={null}>
                <ScrollToTop />
                <Routes>
                  <Route path="/" element={<AgentsHome />} />
                  <Route path="/download" element={<DownloadPage />} />
                  <Route path="/download/v1" element={<DownloadPage edition="v1" />} />
                  <Route path="/download/v2" element={<DownloadPage edition="v2" />} />
                  <Route path="/mobile" element={<MobilePage />} />
                  <Route path="/subscription" element={<SubscriptionPage />} />
                  <Route path="/flash" element={<LegacySubscriptionRedirect to="/subscription" />} />
                  <Route path="/subscription/usage" element={<SubscriptionUsagePage />} />
                  <Route path="/flash/usage" element={<LegacySubscriptionRedirect to="/subscription/usage" />} />
                  <Route path="/subscription/faq" element={<SubscriptionFaqPage />} />
                  <Route path="/theme" element={<ThemePage />} />
                  <Route path="/careers" element={<CareersPage />} />
                  <Route path="/resources/videos" element={<VideosPage />} />
                  <Route path="/resources/articles" element={<ArticlesPage />} />
                  <Route path="/resources/articles/:slug" element={<ComparePage />} />
                  <Route path="/resources/use-cases/ai-ppt" element={<AiPptUseCasePage />} />
                  <Route path="/compare/:slug" element={<LegacyCompareRedirect />} />
                  <Route path="/404" element={<NotFoundPage />} />
                  <Route path="*" element={<NotFoundPage />} />
                </Routes>
                <Footer />
              </Suspense>
            </RouteBoundary>
          </div>
        </SiteTheme>
      </BrowserRouter>
    </MotionConfig>
  )
}

export default App
