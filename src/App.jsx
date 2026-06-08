import { lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Home from './pages/Home'
import AssetsPage from './pages/AssetsPage'
import ConvertPage from './pages/ConvertPage'
import FormatPage from './pages/FormatPage'
import OpenApisPage from './pages/OpenApisPage'

const OcrPage = lazy(() => import('./pages/OcrPage'))
const ApkPage = lazy(() => import('./pages/ApkPage'))
import ArticlesPage from './pages/ArticlesPage'
import MorePage from './pages/MorePage'
import Privacy from './pages/Privacy'
import Terms from './pages/Terms'
import Disclaimer from './pages/Disclaimer'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/assets" element={<AssetsPage />} />
        <Route path="/convert" element={<ConvertPage />} />
        <Route
          path="/apk"
          element={
            <Suspense fallback={<div className="flex min-h-[40vh] items-center justify-center text-slate-500">…</div>}>
              <ApkPage />
            </Suspense>
          }
        />
        <Route
          path="/ocr"
          element={
            <Suspense fallback={<div className="flex min-h-[40vh] items-center justify-center text-slate-500">…</div>}>
              <OcrPage />
            </Suspense>
          }
        />
        <Route path="/format" element={<FormatPage />} />
        <Route path="/apis" element={<OpenApisPage />} />
        <Route path="/articles" element={<ArticlesPage />} />
        <Route path="/more" element={<MorePage />} />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="/terms" element={<Terms />} />
        <Route path="/disclaimer" element={<Disclaimer />} />
      </Routes>
    </BrowserRouter>
  )
}
