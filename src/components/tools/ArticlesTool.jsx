import { useState } from 'react'
import { ARTICLES } from '../../data/articles'
import { useI18n } from '../../i18n'
import { ToolPanel } from '../ui'

function renderMarkdown(text) {
  return text
    .split('\n')
    .map((line, i) => {
      if (line.startsWith('## ')) {
        return (
          <h3 key={i} className="mb-2 mt-6 text-lg font-bold text-slate-900">
            {line.slice(3)}
          </h3>
        )
      }
      if (line.startsWith('```')) return null
      if (line.match(/^\d+\.\s/)) {
        return (
          <p key={i} className="mb-1 text-sm text-slate-700">
            {line}
          </p>
        )
      }
      if (line.startsWith('- ')) {
        return (
          <p key={i} className="mb-1 ml-4 text-sm text-slate-700">
            • {line.slice(2)}
          </p>
        )
      }
      if (!line.trim()) return <br key={i} />
      return (
        <p key={i} className="mb-2 text-sm leading-relaxed text-slate-700">
          {line}
        </p>
      )
    })
    .filter(Boolean)
}

export default function ArticlesTool() {
  const { t, locale } = useI18n()
  const [activeId, setActiveId] = useState(null)
  const lang = locale === 'en' ? 'en' : 'zh'

  const active = ARTICLES.find((a) => a.id === activeId)

  if (active) {
    return (
      <ToolPanel>
        <button
          type="button"
          onClick={() => setActiveId(null)}
          className="mb-4 text-sm text-brand-600 hover:underline"
        >
          ← {t('articles.title')}
        </button>
        <h2 className="mb-2 text-2xl font-bold text-slate-900">{active.title[lang]}</h2>
        <p className="mb-6 text-sm text-slate-500">
          {t(`articles.tags.${active.tag}`)} · {t('articles.minRead', { min: active.minRead })}
        </p>
        <div className="prose-sm max-w-none">{renderMarkdown(active.content[lang])}</div>
      </ToolPanel>
    )
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {ARTICLES.map((article) => (
        <article
          key={article.id}
          className="cursor-pointer rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
          onClick={() => setActiveId(article.id)}
          onKeyDown={(e) => e.key === 'Enter' && setActiveId(article.id)}
          role="button"
          tabIndex={0}
        >
          <span className="mb-3 inline-block rounded-full bg-brand-50 px-2 py-0.5 text-xs font-medium text-brand-700">
            {t(`articles.tags.${article.tag}`)}
          </span>
          <h3 className="mb-2 font-bold text-slate-900">{article.title[lang]}</h3>
          <p className="mb-4 text-sm text-slate-600">{article.summary[lang]}</p>
          <span className="text-sm font-semibold text-brand-600">
            {t('articles.readMore')} · {t('articles.minRead', { min: article.minRead })}
          </span>
        </article>
      ))}
    </div>
  )
}
