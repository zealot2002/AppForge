import SeoHead from '@shared/components/SeoHead'
import AssetPreviewTool from '../components/tools/AssetPreviewTool'
import { useI18n } from '../i18n'

export default function AssetsPage() {
  const { t, messages } = useI18n()
  const meta = messages.meta.assets
  const comparisons = messages.assets.comparisons ?? []

  return (
    <>
      <SeoHead title={meta.title} description={meta.description} path="/assets" />
      <h1 className="mb-2 text-3xl font-bold text-slate-900">{t('assets.title')}</h1>

      <section className="mb-8">
        <h2 className="mb-2 text-base font-semibold text-slate-800">{t('assets.whyTitle')}</h2>
        <p className="mb-5 text-lg text-slate-600">{t('assets.intro')}</p>

        <div className="grid gap-3 sm:grid-cols-3">
          {comparisons.map((item) => (
            <div
              key={item.id}
              className={`rounded-xl border p-4 ${
                item.id === 'tool'
                  ? 'border-brand-200 bg-brand-50'
                  : 'border-slate-200 bg-slate-50'
              }`}
            >
              <h3 className="mb-1 text-sm font-semibold text-slate-800">{item.title}</h3>
              <p className="text-sm leading-relaxed text-slate-600">{item.desc}</p>
            </div>
          ))}
        </div>

        <p className="mt-4 text-sm text-slate-500">{t('assets.usageHint')}</p>
      </section>

      <AssetPreviewTool />
    </>
  )
}
