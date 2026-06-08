import SeoHead from '@shared/components/SeoHead'
import AppLayout from '../components/AppLayout'
import OcrTool from '../components/tools/OcrTool'
import { useI18n } from '../i18n'

export default function OcrPage() {
  const { t, messages } = useI18n()
  const meta = messages.meta.ocr

  return (
    <AppLayout wide>
      <SeoHead title={meta.title} description={meta.description} path="/ocr" />
      <h1 className="mb-2 text-3xl font-bold text-slate-900">{t('ocr.title')}</h1>
      <p className="mb-4 text-lg text-slate-600">{t('ocr.intro')}</p>
      <p className="mb-8 inline-flex items-center gap-2 rounded-full bg-emerald-50 px-4 py-1.5 text-sm font-medium text-emerald-700">
        {t('ocr.localBadge')}
      </p>
      <OcrTool />
    </AppLayout>
  )
}
