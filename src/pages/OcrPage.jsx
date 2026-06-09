import SeoHead from '@shared/components/SeoHead'
import OcrTool from '../components/tools/OcrTool'
import { useI18n } from '../i18n'

export default function OcrPage() {
  const { t, messages } = useI18n()
  const meta = messages.meta.ocr

  return (
    <>
      <SeoHead title={meta.title} description={meta.description} path="/ocr" />
      <h1 className="mb-2 text-3xl font-bold text-slate-900">{t('ocr.title')}</h1>
      <p className="mb-8 text-lg text-slate-600">{t('ocr.intro')}</p>
      <OcrTool />
    </>
  )
}
