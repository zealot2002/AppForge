import { useState } from 'react'
import { saveAs } from 'file-saver'
import JSZip from 'jszip'
import { MAX_FILES } from '../../config/site'
import { useI18n } from '../../i18n'
import { convertSvgFileToPng, convertImageToWebp } from '../../utils/tools'
import { trackEvent } from '../../utils/trackEvent'
import { DropZone, TabBar, ToolPanel } from '../ui'

const STATUS = { pending: 'pending', converting: 'converting', done: 'done', error: 'error' }

function createEntry(file) {
  return {
    id: `${file.name}-${file.size}-${file.lastModified}`,
    file,
    name: file.name,
    status: STATUS.pending,
    error: null,
    result: null,
  }
}

export default function ConvertTool() {
  const { t } = useI18n()
  const [mode, setMode] = useState('svg-png')
  const [entries, setEntries] = useState([])
  const [isConverting, setIsConverting] = useState(false)
  const [scale, setScale] = useState(2)
  const [quality, setQuality] = useState(0.85)

  const tabs = [
    { id: 'svg-png', label: t('convert.tabSvgPng') },
    { id: 'png-webp', label: t('convert.tabPngWebp') },
  ]

  const accept =
    mode === 'svg-png' ? '.svg,image/svg+xml' : '.png,.jpg,.jpeg,image/png,image/jpeg'

  const filterFile = (file) => {
    const name = file.name.toLowerCase()
    if (mode === 'svg-png') return name.endsWith('.svg')
    return /\.(png|jpe?g)$/.test(name)
  }

  const addFiles = (fileList) => {
    const files = Array.from(fileList).filter(filterFile)
    if (!files.length) return
    setEntries((prev) => {
      const ids = new Set(prev.map((e) => e.id))
      const next = files.map(createEntry).filter((e) => !ids.has(e.id))
      return [...prev, ...next].slice(0, MAX_FILES)
    })
  }

  const updateEntry = (id, patch) => {
    setEntries((prev) => prev.map((e) => (e.id === id ? { ...e, ...patch } : e)))
  }

  const handleConvert = async () => {
    const pending = entries.filter((e) => e.status !== STATUS.done)
    if (!pending.length || isConverting) return

    setIsConverting(true)
    trackEvent('convert', { mode, count: pending.length })

    for (const entry of pending) {
      updateEntry(entry.id, { status: STATUS.converting, error: null })
      try {
        const result =
          mode === 'svg-png'
            ? await convertSvgFileToPng(entry.file, scale)
            : await convertImageToWebp(entry.file, quality)
        updateEntry(entry.id, { status: STATUS.done, result })
      } catch (err) {
        updateEntry(entry.id, { status: STATUS.error, error: err.message })
      }
    }

    setIsConverting(false)
  }

  const handleSaveAll = async () => {
    const done = entries.filter((e) => e.status === STATUS.done && e.result)
    if (!done.length) return
    if (done.length === 1) {
      saveAs(done[0].result.blob, done[0].result.filename)
      return
    }
    const zip = new JSZip()
    done.forEach((e) => zip.file(e.result.filename, e.result.blob))
    saveAs(await zip.generateAsync({ type: 'blob' }), 'appforge-converted.zip')
  }

  const pendingCount = entries.filter((e) => e.status === STATUS.pending).length
  const doneCount = entries.filter((e) => e.status === STATUS.done).length

  return (
    <ToolPanel>
      <TabBar tabs={tabs} active={mode} onChange={(id) => { setMode(id); setEntries([]) }} />

      <div className="mb-4 flex flex-wrap items-center gap-3">
        {mode === 'svg-png' ? (
          <label className="flex items-center gap-2 text-sm text-slate-600">
            {t('convert.scale')}
            <select
              value={scale}
              onChange={(e) => setScale(Number(e.target.value))}
              className="rounded border border-slate-300 px-2 py-1"
            >
              {[1, 2, 3, 4].map((n) => (
                <option key={n} value={n}>{n}x</option>
              ))}
            </select>
          </label>
        ) : (
          <label className="flex items-center gap-2 text-sm text-slate-600">
            {t('convert.quality')}
            <input
              type="range"
              min="0.5"
              max="1"
              step="0.05"
              value={quality}
              onChange={(e) => setQuality(Number(e.target.value))}
            />
            <span>{Math.round(quality * 100)}%</span>
          </label>
        )}
      </div>

      <DropZone onFiles={addFiles} hint={t('common.dropHint')} accept={accept} />

      {entries.length > 0 && (
        <ul className="my-4 divide-y divide-slate-100 rounded-lg border border-slate-200">
          {entries.map((entry) => (
            <li key={entry.id} className="flex items-center gap-3 px-4 py-3 text-sm">
              <span className="min-w-0 flex-1 truncate">{entry.name}</span>
              <span className="text-xs text-slate-500">
                {entry.status === STATUS.done && t('common.download')}
                {entry.status === STATUS.converting && t('common.processing')}
                {entry.status === STATUS.error && (entry.error || t('common.error'))}
              </span>
              {entry.status === STATUS.done && (
                <button
                  type="button"
                  onClick={() => saveAs(entry.result.blob, entry.result.filename)}
                  className="rounded bg-emerald-600 px-3 py-1 text-xs font-semibold text-white"
                >
                  {t('common.download')}
                </button>
              )}
            </li>
          ))}
        </ul>
      )}

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={handleConvert}
          disabled={!pendingCount || isConverting}
          className="rounded-lg bg-brand-600 px-6 py-3 text-sm font-bold text-white hover:bg-brand-700 disabled:opacity-40"
        >
          {isConverting ? t('common.processing') : t('convert.convert', { count: pendingCount || entries.length })}
        </button>
        <button
          type="button"
          onClick={handleSaveAll}
          disabled={!doneCount}
          className="rounded-lg border-2 border-brand-600 px-6 py-3 text-sm font-bold text-brand-700 disabled:opacity-40"
        >
          {t('convert.saveAll', { count: doneCount })}
        </button>
      </div>
    </ToolPanel>
  )
}
