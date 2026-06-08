import SeoHead from '@shared/components/SeoHead'
import AppLayout from '../components/AppLayout'
import AssetPreviewTool from '../components/tools/AssetPreviewTool'
import { useI18n } from '../i18n'

export default function AssetsPage() {
  const { t, messages } = useI18n()
  const meta = messages.meta.assets

  return (
    <AppLayout wide>
      <SeoHead title={meta.title} description={meta.description} path="/assets" />
      <h1 className="mb-2 text-3xl font-bold text-slate-900">{t('assets.title')}</h1>
      <p className="mb-8 text-lg text-slate-600">{t('assets.intro')}</p>
      <AssetPreviewTool />
    </AppLayout>
  )
}
