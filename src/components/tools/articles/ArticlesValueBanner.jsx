import { useMemo } from 'react'
import { ARTICLES_REPORT } from '../../../data/articles-report'
import { useI18n } from '../../../i18n'

function formatRelative(iso, locale) {
  if (!iso) return '—'
  const diff = Date.now() - new Date(iso).getTime()
  const hours = Math.floor(diff / 3600000)
  if (hours < 1) return locale === 'en' ? 'just now' : '刚刚'
  if (hours < 24) return locale === 'en' ? `${hours}h ago` : `${hours} 小时前`
  const days = Math.floor(hours / 24)
  return locale === 'en' ? `${days}d ago` : `${days} 天前`
}

export default function ArticlesValueBanner({ onOpenReport }) {
  const { t, locale } = useI18n()
  const lang = locale === 'en' ? 'en' : 'zh'
  const report = ARTICLES_REPORT
  const funnel = report.funnel ?? {}

  const funnelText = useMemo(() => {
    if (funnel.candidates != null && funnel.published != null) {
      return t('articles.banner.funnel', { candidates: funnel.candidates, published: funnel.published })
    }
    if (funnel.published != null) {
      return t('articles.banner.funnelPublishedOnly', { published: funnel.published })
    }
    return null
  }, [funnel, t])

  const highlights = [
    t('articles.banner.highlights.gate'),
    t('articles.banner.highlights.auto'),
    t('articles.banner.highlights.match'),
    t('articles.banner.highlights.time'),
  ]

  return (
    <div className="mb-6 rounded-xl border border-violet-200 bg-gradient-to-br from-violet-50/80 to-white p-4 sm:p-5">
      <p className="mb-1 text-base font-semibold text-slate-900">{t('articles.banner.slogan')}</p>
      <p className="mb-3 text-sm leading-relaxed text-slate-600">{t('articles.banner.sub')}</p>

      <div className="mb-4 flex flex-wrap gap-2">
        {highlights.map((item) => (
          <span
            key={item}
            className="rounded-full bg-white/90 px-2.5 py-1 text-xs font-medium text-violet-800 ring-1 ring-violet-100"
          >
            {item}
          </span>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onOpenReport}
          className="rounded-lg bg-violet-600 px-3.5 py-2 text-sm font-semibold text-white hover:bg-violet-700"
        >
          {t('articles.banner.cta')}
        </button>
        <p className="text-xs text-slate-500">
          {t('articles.banner.updated', {
            time: formatRelative(report.runAt || report.exportedAt, lang),
          })}
          {funnelText ? ` · ${funnelText}` : ''}
        </p>
      </div>
    </div>
  )
}
