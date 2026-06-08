import SeoHead from '@shared/components/SeoHead'
import AppLayout from '../components/AppLayout'
import FormatTool from '../components/tools/FormatTool'
import { useI18n } from '../i18n'

export default function FormatPage() {
  const { t, messages } = useI18n()
  const meta = messages.meta.format

  return (
    <AppLayout wide>
      <SeoHead title={meta.title} description={meta.description} path="/format" />
      <h1 className="mb-2 text-3xl font-bold text-slate-900">{t('format.title')}</h1>
      <p className="mb-8 text-lg text-slate-600">{t('format.intro')}</p>
      <FormatTool />
    </AppLayout>
  )
}
