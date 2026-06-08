import SeoHead from '@shared/components/SeoHead'
import AppLayout from '../components/AppLayout'
import OpenApisTool from '../components/tools/OpenApisTool'
import { useI18n } from '../i18n'

export default function OpenApisPage() {
  const { t, messages } = useI18n()
  const meta = messages.meta.apis

  return (
    <AppLayout wide>
      <SeoHead title={meta.title} description={meta.description} path="/apis" />
      <h1 className="mb-2 text-3xl font-bold text-slate-900">{t('apis.title')}</h1>
      <p className="mb-8 text-lg text-slate-600">{t('apis.intro')}</p>
      <OpenApisTool />
    </AppLayout>
  )
}
