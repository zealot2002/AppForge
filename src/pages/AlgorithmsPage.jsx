import SeoHead from '@shared/components/SeoHead'
import AppLayout from '../components/AppLayout'
import AlgorithmsTool from '../components/tools/AlgorithmsTool'
import { useI18n } from '../i18n'

export default function AlgorithmsPage() {
  const { t, messages } = useI18n()
  const meta = messages.meta.algorithms

  return (
    <AppLayout wide>
      <SeoHead title={meta.title} description={meta.description} path="/algorithms" />
      <h1 className="mb-2 text-3xl font-bold text-slate-900">{t('algorithms.title')}</h1>
      <p className="mb-8 text-lg text-slate-600">{t('algorithms.intro')}</p>
      <AlgorithmsTool />
    </AppLayout>
  )
}
