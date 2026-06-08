import { useMemo, useState } from 'react'
import { CODING_STANDARDS } from '../../data/standards'
import { useI18n } from '../../i18n'
import { ToolPanel } from '../ui'

export default function StandardsTool() {
  const { t, locale } = useI18n()
  const [source, setSource] = useState('all')
  const [query, setQuery] = useState('')

  const lang = locale === 'en' ? 'en' : 'zh'

  const filtered = useMemo(() => {
    const q = query.toLowerCase()
    return CODING_STANDARDS.filter((section) => {
      if (source !== 'all' && section.source !== source) return false
      if (!q) return true
      const hay = JSON.stringify(section).toLowerCase()
      return hay.includes(q)
    })
  }, [source, query])

  return (
    <ToolPanel>
      <div className="mb-6 flex flex-wrap gap-3">
        {['all', 'google', 'alibaba'].map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setSource(s)}
            className={`rounded-lg px-4 py-2 text-sm font-medium ${
              source === s ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-600'
            }`}
          >
            {s === 'all' ? t('common.all') : t(`standards.sources.${s}`)}
          </button>
        ))}
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t('common.search')}
          className="ml-auto rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
      </div>

      <div className="space-y-8">
        {filtered.map((section) => (
          <section key={section.id}>
            <h3 className="mb-4 text-lg font-bold text-slate-900">{section.title[lang]}</h3>
            <div className="space-y-4">
              {section.rules.map((rule, i) => (
                <div key={i} className="rounded-xl border border-slate-200 p-4">
                  <h4 className="mb-2 font-semibold text-slate-800">{rule.title[lang]}</h4>
                  <p className="mb-3 text-sm text-slate-600">{rule.note[lang]}</p>
                  <div className="grid gap-3 md:grid-cols-2">
                    <div className="rounded-lg bg-red-50 p-3">
                      <p className="mb-1 text-xs font-semibold text-red-700">{t('standards.bad')}</p>
                      <pre className="overflow-auto text-xs text-red-900">{rule.bad}</pre>
                    </div>
                    <div className="rounded-lg bg-emerald-50 p-3">
                      <p className="mb-1 text-xs font-semibold text-emerald-700">{t('standards.good')}</p>
                      <pre className="overflow-auto text-xs text-emerald-900">{rule.good}</pre>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
    </ToolPanel>
  )
}
