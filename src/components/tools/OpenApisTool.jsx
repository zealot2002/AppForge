import { useMemo, useState } from 'react'
import { OPEN_API_CATEGORIES, OPEN_APIS } from '../../data/openApis'
import { useI18n } from '../../i18n'
import { useDebouncedSearchTrack } from '../../utils/useDebouncedSearchTrack'
import { trackApis } from '../../utils/trackEvent'
import { CopyButton, TabBar, ToolPanel } from '../ui'

function ApiTag({ tag }) {
  const { t } = useI18n()
  const styles = {
    free: 'bg-emerald-50 text-emerald-700',
    mock: 'bg-brand-50 text-brand-700',
    key: 'bg-amber-50 text-amber-700',
  }
  return (
    <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${styles[tag] ?? 'bg-slate-100 text-slate-600'}`}>
      {t(`apis.tags.${tag}`)}
    </span>
  )
}

function ApiCard({ api }) {
  const { t } = useI18n()
  const copyUrl = api.sample || api.home

  return (
    <article className="rounded-xl border border-slate-200 bg-slate-50/50 p-4 transition hover:border-brand-200 hover:bg-white">
      <div className="mb-2 flex flex-wrap items-start justify-between gap-2">
        <h3 className="font-semibold text-slate-900">{t(`apis.items.${api.id}.name`)}</h3>
        <div className="flex flex-wrap gap-1">
          {api.tags.map((tag) => (
            <ApiTag key={tag} tag={tag} />
          ))}
        </div>
      </div>
      <p className="mb-3 text-sm leading-relaxed text-slate-600">{t(`apis.items.${api.id}.desc`)}</p>
      {api.sample && (
        <p className="mb-3 truncate font-mono text-xs text-slate-500" title={api.sample}>
          {api.sample}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <a
          href={api.doc}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => trackApis('doc', { id: api.id })}
          className="rounded-lg bg-brand-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-brand-700"
        >
          {t('apis.doc')} ↗
        </a>
        {api.sample && (
          <a
            href={api.sample}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackApis('try', { id: api.id })}
            className="rounded-lg border border-brand-600 px-3 py-1.5 text-xs font-semibold text-brand-700 hover:bg-brand-50"
          >
            {t('apis.try')} ↗
          </a>
        )}
        <CopyButton text={copyUrl} className="!bg-slate-200 !text-slate-800 hover:!bg-slate-300" />
      </div>
    </article>
  )
}

export default function OpenApisTool() {
  const { t } = useI18n()
  const [category, setCategory] = useState('mock')
  const [query, setQuery] = useState('')

  const tabs = [
    { id: 'all', label: t('apis.categoryAll') },
    ...OPEN_API_CATEGORIES.map((c) => ({
      id: c.id,
      label: t(`apis.categories.${c.id}`),
    })),
  ]

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return OPEN_APIS.filter((api) => {
      if (category !== 'all' && api.category !== category) return false
      if (!q) return true
      const name = t(`apis.items.${api.id}.name`).toLowerCase()
      const desc = t(`apis.items.${api.id}.desc`).toLowerCase()
      return name.includes(q) || desc.includes(q) || api.home.toLowerCase().includes(q)
    })
  }, [category, query, t])

  useDebouncedSearchTrack('apis_search', query, filtered.length)

  return (
    <ToolPanel>
      <p className="mb-4 text-sm text-slate-600">{t('apis.hint')}</p>

      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={t('apis.search')}
        className="mb-4 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
      />

      <TabBar
        tabs={tabs}
        active={category}
        onChange={(id) => {
          trackApis('category', { category: id })
          setCategory(id)
        }}
      />

      <p className="mb-4 text-xs text-slate-500">{t('apis.count', { count: filtered.length })}</p>

      {filtered.length === 0 ? (
        <p className="text-sm text-slate-400">{t('apis.empty')}</p>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {filtered.map((api) => (
            <ApiCard key={api.id} api={api} />
          ))}
        </div>
      )}
    </ToolPanel>
  )
}
