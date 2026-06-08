import SeoHead from '@shared/components/SeoHead'
import AppLayout from '../components/AppLayout'
import { ModuleGrid } from '../components/ModuleCard'
import { useI18n } from '../i18n'

export default function Home() {
  const { t, messages } = useI18n()
  const meta = messages.meta.home

  return (
    <AppLayout wide>
      <SeoHead title={meta.title} description={meta.description} keywords={meta.keywords} path="/" />

      <div className="mb-10 text-center">
        <div className="mb-4 flex justify-center gap-2">
          <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">
            {t('home.localBadge')}
          </span>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
            {t('home.noBackendBadge')}
          </span>
        </div>
        <h1 className="mb-4 text-4xl font-bold tracking-tight text-slate-900 md:text-5xl">
          {t('home.h1')}
        </h1>
        <p className="mx-auto max-w-2xl text-lg text-slate-600">
          {t('home.intro')}{' '}
          <strong className="font-semibold text-brand-700">{t('home.introBold')}</strong>
          {t('home.introSuffix')}
        </p>
      </div>

      <h2 className="mb-6 text-xl font-bold text-slate-800">{t('home.modulesTitle')}</h2>
      <ModuleGrid />
    </AppLayout>
  )
}
