import { Link, useLocation } from 'react-router-dom'
import { useI18n } from '@tool/i18n'

export default function FeedbackBoard() {
  const { t } = useI18n()
  const { pathname } = useLocation()
  const active = pathname === '/feedback'

  return (
    <Link
      to="/feedback"
      className={`rounded border px-2 py-1 text-sm transition ${
        active
          ? 'border-brand-300 bg-brand-50 font-medium text-brand-700'
          : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
      }`}
    >
      {t('feedback.label')}
    </Link>
  )
}
