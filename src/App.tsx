import { LazyMotion, MotionConfig } from 'framer-motion'
import { lazy, Suspense, useLayoutEffect } from 'react'
import { BrowserRouter, Route, Routes, useLocation, useMatch, useSearchParams } from 'react-router-dom'

import ScrollToTop from '@/components/ScrollToTop'
import SimpleHeader from '@/components/website/SimpleHeader.tsx'
import AgentsHome from '@/pages/home-agents'
import LegacySubscriptionRedirect from '@/pages/subscription/legacy-redirect'

// Load each secondary route only when it is visited.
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
const LightHome = lazy(() => import('@/pages/home-light'))
const FloraHome = lazy(() => import('@/pages/home-flora'))
const WorkspaceHome = lazy(() => import('@/pages/home'))
const loadMotionFeatures = () => import('@/lib/motion-features').then((module) => module.default)

function useHomepageDesign() {
  const { pathname, search } = useLocation()
  if (pathname !== '/') return null
  const design = new URLSearchParams(search).get('design')
  return design === 'light' || design === 'flora' || design === 'workspace' ? design : 'agents'
}

// Keep the document background in sync even on routes that render their own header.
function RouteTheme() {
  const [params] = useSearchParams()
  const dark = params.get('theme') === 'dark'

  useLayoutEffect(() => {
    const root = document.documentElement.classList
    root.toggle('light', !dark)
    root.toggle('dark', dark)
  }, [dark])

  return null
}

function WebsiteHeader() {
  const design = useHomepageDesign()
  const mobile = useMatch('/mobile')
  const subscription = useMatch('/subscription')
  const articles = useMatch('/resources/articles')
  if (mobile || subscription || articles || design === 'light' || design === 'agents') return null
  return <SimpleHeader />
}

function Homepage() {
  const design = useHomepageDesign()
  if (design === 'workspace') return <WorkspaceHome />
  if (design === 'flora') return <FloraHome />
  return design === 'light' ? <LightHome /> : <AgentsHome />
}

function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <RouteTheme />
        <ScrollToTop />
        <WebsiteHeader />
        <div id="site-content" tabIndex={-1} className="min-h-dvh">
          <Suspense fallback={null}>
            <Routes>
              <Route
                path="/"
                element={
                  <LazyMotion features={loadMotionFeatures} strict>
                    <Homepage />
                  </LazyMotion>
                }
              />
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
              <Route path="/resources/articles" element={<ArticlesPage />} />
              <Route path="/resources/articles/:slug" element={<ComparePage />} />
              <Route path="/resources/use-cases/ai-ppt" element={<AiPptUseCasePage />} />
              <Route path="/compare/:slug" element={<LegacyCompareRedirect />} />
              <Route path="/404" element={<NotFoundPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Suspense>
        </div>
      </BrowserRouter>
    </MotionConfig>
  )
}

export default App
