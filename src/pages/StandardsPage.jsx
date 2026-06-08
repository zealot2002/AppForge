import SeoHead from '@shared/components/SeoHead'
import AppLayout from '../components/AppLayout'
import StandardsTool from '../components/tools/StandardsTool'
import { useI18n } from '../i18n'

export default function StandardsPage() {
  const { t, messages } = useI18n()
  const meta = messages.meta.standards

  return (
    <AppLayout wide>
      <SeoHead title={meta.title} description={meta.description} path="/standards" />
      <h1 className="mb-2 text-3xl font-bold text-slate-900">{t('standards.title')}</h1>
      <p className="mb-8 text-lg text-slate-600">{t('standards.intro')}</p>
      <StandardsTool />
    </AppLayout>
  )
}
