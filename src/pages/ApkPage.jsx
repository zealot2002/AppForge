import SeoHead from '@shared/components/SeoHead'
import AppLayout from '../components/AppLayout'
import ApkTool from '../components/tools/ApkTool'
import { useI18n } from '../i18n'

export default function ApkPage() {
  const { t, messages } = useI18n()
  const meta = messages.meta.apk

  return (
    <AppLayout wide>
      <SeoHead title={meta.title} description={meta.description} path="/apk" />
      <h1 className="mb-2 text-3xl font-bold text-slate-900">{t('apk.title')}</h1>
      <p className="mb-4 text-lg text-slate-600">{t('apk.intro')}</p>
      <p className="mb-8 inline-flex items-center gap-2 rounded-full bg-emerald-50 px-4 py-1.5 text-sm font-medium text-emerald-700">
        {t('apk.localBadge')}
      </p>
      <ApkTool />
    </AppLayout>
  )
}
