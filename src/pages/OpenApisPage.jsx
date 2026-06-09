import PageSeo from '../components/PageSeo'
import OpenApisTool from '../components/tools/OpenApisTool'
import { useI18n } from '../i18n'

export default function OpenApisPage() {
  const { t } = useI18n()

  return (
    <>
      <PageSeo metaKey="apis" path="/apis" />
      <h1 className="mb-2 text-3xl font-bold text-slate-900">{t('apis.title')}</h1>
      <p className="mb-8 text-lg text-slate-600">{t('apis.intro')}</p>
      <OpenApisTool />
    </>
  )
}
