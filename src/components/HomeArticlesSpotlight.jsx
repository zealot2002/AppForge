import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ARTICLES } from '../data/articles-db'
import { ARTICLES_REPORT } from '../data/articles-report'
import { useI18n } from '../i18n'
import { trackArticles } from '../utils/trackEvent'
import ArticlesFunnelSummary from './tools/articles/ArticlesFunnelSummary'
import ArticlesPipelineModal from './tools/articles/ArticlesPipelineModal'

const PREVIEW_COUNT = 3
const ARTICLES_BADGE = '/images/articles-badge.png'

function formatRelative(iso, locale) {
  if (!iso) return '—'
  const diff = Date.now() - new Date(iso).getTime()
  const hours = Math.floor(diff / 3600000)
  if (hours < 1) return locale === 'en' ? 'just now' : '刚刚'
  if (hours < 24) return locale === 'en' ? `${hours}h ago` : `${hours} 小时前`
  const days = Math.floor(hours / 24)
  return locale === 'en' ? `${days}d ago` : `${days} 天前`
}

function PreviewCard({ article, lang, t }) {
  return (
    <a
      href={article.url}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() =>
        trackArticles('read', { id: article.id, source: article.source, place: 'home_preview' })
      }
      className="group flex flex-col rounded-xl border border-white/60 bg-white/90 p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-violet-200 hover:shadow-md"
    >
      <div className="mb-2 flex items-start justify-between gap-2">
        <h3 className="line-clamp-2 text-sm font-semibold leading-snug text-slate-900 group-hover:text-violet-700">
          {article.title[lang]}
        </h3>
        {article.aiScore != null && (
          <span className="shrink-0 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
            {article.aiScore}
          </span>
        )}
      </div>
      <p className="mb-3 line-clamp-2 flex-1 text-xs leading-relaxed text-slate-600">
        {article.summary[lang]}
      </p>
      <p className="text-[11px] text-slate-400">
        {t(`articles.sources.${article.source}`)} · {article.date}
      </p>
    </a>
  )
}

export default function HomeArticlesSpotlight() {
  const { t, locale } = useI18n()
  const lang = locale === 'en' ? 'en' : 'zh'
  const [reportOpen, setReportOpen] = useState(false)
  const report = ARTICLES_REPORT
  const funnel = report.funnel ?? {}

  const preview = useMemo(
    () => [...ARTICLES].sort((a, b) => (b.hotScore ?? 0) - (a.hotScore ?? 0)).slice(0, PREVIEW_COUNT),
    [],
  )

  const highlights = [
    t('articles.banner.highlights.gate'),
    t('articles.banner.highlights.auto'),
    t('articles.banner.highlights.match'),
    t('articles.banner.highlights.time'),
  ]

  return (
    <>
      <section className="mb-10 overflow-hidden rounded-2xl border border-violet-200 bg-gradient-to-br from-violet-50 via-white to-indigo-50/40 p-5 shadow-sm sm:p-6">
        <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <img
                src={ARTICLES_BADGE}
                alt=""
                className="h-7 w-auto object-contain"
                width={96}
                height={28}
                aria-hidden="true"
              />
              <span className="rounded-full bg-violet-600 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
                {t('home.articlesSpotlight.badge')}
              </span>
            </div>
            <h2 className="text-xl font-bold text-slate-900 sm:text-2xl">{t('home.articlesSpotlight.title')}</h2>
            <p className="mt-1 max-w-2xl text-sm leading-relaxed text-slate-600">{t('home.articlesSpotlight.sub')}</p>
          </div>
        </div>

        <div className="mb-4">
          <ArticlesFunnelSummary funnel={funnel} report={report} variant="compact" />
        </div>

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

        {preview.length > 0 ? (
          <div className="mb-4 grid gap-3 sm:grid-cols-3">
            {preview.map((article) => (
              <PreviewCard key={article.id} article={article} lang={lang} t={t} />
            ))}
          </div>
        ) : (
          <p className="mb-4 rounded-xl border border-dashed border-violet-200 bg-white/50 px-4 py-8 text-center text-sm text-slate-500">
            {t('home.articlesSpotlight.empty')}
          </p>
        )}

        <div className="flex flex-wrap items-center gap-3">
          <Link
            to="/articles"
            onClick={() => trackArticles('view_all', { place: 'home' })}
            className="rounded-lg bg-violet-600 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-700"
          >
            {t('home.articlesSpotlight.viewAll')}
          </Link>
          <button
            type="button"
            onClick={() => {
              trackArticles('pipeline_open', { place: 'home' })
              setReportOpen(true)
            }}
            className="rounded-lg border border-violet-200 bg-white px-4 py-2 text-sm font-semibold text-violet-700 hover:bg-violet-50"
          >
            {t('home.articlesSpotlight.viewPipeline')}
          </button>
          <span className="text-xs text-slate-500">
            {t('home.articlesSpotlight.updated', {
              time: formatRelative(report.runAt || report.exportedAt, lang),
            })}
          </span>
        </div>
      </section>

      <ArticlesPipelineModal
        open={reportOpen}
        onClose={() => setReportOpen(false)}
        place="home"
      />
    </>
  )
}
