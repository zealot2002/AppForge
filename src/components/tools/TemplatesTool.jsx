import { useMemo, useState } from 'react'
import { CODE_TEMPLATES } from '../../data/templates'
import { useI18n } from '../../i18n'
import { CopyButton, ToolPanel } from '../ui'

export default function TemplatesTool() {
  const { t, messages, locale } = useI18n()
  const [category, setCategory] = useState('all')
  const [platform, setPlatform] = useState('all')

  const categories = [
    { id: 'all', label: t('common.all') },
    ...Object.entries(messages.templates.categories).map(([id, label]) => ({ id, label })),
  ]

  const filtered = useMemo(() => {
    return CODE_TEMPLATES.filter((item) => {
      if (category !== 'all' && item.category !== category) return false
      if (platform !== 'all' && item.platform !== platform) return false
      return true
    })
  }, [category, platform])

  const lang = locale === 'en' ? 'en' : 'zh'

  return (
    <ToolPanel>
      <div className="mb-6 flex flex-wrap gap-2">
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setCategory(cat.id)}
            className={`rounded-lg px-3 py-1.5 text-sm ${
              category === cat.id ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-600'
            }`}
          >
            {cat.label}
          </button>
        ))}
        <span className="mx-2 w-px bg-slate-200" />
        {['all', 'android', 'ios'].map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => setPlatform(p)}
            className={`rounded-lg px-3 py-1.5 text-sm ${
              platform === p ? 'bg-slate-800 text-white' : 'bg-slate-100 text-slate-600'
            }`}
          >
            {t(`common.${p}`)}
          </button>
        ))}
      </div>

      <div className="space-y-6">
        {filtered.map((item) => (
          <article key={item.id} className="rounded-xl border border-slate-200 overflow-hidden">
            <div className="flex items-center justify-between bg-slate-50 px-4 py-3">
              <div>
                <h3 className="font-semibold text-slate-900">{item.title[lang]}</h3>
                <p className="text-xs text-slate-500">
                  {t(`common.${item.platform}`)} · {t(`common.${item.lang}`)}
                </p>
              </div>
              <CopyButton text={item.code} />
            </div>
            <pre className="overflow-auto bg-slate-900 p-4 text-xs leading-relaxed text-slate-100">
              {item.code}
            </pre>
          </article>
        ))}
      </div>
    </ToolPanel>
  )
}
