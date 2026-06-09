import { useMemo, useState } from 'react'
import { ARTICLE_CATEGORIES, ARTICLES } from '../../data/articles-db'
import { useI18n } from '../../i18n'
import { useDebouncedSearchTrack } from '../../utils/useDebouncedSearchTrack'
import { trackArticles } from '../../utils/trackEvent'
import { TabBar, ToolPanel } from '../ui'
import ArticlesPipelineModal from './articles/ArticlesPipelineModal'
import ArticlesValueBanner from './articles/ArticlesValueBanner'

function ArticleTag({ tag }) {
  return (
    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600">
      {tag}
    </span>
  )
}

function ArticleCard({ article, lang, t }) {
  const [showAi, setShowAi] = useState(false)

  return (
    <article
      className="group relative flex flex-col rounded-xl border border-slate-200 bg-slate-50/50 p-4 transition hover:border-brand-200 hover:bg-white"
      onMouseEnter={() => setShowAi(true)}
      onMouseLeave={() => setShowAi(false)}
    >
      <div className="mb-2 flex flex-wrap items-start justify-between gap-2">
        <h3 className="font-semibold leading-snug text-slate-900">{article.title[lang]}</h3>
        {article.curated === 'ai' && (
          <span className="shrink-0 rounded-full bg-violet-100 px-2 py-0.5 text-[10px] font-semibold text-violet-700">
            {t('articles.curated.ai')}
            {article.aiScore != null ? ` ${article.aiScore}` : ''}
          </span>
        )}
      </div>

      {showAi && article.aiReason && (
        <div className="mb-2 rounded-lg border border-violet-100 bg-violet-50/80 px-2.5 py-2 text-xs leading-relaxed text-violet-900">
          <span className="font-semibold">{t('articles.aiReasonLabel')}:</span> {article.aiReason}
        </div>
      )}

      {article.tags?.length > 0 && (
        <div className="mb-2 flex flex-wrap gap-1">
          {article.tags.map((tag) => (
            <ArticleTag key={tag} tag={tag} />
          ))}
        </div>
      )}

      <p className="mb-3 flex-1 text-sm leading-relaxed text-slate-600">{article.summary[lang]}</p>

      <div className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-400">
        <span>{t(`articles.sources.${article.source}`)}</span>
        <span>{article.date}</span>
      </div>

      <a
        href={article.url}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() =>
          trackArticles('read', { id: article.id, source: article.source, place: 'list' })
        }
        className="inline-flex w-fit rounded-lg bg-brand-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-brand-700"
      >
        {t('articles.readOriginal')} ↗
      </a>
    </article>
  )
}

export default function ArticlesTool() {
  const { t, locale } = useI18n()
  const lang = locale === 'en' ? 'en' : 'zh'
  const [category, setCategory] = useState('hot')
  const [query, setQuery] = useState('')
  const [reportOpen, setReportOpen] = useState(false)

  const tabs = [
    ...ARTICLE_CATEGORIES.map((item) => ({
      id: item.id,
      label: t(`articles.categories.${item.id}`),
    })),
    { id: 'all', label: t('articles.categoryAll') },
  ]

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    let list = ARTICLES

    if (category === 'hot') {
      list = [...list].sort((a, b) => (b.hotScore ?? 0) - (a.hotScore ?? 0))
    } else if (category !== 'all') {
      list = list.filter((article) => article.category === category)
    }

    if (!q) return list

    return list.filter((article) => {
      const title = article.title[lang].toLowerCase()
      const summary = article.summary[lang].toLowerCase()
      const source = t(`articles.sources.${article.source}`).toLowerCase()
      return title.includes(q) || summary.includes(q) || source.includes(q)
    })
  }, [category, query, lang, t])

  useDebouncedSearchTrack('articles_search', query, filtered.length)

  return (
    <>
      <ArticlesValueBanner
        onOpenReport={() => {
          trackArticles('pipeline_open', { place: 'articles' })
          setReportOpen(true)
        }}
      />
      <ArticlesPipelineModal
        open={reportOpen}
        onClose={() => setReportOpen(false)}
        place="articles"
      />

      <ToolPanel>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t('articles.search')}
          className="mb-4 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />

        <TabBar
          tabs={tabs}
          active={category}
          onChange={(id) => {
            trackArticles('category', { category: id })
            setCategory(id)
          }}
        />

        <p className="mb-4 text-xs text-slate-500">{t('articles.count', { count: filtered.length })}</p>

        {filtered.length === 0 ? (
          <p className="text-sm text-slate-400">{t('articles.empty')}</p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {filtered.map((article) => (
              <ArticleCard key={article.id} article={article} lang={lang} t={t} />
            ))}
          </div>
        )}
      </ToolPanel>
    </>
  )
}
