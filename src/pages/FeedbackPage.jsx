import SeoHead from '@shared/components/SeoHead'
import FeedbackTool from '../components/tools/FeedbackTool'
import { useI18n } from '../i18n'

export default function FeedbackPage() {
  const { t, messages } = useI18n()
  const meta = messages.meta.feedback

  return (
    <>
      <SeoHead title={meta.title} description={meta.description} path="/feedback" />
      <h1 className="mb-2 text-3xl font-bold text-slate-900">{t('feedback.title')}</h1>
      <p className="mb-8 text-lg text-slate-600">{t('feedback.intro')}</p>
      <FeedbackTool />
    </>
  )
}
