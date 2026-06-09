import { lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import AppLayout from './components/AppLayout'
import ScrollToTop from './components/ScrollToTop'
import Home from './pages/Home'
import AssetsPage from './pages/AssetsPage'
import ConvertPage from './pages/ConvertPage'
import FormatPage from './pages/FormatPage'
import OpenApisPage from './pages/OpenApisPage'
import ArticlesPage from './pages/ArticlesPage'
import Privacy from './pages/Privacy'
import Terms from './pages/Terms'
import Disclaimer from './pages/Disclaimer'
import FeedbackPage from './pages/FeedbackPage'
import NotFound from './pages/NotFound'

const OcrPage = lazy(() => import('./pages/OcrPage'))
const ApkPage = lazy(() => import('./pages/ApkPage'))

const pageFallback = (
  <div className="flex min-h-[40vh] items-center justify-center text-slate-500">…</div>
)

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <Routes>
        <Route element={<AppLayout wide />}>
          <Route path="/" element={<Home />} />
          <Route path="/assets" element={<AssetsPage />} />
          <Route path="/convert" element={<ConvertPage />} />
          <Route
            path="/apk"
            element={
              <Suspense fallback={pageFallback}>
                <ApkPage />
              </Suspense>
            }
          />
          <Route
            path="/ocr"
            element={
              <Suspense fallback={pageFallback}>
                <OcrPage />
              </Suspense>
            }
          />
          <Route path="/format" element={<FormatPage />} />
          <Route path="/apis" element={<OpenApisPage />} />
          <Route path="/articles" element={<ArticlesPage />} />
          <Route path="/feedback" element={<FeedbackPage />} />
          <Route path="*" element={<NotFound />} />
        </Route>
        <Route element={<AppLayout />}>
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="/disclaimer" element={<Disclaimer />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
