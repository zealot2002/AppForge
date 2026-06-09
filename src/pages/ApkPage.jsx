import PageSeo from '../components/PageSeo'
import ApkTool from '../components/tools/ApkTool'
import { useI18n } from '../i18n'

export default function ApkPage() {
  const { t } = useI18n()

  return (
    <>
      <PageSeo metaKey="apk" path="/apk" />
      <h1 className="mb-2 text-3xl font-bold text-slate-900">{t('apk.title')}</h1>
      <p className="mb-8 text-lg text-slate-600">{t('apk.intro')}</p>
      <ApkTool />
    </>
  )
}
