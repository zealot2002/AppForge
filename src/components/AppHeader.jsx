import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import LanguageSwitcher from '@shared/components/LanguageSwitcher'
import FeedbackBoard from '@shared/components/FeedbackBoard'
import { VISIBLE_MODULES } from '../config/modules'
import { useI18n } from '../i18n'
import { trackNav } from '../utils/trackEvent'

function ModuleIcon({ icon, className = 'h-5 w-5' }) {
  const paths = {
    image: 'M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z',
    convert: 'M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15',
    apk: 'M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z',
    ocr: 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z',
    format: 'M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4',
    api: 'M8 9l3 3-3 3m5 0h3M5 20h14a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z',
    article: 'M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z',
    feedback: 'M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z',
    more: 'M12 6v6m0 0v6m0-6h6m-6 0H6',
  }
  const d = paths[icon] || paths.more
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d={d} />
    </svg>
  )
}

export default function AppHeader() {
  const location = useLocation()
  const { t, messages } = useI18n()
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <Link to="/" className="flex shrink-0 items-center gap-2 text-xl font-bold text-brand-700">
          <svg className="h-8 w-8" viewBox="0 0 32 32" fill="none" aria-hidden="true">
            <rect width="32" height="32" rx="6" fill="#4f46e5" />
            <path d="M8 22V10h4.5l3 8.5L19 10H23v12h-3v-7.5L16.5 22h-2L11 14.5V22H8z" fill="white" fillOpacity="0.95" />
            <circle cx="24" cy="8" r="3" fill="#a5b4fc" />
          </svg>
          {messages.siteName}
        </Link>

        <nav className="hidden items-center gap-1 lg:flex">
          {VISIBLE_MODULES.map((mod) => {
            const active = location.pathname === mod.path
            const featured = mod.homeFeatured
            return (
              <Link
                key={mod.id}
                to={mod.path}
                onClick={() => trackNav(mod.id)}
                className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                  active
                    ? 'bg-brand-50 text-brand-700'
                    : featured
                      ? 'bg-violet-50 text-violet-700 hover:bg-violet-100'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-brand-600'
                }`}
              >
                {t(`modules.${mod.id}.name`)}
              </Link>
            )
          })}
        </nav>

        <div className="flex items-center gap-2">
          <FeedbackBoard />
          <LanguageSwitcher />
          <button
            type="button"
            className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label="Menu"
          >
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              {menuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav className="border-t border-slate-100 bg-white px-4 py-3 lg:hidden">
          <div className="grid grid-cols-2 gap-2">
            {VISIBLE_MODULES.map((mod) => (
              <Link
                key={mod.id}
                to={mod.path}
                onClick={() => {
                  trackNav(mod.id)
                  setMenuOpen(false)
                }}
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-brand-50"
              >
                <ModuleIcon icon={mod.icon} className="h-4 w-4 text-brand-600" />
                {t(`modules.${mod.id}.name`)}
              </Link>
            ))}
            <Link
              to="/feedback"
              onClick={() => {
                trackNav('feedback')
                setMenuOpen(false)
              }}
              className="col-span-2 flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-brand-50"
            >
              <ModuleIcon icon="feedback" className="h-4 w-4 text-brand-600" />
              {t('feedback.label')}
            </Link>
          </div>
        </nav>
      )}
    </header>
  )
}
