import { useEffect, useState } from 'react'
import { ARTICLES_REPORT, ARTICLES_REPORT_HISTORY } from '../../../data/articles-report'
import { useI18n } from '../../../i18n'

function formatDateTime(iso, locale) {
  if (!iso) return '—'
  try {
    return new Date(iso).toLocaleString(locale === 'en' ? 'en-US' : 'zh-CN', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  } catch {
    return iso
  }
}

function ScoreBadge({ score }) {
  if (score == null) return null
  const tone =
    score >= 75 ? 'bg-emerald-100 text-emerald-700' : score >= 50 ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-600'
  return <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${tone}`}>{score}</span>
}

export default function ArticlesPipelineModal({ open, onClose }) {
  const { t, locale, messages } = useI18n()
  const lang = locale === 'en' ? 'en' : 'zh'
  const painPoints = messages.articles.modal.painPoints ?? []
  const report = ARTICLES_REPORT
  const strategy = report.strategy ?? {}

  const funnel = report.funnel ?? {}

  useEffect(() => {
    if (!open) return undefined
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open, onClose])

  if (!open) return null

  const steps = [
    {
      title: t('articles.modal.steps.fetch'),
      detail: funnel.candidates != null
        ? t('articles.modal.steps.fetchDetail', {
            devto: report.sources?.devto ?? 0,
            hn: report.sources?.hackernews ?? 0,
            total: funnel.candidates,
          })
        : t('articles.modal.steps.fetchDetailPartial'),
    },
    {
      title: t('articles.modal.steps.hard'),
      detail:
        funnel.hardFiltered != null
          ? t('articles.modal.steps.hardDetail', { count: funnel.hardFiltered })
          : t('articles.modal.steps.hardDetailConfig', {
              patterns: (strategy.rejectTitlePatterns ?? []).join('、') || '—',
            }),
    },
    {
      title: t('articles.modal.steps.llm'),
      detail: t('articles.modal.steps.llmDetail', {
        model: strategy.llm?.model ?? '—',
        threshold: strategy.threshold ?? 75,
        judged: funnel.llmJudged ?? '—',
      }),
    },
    {
      title: t('articles.modal.steps.result'),
      detail: t('articles.modal.steps.resultDetail', {
        published: funnel.published ?? report.published?.length ?? 0,
        archived: funnel.archived ?? report.rejectedSample?.length ?? 0,
      }),
    },
  ]

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4">
      <button
        type="button"
        aria-label={t('articles.modal.close')}
        className="absolute inset-0 bg-slate-900/50"
        onClick={onClose}
      />
      <div className="relative flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-2xl bg-white shadow-xl sm:rounded-2xl">
        <div className="flex items-start justify-between border-b border-slate-100 px-5 py-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">{t('articles.modal.title')}</h2>
            <p className="mt-1 text-xs text-slate-500">
              {t('articles.modal.runAt', { time: formatDateTime(report.runAt, lang) })}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-2 py-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            ✕
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          <section className="mb-6">
            <h3 className="mb-2 text-sm font-semibold text-slate-900">{t('articles.modal.whyTitle')}</h3>
            <p className="text-sm leading-relaxed text-slate-600">{t('articles.modal.whyBody')}</p>
            <ul className="mt-3 space-y-1.5 text-sm text-slate-600">
              {painPoints.map((item) => (
                <li key={item} className="flex gap-2">
                  <span className="text-red-400">×</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="mb-6">
            <h3 className="mb-3 text-sm font-semibold text-slate-900">{t('articles.modal.pipelineTitle')}</h3>
            <ol className="space-y-3">
              {steps.map((step, i) => (
                <li key={step.title} className="flex gap-3 rounded-lg bg-slate-50 p-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-violet-600 text-xs font-bold text-white">
                    {i + 1}
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{step.title}</p>
                    <p className="mt-0.5 text-xs leading-relaxed text-slate-600">{step.detail}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          <section className="mb-6">
            <h3 className="mb-2 text-sm font-semibold text-slate-900">{t('articles.modal.strategyTitle')}</h3>
            <div className="space-y-3 rounded-lg border border-slate-200 p-3 text-xs text-slate-600">
              <p>
                <span className="font-semibold text-slate-800">{t('articles.modal.model')}:</span>{' '}
                {strategy.llm?.model} · temp {strategy.llm?.temperature}
              </p>
              <p>
                <span className="font-semibold text-slate-800">{t('articles.modal.threshold')}:</span>{' '}
                ≥ {strategy.threshold}
              </p>
              <p>
                <span className="font-semibold text-slate-800">{t('articles.modal.dimensions')}:</span>{' '}
                {(strategy.dimensions ?? []).map((d) => (lang === 'en' ? d.en : d.zh)).join(' · ')}
              </p>
              <div>
                <p className="mb-1 font-semibold text-slate-800">{t('articles.modal.systemPrompt')}</p>
                <pre className="whitespace-pre-wrap rounded bg-slate-50 p-2 font-mono text-[11px] leading-relaxed">
                  {strategy.prompts?.system}
                </pre>
              </div>
              <div>
                <p className="mb-1 font-semibold text-slate-800">{t('articles.modal.userPrompt')}</p>
                <pre className="max-h-40 overflow-y-auto whitespace-pre-wrap rounded bg-slate-50 p-2 font-mono text-[11px] leading-relaxed">
                  {strategy.prompts?.userTemplate}
                </pre>
              </div>
              <div>
                <p className="mb-1 font-semibold text-slate-800">{t('articles.modal.gates')}</p>
                <ul className="list-inside list-disc space-y-1">
                  {(strategy.gates ?? []).map((g) => (
                    <li key={g.id}>{lang === 'en' ? g.en : g.zh}</li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          {report.published?.length > 0 && (
            <section className="mb-6">
              <h3 className="mb-2 text-sm font-semibold text-slate-900">
                {t('articles.modal.publishedTitle', { count: report.published.length })}
              </h3>
              <ul className="space-y-2">
                {report.published.map((item) => (
                  <li key={item.id} className="rounded-lg border border-emerald-100 bg-emerald-50/50 p-3">
                    <div className="mb-1 flex items-start justify-between gap-2">
                      <p className="text-sm font-medium text-slate-900">{item.title}</p>
                      <ScoreBadge score={item.score} />
                    </div>
                    <p className="text-xs text-slate-600">{item.reason}</p>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {report.rejectedSample?.length > 0 && (
            <section className="mb-6">
              <h3 className="mb-2 text-sm font-semibold text-slate-900">
                {t('articles.modal.rejectedTitle', { count: report.rejectedSample.length })}
              </h3>
              <ul className="space-y-2">
                {report.rejectedSample.map((item, i) => (
                  <li key={`${item.title}-${i}`} className="rounded-lg border border-slate-200 p-3">
                    <div className="mb-1 flex items-start justify-between gap-2">
                      <p className="text-sm font-medium text-slate-800">{item.title}</p>
                      <ScoreBadge score={item.score} />
                    </div>
                    <p className="text-xs text-slate-500">{item.reason}</p>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {ARTICLES_REPORT_HISTORY.length > 1 && (
            <section>
              <h3 className="mb-2 text-sm font-semibold text-slate-900">{t('articles.modal.historyTitle')}</h3>
              <ul className="space-y-2 text-xs text-slate-600">
                {ARTICLES_REPORT_HISTORY.map((run) => (
                  <li key={run.runAt} className="flex justify-between rounded bg-slate-50 px-3 py-2">
                    <span>{formatDateTime(run.runAt, lang)}</span>
                    <span>
                      {run.funnel?.candidates != null
                        ? `${run.funnel.candidates}→${run.funnel.published}`
                        : `${run.publishedCount} ${t('articles.modal.publishedUnit')}`}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>
    </div>
  )
}
