import { useState } from 'react'
import { saveAs } from 'file-saver'
import JSZip from 'jszip'
import { MAX_FILES } from '../../../config/site'
import { useI18n } from '../../../i18n'
import { trackEvent } from '../../../utils/trackEvent'
import { DropZone, ToolPanel } from '../../ui'

export const STATUS = { pending: 'pending', converting: 'converting', done: 'done', error: 'error' }

function createEntry(file) {
  return {
    id: `${file.name}-${file.size}-${file.lastModified}`,
    file,
    name: file.name,
    status: STATUS.pending,
    error: null,
    result: null,
    progress: null,
  }
}

function ConvertProgress({ label, percent, indeterminate = false }) {
  return (
    <div className="mt-2 w-full">
      <div className="mb-1 flex items-center justify-between gap-2 text-xs text-slate-500">
        <span className="min-w-0 truncate">{label}</span>
        {!indeterminate && percent != null && <span className="shrink-0 tabular-nums">{percent}%</span>}
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
        {indeterminate ? (
          <div className="h-full w-full animate-pulse rounded-full bg-brand-400/70" />
        ) : (
          <div
            className="h-full rounded-full bg-brand-600 transition-[width] duration-200"
            style={{ width: `${percent ?? 0}%` }}
          />
        )}
      </div>
    </div>
  )
}

function entryProgressLabel(t, entry) {
  const progress = entry.progress
  if (!progress) return t('convert.progressProcessingIndeterminate')

  if (progress.phase === 'download') {
    return t('convert.progressDownloading')
  }
  if (progress.phase === 'process' && progress.percent > 0) {
    return t('convert.progressProcessing')
  }
  return t('convert.progressProcessingIndeterminate')
}

export default function ConvertShell({
  accept,
  filterFile,
  convertFile,
  options,
  trackMode,
  onClear,
  showGlobalProgress = false,
}) {
  const { t } = useI18n()
  const [entries, setEntries] = useState([])
  const [isConverting, setIsConverting] = useState(false)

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

  const clearEntries = () => {
    setEntries([])
    onClear?.()
  }

  const handleConvert = async () => {
    const pending = entries.filter((e) => e.status !== STATUS.done)
    if (!pending.length || isConverting) return

    setIsConverting(true)
    trackEvent('convert', { mode: trackMode, count: pending.length })

    for (const entry of pending) {
      updateEntry(entry.id, { status: STATUS.converting, error: null, progress: null })
      try {
        const result = await convertFile(entry.file, {
          onProgress: (progress) => updateEntry(entry.id, { progress }),
        })
        updateEntry(entry.id, { status: STATUS.done, result, progress: null })
      } catch (err) {
        console.error('[joyjoy] convert failed:', entry.name, err)
        updateEntry(entry.id, { status: STATUS.error, error: err.message, progress: null })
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
  const activeEntry = entries.find((e) => e.status === STATUS.converting)

  return (
    <ToolPanel>
      {options}

      {showGlobalProgress && isConverting && activeEntry && (
        <div className="mb-4 rounded-xl border border-brand-200 bg-brand-50/60 px-4 py-3">
          <p className="mb-1 text-sm font-medium text-brand-800">{activeEntry.name}</p>
          <ConvertProgress
            label={entryProgressLabel(t, activeEntry)}
            percent={activeEntry.progress?.percent}
            indeterminate={
              !activeEntry.progress
              || (activeEntry.progress.phase === 'process' && !activeEntry.progress.percent)
            }
          />
        </div>
      )}

      <DropZone onFiles={addFiles} hint={t('common.dropHint')} accept={accept} />

      {entries.length > 0 && (
        <>
          <ul className="my-4 divide-y divide-slate-100 rounded-lg border border-slate-200">
            {entries.map((entry) => (
              <li key={entry.id} className="px-4 py-3 text-sm">
                <div className="flex items-center gap-3">
                  <span className="min-w-0 flex-1 truncate">{entry.name}</span>
                  <span className="shrink-0 text-xs text-slate-500">
                    {entry.status === STATUS.done && t('common.download')}
                    {entry.status === STATUS.converting && !entry.progress && t('common.processing')}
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
                </div>
                {entry.status === STATUS.converting && entry.progress && !showGlobalProgress && (
                  <ConvertProgress
                    label={entryProgressLabel(t, entry)}
                    percent={entry.progress.percent}
                    indeterminate={entry.progress.phase === 'process' && !entry.progress.percent}
                  />
                )}
              </li>
            ))}
          </ul>
          <button
            type="button"
            onClick={clearEntries}
            className="mb-4 text-sm text-slate-500 hover:text-slate-700"
          >
            {t('common.clear')}
          </button>
        </>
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
