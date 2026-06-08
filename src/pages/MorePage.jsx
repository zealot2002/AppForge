import SeoHead from '@shared/components/SeoHead'
import AppLayout from '../components/AppLayout'
import { FUTURE_TOOLS } from '../config/modules'
import { useI18n } from '../i18n'

export default function MorePage() {
  const { t, messages } = useI18n()
  const meta = messages.meta.more

  return (
    <AppLayout wide>
      <SeoHead title={meta.title} description={meta.description} path="/more" />
      <h1 className="mb-2 text-3xl font-bold text-slate-900">{t('more.title')}</h1>
      <p className="mb-8 text-lg text-slate-600">{t('more.intro')}</p>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {FUTURE_TOOLS.map((tool) => (
          <div
            key={tool.id}
            className="rounded-2xl border border-dashed border-slate-300 bg-white p-6 opacity-80"
          >
            <span className="mb-3 text-2xl">{tool.icon}</span>
            <h3 className="mb-2 font-bold text-slate-800">{t(`more.tools.${tool.id}.name`)}</h3>
            <p className="mb-3 text-sm text-slate-600">{t(`more.tools.${tool.id}.desc`)}</p>
            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-500">
              {t('common.comingSoon')}
            </span>
          </div>
        ))}
      </div>
    </AppLayout>
  )
}
