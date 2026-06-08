import { useCallback, useEffect, useRef, useState } from 'react'
import { MAX_FILES } from '../../config/site'
import { useI18n } from '../../i18n'
import { isRasterImageFile } from '../../utils/convert/image'
import { OCR_LANGUAGES, recognizeImage, terminateOcrWorker } from '../../utils/convert/ocr'
import { copyText } from '../../utils/tools'
import { trackEvent } from '../../utils/trackEvent'
import { CopyButton, DropZone, ToolPanel } from '../ui'

const STATUS = { pending: 'pending', processing: 'processing', done: 'done', error: 'error' }

const PHASE_LABELS = {
  'loading tesseract core': 'ocr.statusLoadingCore',
  'initializing tesseract': 'ocr.statusInitializing',
  'loading language traineddata': 'ocr.statusLoadingLang',
  'initializing api': 'ocr.statusInitializingApi',
  'recognizing text': 'ocr.statusRecognizing',
}

function createEntry(file) {
  return {
    id: `${file.name}-${file.size}-${file.lastModified}`,
    file,
    name: file.name,
    preview: URL.createObjectURL(file),
    status: STATUS.pending,
    progress: 0,
    error: null,
    text: null,
  }
}

export default function OcrTool() {
  const { t } = useI18n()
  const [entries, setEntries] = useState([])
  const [lang, setLang] = useState('chi_sim+eng')
  const [isRunning, setIsRunning] = useState(false)
  const [phaseStatus, setPhaseStatus] = useState('')
  const entriesRef = useRef(entries)
  entriesRef.current = entries

  useEffect(() => {
    return () => {
      entriesRef.current.forEach((e) => e.preview && URL.revokeObjectURL(e.preview))
      terminateOcrWorker()
    }
  }, [])

  const updateEntry = useCallback((id, patch) => {
    setEntries((prev) => prev.map((e) => (e.id === id ? { ...e, ...patch } : e)))
  }, [])

  const addFiles = (fileList) => {
    const files = Array.from(fileList).filter(isRasterImageFile)
    if (!files.length) return
    setEntries((prev) => {
      prev.forEach((e) => e.preview && URL.revokeObjectURL(e.preview))
      return files.map(createEntry).slice(0, MAX_FILES)
    })
    setPhaseStatus('')
  }

  const clearAll = () => {
    entries.forEach((e) => e.preview && URL.revokeObjectURL(e.preview))
    setEntries([])
    setPhaseStatus('')
  }

  const handleRecognize = async () => {
    const pending = entries.filter((e) => e.status !== STATUS.done)
    if (!pending.length || isRunning) return

    setIsRunning(true)
    trackEvent('ocr', { lang, count: pending.length })

    for (const entry of pending) {
      updateEntry(entry.id, { status: STATUS.processing, progress: 0, error: null, text: null })
      try {
        const text = await recognizeImage(entry.file, lang, ({ status, progress }) => {
          setPhaseStatus(status)
          updateEntry(entry.id, { progress })
        })
        updateEntry(entry.id, { status: STATUS.done, text, progress: 1 })
      } catch (err) {
        console.error('[joyjoy] ocr failed:', entry.name, err)
        updateEntry(entry.id, { status: STATUS.error, error: err.message })
      }
    }

    setPhaseStatus('')
    setIsRunning(false)
  }

  const allText = entries
    .filter((e) => e.status === STATUS.done && e.text)
    .map((e) => `--- ${e.name} ---\n${e.text}`)
    .join('\n\n')

  const pendingCount = entries.filter((e) => e.status === STATUS.pending || e.status === STATUS.error).length
  const doneCount = entries.filter((e) => e.status === STATUS.done).length

  const statusLabel = phaseStatus
    ? t(PHASE_LABELS[phaseStatus] || 'common.processing')
    : ''

  return (
    <ToolPanel>
      <div className="mb-4 flex flex-wrap items-center gap-4">
        <label className="flex items-center gap-2 text-sm text-slate-600">
          {t('ocr.language')}
          <select
            value={lang}
            onChange={(e) => setLang(e.target.value)}
            disabled={isRunning}
            className="rounded border border-slate-300 px-2 py-1"
          >
            {OCR_LANGUAGES.map((item) => (
              <option key={item.id} value={item.id}>
                {t(`ocr.${item.labelKey}`)}
              </option>
            ))}
          </select>
        </label>
        <p className="text-xs text-slate-500">{t('ocr.hint')}</p>
      </div>

      <DropZone
        onFiles={addFiles}
        hint={t('ocr.dropHint')}
        accept=".png,.jpg,.jpeg,.webp,.gif,.bmp,image/*"
      />

      {entries.length > 0 && (
        <>
          <ul className="my-4 divide-y divide-slate-100 rounded-lg border border-slate-200">
            {entries.map((entry) => (
              <li key={entry.id} className="px-4 py-3">
                <div className="flex items-start gap-3">
                  <img
                    src={entry.preview}
                    alt=""
                    className="h-14 w-14 shrink-0 rounded border border-slate-200 object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-slate-800">{entry.name}</p>
                    {entry.status === STATUS.processing && (
                      <div className="mt-2">
                        <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
                          <div
                            className="h-full bg-brand-600 transition-all"
                            style={{ width: `${Math.round(entry.progress * 100)}%` }}
                          />
                        </div>
                        <p className="mt-1 text-xs text-slate-500">
                          {statusLabel} {Math.round(entry.progress * 100)}%
                        </p>
                      </div>
                    )}
                    {entry.status === STATUS.error && (
                      <p className="mt-1 text-xs text-red-600">{entry.error || t('common.error')}</p>
                    )}
                    {entry.status === STATUS.done && entry.text && (
                      <div className="mt-2">
                        <pre className="max-h-40 overflow-auto whitespace-pre-wrap rounded bg-slate-50 p-2 text-xs text-slate-700">
                          {entry.text}
                        </pre>
                        <div className="mt-2">
                          <CopyButton text={entry.text} />
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </li>
            ))}
          </ul>

          {allText && (
            <div className="mb-4 rounded-lg border border-slate-200 bg-slate-50 p-4">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-sm font-semibold text-slate-700">{t('ocr.allResults')}</span>
                <CopyButton text={allText} />
              </div>
              <pre className="max-h-48 overflow-auto whitespace-pre-wrap text-xs text-slate-600">
                {allText}
              </pre>
            </div>
          )}

          <button
            type="button"
            onClick={clearAll}
            disabled={isRunning}
            className="mb-4 text-sm text-slate-500 hover:text-slate-700 disabled:opacity-40"
          >
            {t('common.clear')}
          </button>
        </>
      )}

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={handleRecognize}
          disabled={!entries.length || isRunning}
          className="rounded-lg bg-brand-600 px-6 py-3 text-sm font-bold text-white hover:bg-brand-700 disabled:opacity-40"
        >
          {isRunning ? t('common.processing') : t('ocr.recognize', { count: pendingCount || entries.length })}
        </button>
        {doneCount > 0 && allText && (
          <button
            type="button"
            onClick={() => copyText(allText)}
            className="rounded-lg border-2 border-brand-600 px-6 py-3 text-sm font-bold text-brand-700"
          >
            {t('ocr.copyAll')}
          </button>
        )}
      </div>
    </ToolPanel>
  )
}
