import { useI18n } from '../../../i18n'
import { useFunnelStats } from './useFunnelStats'

function StatBlock({ value, label, accent = false, size = 'hero', light = false }) {
  const numClass =
    size === 'hero'
      ? 'text-4xl font-bold tabular-nums sm:text-5xl'
      : 'text-2xl font-bold tabular-nums sm:text-3xl'
  const numColor = light
    ? accent
      ? 'text-emerald-600'
      : 'text-slate-900'
    : accent
      ? 'text-emerald-300'
      : 'text-white'
  const labelClass = light
    ? 'mt-0.5 text-xs font-medium text-violet-700'
    : 'mt-1 text-xs font-medium text-violet-200'

  return (
    <div className="text-center">
      <p className={`${numClass} ${numColor}`}>{value}</p>
      <p className={labelClass}>{label}</p>
    </div>
  )
}

export default function ArticlesFunnelSummary({ funnel, report, variant = 'hero', onViewRejected }) {
  const { t } = useI18n()
  const stats = useFunnelStats(funnel, report)
  const { published, rejected, evaluated, passRate } = stats

  if (evaluated == null && published === 0) return null

  const isHero = variant === 'hero'
  const isCompact = variant === 'compact'
  const light = !isHero
  const displayEvaluated = evaluated ?? published

  const shellClass = isHero
    ? 'rounded-xl bg-gradient-to-br from-violet-600 via-violet-700 to-indigo-800 p-5 text-white shadow-md sm:p-6'
    : isCompact
      ? 'rounded-xl border border-violet-200 bg-gradient-to-br from-violet-50 to-white p-4'
      : 'rounded-lg border border-violet-100 bg-violet-50/60 px-4 py-3'

  const titleClass = isHero
    ? 'text-sm font-medium text-violet-200'
    : 'text-xs font-semibold text-violet-700'

  const arrowClass = isHero ? 'text-2xl text-violet-300 sm:text-3xl' : 'text-lg text-violet-400'

  return (
    <div className={shellClass}>
      <p className={`mb-4 flex items-center gap-1.5 ${titleClass}`}>
        <span aria-hidden="true">📅</span>
        {t('articles.funnelSummary.title')}
      </p>

      <div className={`flex items-center justify-center ${isHero ? 'gap-6 sm:gap-10' : 'gap-4 sm:gap-6'}`}>
        <StatBlock
          value={displayEvaluated}
          label={t('articles.funnelSummary.evaluated')}
          size={isHero ? 'hero' : 'compact'}
          light={light}
        />
        <span className={arrowClass} aria-hidden="true">
          →
        </span>
        <StatBlock
          value={published}
          label={t('articles.funnelSummary.passed')}
          accent
          size={isHero ? 'hero' : 'compact'}
          light={light}
        />
      </div>

      {passRate != null && (
        <div className={`text-center ${isHero ? 'mt-5' : 'mt-3'}`}>
          <p className={isHero ? 'text-sm text-violet-200' : 'text-xs text-violet-600'}>
            {t('articles.funnelSummary.passRate')}
          </p>
          <p
            className={
              isHero
                ? 'text-4xl font-bold tabular-nums text-white sm:text-5xl'
                : 'text-2xl font-bold tabular-nums text-violet-900 sm:text-3xl'
            }
          >
            {passRate}%
          </p>
        </div>
      )}

      {rejected > 0 && (
        <p className={`text-center ${isHero ? 'mt-3 text-sm text-violet-200' : 'mt-2 text-xs text-violet-600'}`}>
          {onViewRejected ? (
            <button type="button" onClick={onViewRejected} className="underline hover:text-white">
              {t('articles.funnelSummary.rejectedHint', { count: rejected })}
            </button>
          ) : (
            t('articles.funnelSummary.rejectedHint', { count: rejected })
          )}
        </p>
      )}
    </div>
  )
}
