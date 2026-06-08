import { Link } from 'react-router-dom'
import { useI18n } from '@tool/i18n'
import { CONTACT_EMAIL } from '@tool/config/site'

export default function Footer() {
  const { t } = useI18n()

  return (
    <footer className="mt-16 border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-6xl px-4 py-8">
        <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
          <p className="text-sm text-slate-500">{t('footer.tagline')}</p>
          <nav className="flex flex-wrap justify-center gap-4 text-sm">
            <Link to="/privacy" className="text-slate-600 hover:text-brand-600">
              {t('footer.privacy')}
            </Link>
            <Link to="/terms" className="text-slate-600 hover:text-brand-600">
              {t('footer.terms')}
            </Link>
            <Link to="/disclaimer" className="text-slate-600 hover:text-brand-600">
              {t('footer.disclaimer')}
            </Link>
            <a href={`mailto:${CONTACT_EMAIL}`} className="text-slate-600 hover:text-brand-600">
              {t('footer.contact')}
            </a>
          </nav>
        </div>
        <p className="mt-4 text-center text-xs text-slate-400">
          {t('footer.copyright', { year: new Date().getFullYear() })}
          {' · '}
          <a href={`mailto:${CONTACT_EMAIL}`} className="hover:text-brand-600">
            {CONTACT_EMAIL}
          </a>
        </p>
      </div>
    </footer>
  )
}
