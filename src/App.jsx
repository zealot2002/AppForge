import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Home from './pages/Home'
import AssetsPage from './pages/AssetsPage'
import ConvertPage from './pages/ConvertPage'
import FormatPage from './pages/FormatPage'
import AlgorithmsPage from './pages/AlgorithmsPage'
import TemplatesPage from './pages/TemplatesPage'
import StandardsPage from './pages/StandardsPage'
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
        <Route path="/format" element={<FormatPage />} />
        <Route path="/algorithms" element={<AlgorithmsPage />} />
        <Route path="/templates" element={<TemplatesPage />} />
        <Route path="/standards" element={<StandardsPage />} />
        <Route path="/articles" element={<ArticlesPage />} />
        <Route path="/more" element={<MorePage />} />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="/terms" element={<Terms />} />
        <Route path="/disclaimer" element={<Disclaimer />} />
      </Routes>
    </BrowserRouter>
  )
}
