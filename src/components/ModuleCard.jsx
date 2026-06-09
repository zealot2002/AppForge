import { Link } from 'react-router-dom'
import { GRID_MODULES } from '../config/modules'
import { useI18n } from '../i18n'
import { trackModuleClick } from '../utils/trackEvent'

export default function ModuleCard({ module: mod }) {
  const { t } = useI18n()
  const isComing = mod.status === 'coming'

  return (
    <Link
      to={mod.path}
      onClick={() => trackModuleClick(mod.id, 'home_grid')}
      className={`group relative overflow-hidden rounded-2xl border bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${
        isComing ? 'border-dashed border-slate-300' : 'border-slate-200'
      }`}
    >
      <div
        className={`mb-4 inline-flex rounded-xl bg-gradient-to-br ${mod.color} p-3 text-white shadow-sm`}
      >
        <span className="text-lg font-bold">{mod.id.slice(0, 2).toUpperCase()}</span>
      </div>
      <h3 className="mb-2 text-lg font-bold text-slate-900 group-hover:text-brand-700">
        {t(`modules.${mod.id}.name`)}
        {isComing && (
          <span className="ml-2 rounded-full bg-slate-100 px-2 py-0.5 text-xs font-normal text-slate-500">
            {t('common.comingSoon')}
          </span>
        )}
      </h3>
      <p className="text-sm leading-relaxed text-slate-600">{t(`modules.${mod.id}.desc`)}</p>
    </Link>
  )
}

export function ModuleGrid() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {GRID_MODULES.map((mod) => (
        <ModuleCard key={mod.id} module={mod} />
      ))}
    </div>
  )
}
