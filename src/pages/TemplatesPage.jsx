import SeoHead from '@shared/components/SeoHead'
import AppLayout from '../components/AppLayout'
import TemplatesTool from '../components/tools/TemplatesTool'
import { useI18n } from '../i18n'

export default function TemplatesPage() {
  const { t, messages } = useI18n()
  const meta = messages.meta.templates

  return (
    <AppLayout wide>
      <SeoHead title={meta.title} description={meta.description} path="/templates" />
      <h1 className="mb-2 text-3xl font-bold text-slate-900">{t('templates.title')}</h1>
      <p className="mb-8 text-lg text-slate-600">{t('templates.intro')}</p>
      <TemplatesTool />
    </AppLayout>
  )
}
