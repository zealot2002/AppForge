import { useMemo, useState } from 'react'
import { useI18n } from '../../i18n'
import { decodeUnicode, formatAndroidLog } from '../../utils/tools'
import { TabBar, ToolPanel } from '../ui'

const PRESET_LABELS = {
  email: 'format.presetEmail',
  url: 'format.presetUrl',
  androidTag: 'format.presetAndroidTag',
}

const REGEX_PRESETS = {
  email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  url: /^https?:\/\/[^\s/$.?#].[^\s]*$/i,
  androidTag: /^[A-Za-z][A-Za-z0-9_]{0,22}$/,
}

export default function FormatTool() {
  const { t } = useI18n()
  const [tab, setTab] = useState('json')
  const [input, setInput] = useState('')
  const [regexPattern, setRegexPattern] = useState('')
  const [regexFlags, setRegexFlags] = useState('g')
  const [testText, setTestText] = useState('')

  const tabs = [
    { id: 'json', label: t('format.tabJson') },
    { id: 'base64', label: t('format.tabBase64') },
    { id: 'regex', label: t('format.tabRegex') },
    { id: 'android-log', label: t('format.tabAndroidLog') },
    { id: 'unicode', label: t('format.tabUnicode') },
  ]

  const output = useMemo(() => {
    try {
      if (tab === 'json') {
        const parsed = JSON.parse(input)
        return JSON.stringify(parsed, null, 2)
      }
      if (tab === 'base64') {
        return btoa(unescape(encodeURIComponent(input)))
      }
      if (tab === 'android-log') return formatAndroidLog(input)
      if (tab === 'unicode') return decodeUnicode(input)
      return ''
    } catch (err) {
      return `Error: ${err.message}`
    }
  }, [tab, input])

  const minifyJson = () => {
    try {
      setInput(JSON.stringify(JSON.parse(input)))
    } catch {
      /* keep input */
    }
  }

  const decodeBase64 = () => {
    try {
      setInput(decodeURIComponent(escape(atob(input))))
    } catch (err) {
      setInput(`Error: ${err.message}`)
    }
  }

  const regexResult = useMemo(() => {
    if (tab !== 'regex' || !regexPattern) return { matches: [], error: null }
    try {
      const re = new RegExp(regexPattern, regexFlags)
      const matches = [...testText.matchAll(re)]
      return { matches, error: null }
    } catch (err) {
      return { matches: [], error: err.message }
    }
  }, [tab, regexPattern, regexFlags, testText])

  return (
    <ToolPanel>
      <TabBar tabs={tabs} active={tab} onChange={setTab} />

      {tab === 'regex' ? (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {Object.entries(REGEX_PRESETS).map(([key, re]) => (
              <button
                key={key}
                type="button"
                onClick={() => setRegexPattern(re.source)}
                className="rounded-lg border border-slate-300 px-3 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50"
              >
                {t(PRESET_LABELS[key])}
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <input
              value={regexPattern}
              onChange={(e) => setRegexPattern(e.target.value)}
              placeholder="/pattern/"
              className="flex-1 rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm"
            />
            <input
              value={regexFlags}
              onChange={(e) => setRegexFlags(e.target.value)}
              className="w-16 rounded-lg border border-slate-300 px-2 py-2 font-mono text-sm"
            />
          </div>
          <label className="block text-sm font-medium text-slate-700">{t('format.input')}</label>
          <textarea
            value={testText}
            onChange={(e) => setTestText(e.target.value)}
            rows={6}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm"
            placeholder="Test string…"
          />
          {regexResult.error ? (
            <p className="text-sm text-red-600">{regexResult.error}</p>
          ) : (
            <p className="text-sm text-brand-700">
              {t('format.matches', { count: regexResult.matches.length })}
            </p>
          )}
          {regexResult.matches.length > 0 && (
            <pre className="overflow-auto rounded-lg bg-slate-900 p-4 text-xs text-green-400">
              {regexResult.matches.map((m, i) => `[${i}] ${JSON.stringify(m[0])} @ ${m.index}\n`).join('')}
            </pre>
          )}
        </div>
      ) : (
        <>
          <div className="mb-2 flex gap-2">
            {tab === 'json' && (
              <>
                <button type="button" onClick={minifyJson} className="rounded border px-3 py-1 text-xs">{t('format.minify')}</button>
                <button type="button" onClick={() => setInput(output)} className="rounded border px-3 py-1 text-xs">{t('format.prettify')}</button>
              </>
            )}
            {tab === 'base64' && (
              <>
                <button type="button" onClick={() => setInput(output)} className="rounded border px-3 py-1 text-xs">{t('format.encode')}</button>
                <button type="button" onClick={decodeBase64} className="rounded border px-3 py-1 text-xs">{t('format.decode')}</button>
              </>
            )}
          </div>
          <label className="mb-1 block text-sm font-medium text-slate-700">{t('format.input')}</label>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            rows={8}
            className="mb-4 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm"
          />
          <label className="mb-1 block text-sm font-medium text-slate-700">{t('format.output')}</label>
          <textarea
            readOnly
            value={output}
            rows={8}
            className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm"
          />
        </>
      )}
    </ToolPanel>
  )
}
