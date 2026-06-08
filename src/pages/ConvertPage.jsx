import SeoHead from '@shared/components/SeoHead'
import AppLayout from '../components/AppLayout'
import ConvertTool from '../components/tools/ConvertTool'
import { useI18n } from '../i18n'

export default function ConvertPage() {
  const { t, messages } = useI18n()
  const meta = messages.meta.convert

  return (
    <AppLayout wide>
      <SeoHead title={meta.title} description={meta.description} path="/convert" />
      <h1 className="mb-2 text-3xl font-bold text-slate-900">{t('convert.title')}</h1>
      <p className="mb-4 text-lg text-slate-600">{t('convert.intro')}</p>
      <p className="mb-8 inline-flex items-center gap-2 rounded-full bg-emerald-50 px-4 py-1.5 text-sm font-medium text-emerald-700">
        {t('convert.localBadge')}
      </p>
      <ConvertTool />
    </AppLayout>
  )
}
