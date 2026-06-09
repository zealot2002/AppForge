import SeoHead from '@shared/components/SeoHead'
import ConvertTool from '../components/tools/ConvertTool'
import { useI18n } from '../i18n'

export default function ConvertPage() {
  const { t, messages } = useI18n()
  const meta = messages.meta.convert

  return (
    <>
      <SeoHead title={meta.title} description={meta.description} path="/convert" />
      <h1 className="mb-2 text-3xl font-bold text-slate-900">{t('convert.title')}</h1>
      <p className="mb-8 text-lg text-slate-600">{t('convert.intro')}</p>
      <ConvertTool />
    </>
  )
}
