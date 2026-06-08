import { useMemo, useState } from 'react'
import { ARTICLE_TAGS, ARTICLES } from '../../data/articles'
import { useI18n } from '../../i18n'
import { TabBar, ToolPanel } from '../ui'

const TAG_STYLES = {
  'android-ios': 'bg-emerald-50 text-emerald-700',
  'tech-stack': 'bg-blue-50 text-blue-700',
  ai: 'bg-violet-50 text-violet-700',
  'ai-agent': 'bg-purple-50 text-purple-700',
  llm: 'bg-indigo-50 text-indigo-700',
  skill: 'bg-amber-50 text-amber-700',
  mcp: 'bg-rose-50 text-rose-700',
}

function ArticleTag({ tag }) {
  const { t } = useI18n()
  return (
    <span
      className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${TAG_STYLES[tag] ?? 'bg-slate-100 text-slate-600'}`}
    >
      {t(`articles.tags.${tag}`)}
    </span>
  )
}

function ArticleCard({ article }) {
  const { t, locale } = useI18n()
  const lang = locale === 'en' ? 'en' : 'zh'
  const { metrics } = article

  return (
    <article className="flex flex-col rounded-xl border border-slate-200 bg-slate-50/50 p-4 transition hover:border-brand-200 hover:bg-white">
      <div className="mb-2 flex flex-wrap items-start justify-between gap-2">
        <h3 className="font-semibold leading-snug text-slate-900">{article.title[lang]}</h3>
        <span
          className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
            article.curated === 'ai' ? 'bg-violet-100 text-violet-700' : 'bg-slate-200 text-slate-600'
          }`}
        >
          {t(`articles.curated.${article.curated}`)}
        </span>
      </div>

      <div className="mb-2 flex flex-wrap gap-1">
        {article.tags.map((tag) => (
          <ArticleTag key={tag} tag={tag} />
        ))}
      </div>

      <p className="mb-3 flex-1 text-sm leading-relaxed text-slate-600">{article.summary[lang]}</p>

      <div className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-400">
        <span>{t(`articles.sources.${article.source}`)}</span>
        <span>{article.date}</span>
        {metrics.stars != null && (
          <span>{t('articles.metrics.stars', { count: metrics.stars })}</span>
        )}
        {metrics.comments != null && (
          <span>{t('articles.metrics.comments', { count: metrics.comments })}</span>
        )}
        {metrics.favorites != null && (
          <span>{t('articles.metrics.favorites', { count: metrics.favorites })}</span>
        )}
      </div>

      <a
        href={article.url}
        target="_blank"
        rel="noopener noreferrer"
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
  const [tag, setTag] = useState('all')
  const [query, setQuery] = useState('')

  const tabs = [
    { id: 'all', label: t('articles.categoryAll') },
    ...ARTICLE_TAGS.map((item) => ({
      id: item.id,
      label: t(`articles.tags.${item.id}`),
    })),
  ]

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return ARTICLES.filter((article) => {
      if (tag !== 'all' && !article.tags.includes(tag)) return false
      if (!q) return true
      const title = article.title[lang].toLowerCase()
      const summary = article.summary[lang].toLowerCase()
      const source = t(`articles.sources.${article.source}`).toLowerCase()
      return title.includes(q) || summary.includes(q) || source.includes(q)
    })
  }, [tag, query, lang, t])

  return (
    <ToolPanel>
      <p className="mb-4 text-sm text-slate-600">{t('articles.hint')}</p>

      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={t('articles.search')}
        className="mb-4 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
      />

      <TabBar tabs={tabs} active={tag} onChange={setTag} />

      <p className="mb-4 text-xs text-slate-500">{t('articles.count', { count: filtered.length })}</p>

      {filtered.length === 0 ? (
        <p className="text-sm text-slate-400">{t('articles.empty')}</p>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {filtered.map((article) => (
            <ArticleCard key={article.id} article={article} />
          ))}
        </div>
      )}
    </ToolPanel>
  )
}
