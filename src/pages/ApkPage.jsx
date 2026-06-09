import SeoHead from '@shared/components/SeoHead'
import ApkTool from '../components/tools/ApkTool'
import { useI18n } from '../i18n'

export default function ApkPage() {
  const { t, messages } = useI18n()
  const meta = messages.meta.apk

  return (
    <>
      <SeoHead title={meta.title} description={meta.description} path="/apk" />
      <h1 className="mb-2 text-3xl font-bold text-slate-900">{t('apk.title')}</h1>
      <p className="mb-8 text-lg text-slate-600">{t('apk.intro')}</p>
      <ApkTool />
    </>
  )
}
