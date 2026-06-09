import { Link } from 'react-router-dom'
import PageSeo from '../components/PageSeo'
import { useI18n } from '../i18n'

export default function NotFound() {
  const { t } = useI18n()

  return (
    <>
      <PageSeo metaKey="notFound" path="/404" robots="noindex, follow" />

      <div className="py-16 text-center">
        <p className="mb-2 text-6xl font-bold text-slate-200">404</p>
        <h1 className="mb-3 text-2xl font-bold text-slate-900">{t('notFound.title')}</h1>
        <p className="mb-8 text-slate-600">{t('notFound.desc')}</p>
        <Link
          to="/"
          className="inline-flex rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
        >
          {t('notFound.backHome')}
        </Link>
      </div>
    </>
  )
}
