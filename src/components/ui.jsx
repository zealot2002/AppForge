import { useState } from 'react'
import { useI18n } from '../i18n'
import { copyText } from '../utils/tools'
import { trackEvent } from '../utils/trackEvent'

export function CopyButton({ text, className = '' }) {
  const { t } = useI18n()
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    await copyText(text)
    setCopied(true)
    trackEvent('copy', { length: text.length })
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      className={`rounded-lg bg-brand-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-brand-700 ${className}`}
    >
      {copied ? t('common.copied') : t('common.copy')}
    </button>
  )
}

export function ToolPanel({ children, className = '' }) {
  return (
    <section
      className={`rounded-2xl border border-slate-200 bg-white p-6 shadow-sm ${className}`}
    >
      {children}
    </section>
  )
}

export function TabBar({ tabs, active, onChange }) {
  return (
    <div className="mb-6 flex flex-wrap gap-2 border-b border-slate-100 pb-4">
      {tabs.map((tab) => {
        if (tab.href) {
          return (
            <a
              key={tab.id}
              href={tab.href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-lg px-4 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-100"
            >
              {tab.label}
              {tab.external && <span aria-hidden="true">↗</span>}
            </a>
          )
        }

        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onChange(tab.id)}
            className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
              active === tab.id
                ? 'bg-brand-600 text-white'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            {tab.label}
          </button>
        )
      })}
    </div>
  )
}

export function DropZone({ onFiles, hint, accept }) {
  const [dragging, setDragging] = useState(false)
  const inputId = 'file-drop-input'

  const handleFiles = (fileList) => {
    if (fileList?.length) onFiles(fileList)
  }

  return (
    <div
      onDrop={(e) => {
        e.preventDefault()
        setDragging(false)
        handleFiles(e.dataTransfer.files)
      }}
      onDragOver={(e) => {
        e.preventDefault()
        setDragging(true)
      }}
      onDragLeave={() => setDragging(false)}
      onClick={() => document.getElementById(inputId)?.click()}
      className={`mb-6 cursor-pointer rounded-xl border-2 border-dashed px-6 py-10 text-center transition ${
        dragging
          ? 'border-brand-500 bg-brand-50'
          : 'border-slate-300 bg-slate-50 hover:border-brand-400'
      }`}
    >
      <input
        id={inputId}
        type="file"
        accept={accept}
        multiple
        className="hidden"
        onChange={(e) => {
          handleFiles(e.target.files)
          e.target.value = ''
        }}
      />
      <p className="text-slate-600">{hint}</p>
    </div>
  )
}
