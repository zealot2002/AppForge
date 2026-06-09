import { Link } from 'react-router-dom'
import { useI18n } from '@tool/i18n'
import { CONTACT_EMAIL } from '@tool/config/site'

export default function Footer() {
  const { t } = useI18n()

  return (
    <footer className="mt-16 border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-4 text-sm text-slate-500 sm:flex-nowrap sm:gap-x-6">
        <p className="min-w-0 shrink truncate">{t('footer.tagline')}</p>
        <nav className="flex shrink-0 flex-wrap items-center gap-x-3 sm:justify-center">
          <Link to="/privacy" className="text-slate-600 hover:text-brand-600">
            {t('footer.privacy')}
          </Link>
          <Link to="/terms" className="text-slate-600 hover:text-brand-600">
            {t('footer.terms')}
          </Link>
          <Link to="/disclaimer" className="text-slate-600 hover:text-brand-600">
            {t('footer.disclaimer')}
          </Link>
          <Link to="/feedback" className="text-slate-600 hover:text-brand-600">
            {t('feedback.label')}
          </Link>
          <a href={`mailto:${CONTACT_EMAIL}`} className="text-slate-600 hover:text-brand-600">
            {t('footer.contact')}
          </a>
        </nav>
        <p className="shrink-0 whitespace-nowrap text-slate-400">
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
