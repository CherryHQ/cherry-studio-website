import { lazy, Suspense } from 'react'
import { BrowserRouter, Outlet, Route, Routes } from 'react-router-dom'

import ScrollToTop from '@/components/ScrollToTop'
import SimpleHeader from '@/components/website/SimpleHeader.tsx'
import { ThemeProvider } from '@/contexts/ThemeContext'
import CareersPage from '@/pages/careers'
import ComparePage, { LegacyCompareRedirect } from '@/pages/compare'
import DownloadPage from '@/pages/download'
import HomePage from '@/pages/home'
import MobilePage from '@/pages/mobile'
import NotFoundPage from '@/pages/not-found'
import ArticlesPage from '@/pages/resources/articles'
import AiPptUseCasePage from '@/pages/resources/use-cases/ai-ppt'
import SubscriptionPage from '@/pages/subscription'
import SubscriptionFaqPage from '@/pages/subscription/faq'
import LegacySubscriptionRedirect from '@/pages/subscription/legacy-redirect'
import SubscriptionUsagePage from '@/pages/subscription/usage'
import ThemePage from '@/pages/theme'

// Event pages are standalone mobile pages with their own fonts and chrome; load them only on their routes.
const Event1227JoinPage = lazy(() => import('@/pages/events/2026-12-27-shanghai/join'))
const Event1227MePage = lazy(() => import('@/pages/events/2026-12-27-shanghai/me'))

function SiteLayout() {
  return (
    <>
      <SimpleHeader />
      <Outlet />
    </>
  )
}

function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <ScrollToTop />
        <Routes>
          <Route
            path="/events/2026-12-27-shanghai/join"
            element={
              <Suspense fallback={null}>
                <Event1227JoinPage />
              </Suspense>
            }
          />
          <Route
            path="/events/2026-12-27-shanghai/me"
            element={
              <Suspense fallback={null}>
                <Event1227MePage />
              </Suspense>
            }
          />
          <Route element={<SiteLayout />}>
            <Route path="/" element={<HomePage />} />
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
          </Route>
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  )
}

export default App
