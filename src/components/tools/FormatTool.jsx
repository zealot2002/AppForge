import { useMemo, useState, useCallback } from 'react'
import { useI18n } from '../../i18n'
import { decodeUnicode } from '../../utils/tools'
import { TabBar, ToolPanel } from '../ui'
import AsciiTable from './AsciiTable'

const PRESET_LABELS = {
  email: 'format.presetEmail',
  url: 'format.presetUrl',
  phone: 'format.presetPhone',
  idcard: 'format.presetIdCard',
  ip: 'format.presetIp',
  plate: 'format.presetPlate',
}

const REGEX_PRESETS = {
  email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  url: /^https?:\/\/[^\s/$.?#].[^\s]*$/i,
  phone: /^1[3-9]\d{9}$/,
  idcard: /^[1-9]\d{5}(19|20)\d{2}(0[1-9]|1[0-2])(0[1-9]|[12]\d|3[01])\d{3}[\dXx]$/,
  ip: /^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/,
  plate: /^[京津沪渝冀豫云辽黑湘皖鲁新苏浙赣鄂桂甘晋蒙陕吉闽贵粤青藏川宁琼使领][A-HJ-NP-Z][A-HJ-NP-Z0-9]{4,5}[A-HJ-NP-Z0-9挂学警港澳]$/,
}

function generateQRCode(text, size = 200) {
  const encoded = encodeURIComponent(text)
  return `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&data=${encoded}`
}

function hexToRgb(hex) {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
  return result ? {
    r: parseInt(result[1], 16),
    g: parseInt(result[2], 16),
    b: parseInt(result[3], 16)
  } : null
}

function rgbToHsl(r, g, b) {
  r /= 255; g /= 255; b /= 255
  const max = Math.max(r, g, b), min = Math.min(r, g, b)
  let h, s, l = (max + min) / 2

  if (max === min) {
    h = s = 0
  } else {
    const d = max - min
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
    switch (max) {
      case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break
      case g: h = ((b - r) / d + 2) / 6; break
      case b: h = ((r - g) / d + 4) / 6; break
      default: h = 0
    }
  }

  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100)
  }
}

function rgbToHex(r, g, b) {
  return '#' + [r, g, b].map(x => {
    const hex = Math.round(x).toString(16)
    return hex.length === 1 ? '0' + hex : hex
  }).join('')
}

export default function FormatTool() {
  const { t } = useI18n()
  const [tab, setTab] = useState('json')
  const [input, setInput] = useState('')
  const [regexPattern, setRegexPattern] = useState('')
  const [regexFlags, setRegexFlags] = useState('g')
  const [testText, setTestText] = useState('')
  const [hashType, setHashType] = useState('md5')
  const [qrSize, setQrSize] = useState(200)
  const [colorHex, setColorHex] = useState('#3b82f6')
  const [colorRgb, setColorRgb] = useState({ r: 59, g: 130, b: 246 })
  const [timestamp, setTimestamp] = useState('')
  const [timestampMs, setTimestampMs] = useState(false)
  const [urlInput, setUrlInput] = useState('')

  const tabs = [
    { id: 'json', label: t('format.tabJson') },
    { id: 'base64', label: t('format.tabBase64') },
    { id: 'regex', label: t('format.tabRegex') },
    { id: 'unicode', label: t('format.tabUnicode') },
    { id: 'hash', label: t('format.tabHash') },
    { id: 'qrcode', label: t('format.tabQrcode') },
    { id: 'color', label: t('format.tabColor') },
    { id: 'timestamp', label: t('format.tabTimestamp') },
    { id: 'ascii', label: t('format.tabAscii') },
    { id: 'url', label: t('format.tabUrl') },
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
      if (tab === 'hash') {
        const encoder = new TextEncoder()
        const data = encoder.encode(input)
        const algorithm = hashType === 'md5' ? 'MD5' : 'SHA-1'
        return crypto.subtle.digest(algorithm, data).then(hash => {
          return Array.from(new Uint8Array(hash)).map(b => b.toString(16).padStart(2, '0')).join('')
        }).catch(() => '')
      }
      if (tab === 'unicode') return decodeUnicode(input)
      return ''
    } catch (err) {
      return `Error: ${err.message}`
    }
  }, [tab, input, hashType])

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
      return { matches, error: err.message }
    }
  }, [tab, regexPattern, regexFlags, testText])

  const hashResult = useMemo(() => {
    if (tab !== 'hash' || !input) return ''
    const encoder = new TextEncoder()
    const data = encoder.encode(input)
    const algorithm = hashType === 'md5' ? 'MD5' : 'SHA-1'
    return crypto.subtle.digest(algorithm, data).then(hash => {
      return Array.from(new Uint8Array(hash)).map(b => b.toString(16).padStart(2, '0')).join('')
    }).catch(() => '')
  }, [tab, input, hashType])

  const timestampResult = useMemo(() => {
    if (!timestamp) return { date: '', ts: '' }
    if (/^\d+$/.test(timestamp)) {
      const ts = timestampMs ? parseInt(timestamp) : parseInt(timestamp) * 1000
      return {
        date: new Date(ts).toLocaleString(),
        ts: ''
      }
    } else {
      const ts = new Date(timestamp).getTime()
      return {
        date: '',
        ts: timestampMs ? ts : Math.floor(ts / 1000)
      }
    }
  }, [timestamp, timestampMs])

  const handleColorChange = useCallback((type, value) => {
    if (type === 'hex') {
      setColorHex(value)
      const rgb = hexToRgb(value)
      if (rgb) {
        setColorRgb(rgb)
      }
    } else if (type === 'rgb') {
      setColorRgb(value)
      setColorHex(rgbToHex(value.r, value.g, value.b))
    }
  }, [])

  const copyToClipboard = useCallback(async (text, label) => {
    await navigator.clipboard.writeText(text)
    alert(t('format.copied', { label }))
  }, [t])

  const qrCodeUrl = useMemo(() => {
    if (!input) return ''
    return generateQRCode(input, qrSize)
  }, [input, qrSize])

  const colorHsl = useMemo(() => {
    return rgbToHsl(colorRgb.r, colorRgb.g, colorRgb.b)
  }, [colorRgb])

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
      ) : tab === 'hash' ? (
        <div className="space-y-4">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setHashType('md5')}
              className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${hashType === 'md5' ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
            >
              MD5
            </button>
            <button
              type="button"
              onClick={() => setHashType('sha1')}
              className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${hashType === 'sha1' ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
            >
              SHA-1
            </button>
          </div>
          <label className="mb-1 block text-sm font-medium text-slate-700">{t('format.input')}</label>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            rows={4}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm"
            placeholder={t('format.hashHint')}
          />
          {input && (
            <>
              <label className="mb-1 block text-sm font-medium text-slate-700">{hashType.toUpperCase()}</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  readOnly
                  value={typeof hashResult === 'string' ? hashResult : ''}
                  className="flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm"
                />
                <button
                  type="button"
                  onClick={() => copyToClipboard(typeof hashResult === 'string' ? hashResult : '', hashType.toUpperCase())}
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
                >
                  {t('format.copy')}
                </button>
              </div>
            </>
          )}
        </div>
      ) : tab === 'qrcode' ? (
        <div className="space-y-4">
          <label className="mb-1 block text-sm font-medium text-slate-700">{t('format.input')}</label>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            rows={4}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm"
            placeholder={t('format.qrcodeHint')}
          />
          <div className="flex items-center gap-4">
            <label className="text-sm font-medium text-slate-700">{t('format.size')}</label>
            <input
              type="range"
              min="100"
              max="400"
              value={qrSize}
              onChange={(e) => setQrSize(parseInt(e.target.value))}
              className="flex-1"
            />
            <span className="w-16 text-center font-mono text-sm">{qrSize}x{qrSize}</span>
          </div>
          {qrCodeUrl && (
            <div className="flex flex-col items-center">
              <img
                src={qrCodeUrl}
                alt="QR Code"
                className="mb-4 rounded-lg border border-slate-200 bg-white p-4"
              />
              <button
                type="button"
                onClick={() => window.open(qrCodeUrl, '_blank')}
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
              >
                {t('format.openImage')}
              </button>
            </div>
          )}
        </div>
      ) : tab === 'color' ? (
        <div className="space-y-4">
          <div className="flex items-center gap-4">
            <div
              className="h-20 w-20 rounded-lg border-2 border-slate-200 shadow-md"
              style={{ backgroundColor: colorHex }}
            />
            <input
              type="color"
              value={colorHex}
              onChange={(e) => handleColorChange('hex', e.target.value)}
              className="h-20 w-20 cursor-pointer rounded-lg border-2 border-slate-200"
            />
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">HEX</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={colorHex}
                  onChange={(e) => handleColorChange('hex', e.target.value)}
                  className="flex-1 rounded-lg border border-slate-300 px-2 py-1.5 font-mono text-sm uppercase"
                />
                <button
                  type="button"
                  onClick={() => copyToClipboard(colorHex, 'HEX')}
                  className="rounded-lg border border-slate-300 px-2 py-1.5 text-xs"
                >
                  {t('format.copy')}
                </button>
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">RGB</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={`rgb(${colorRgb.r}, ${colorRgb.g}, ${colorRgb.b})`}
                  readOnly
                  className="flex-1 rounded-lg border border-slate-300 px-2 py-1.5 font-mono text-sm"
                />
                <button
                  type="button"
                  onClick={() => copyToClipboard(`rgb(${colorRgb.r}, ${colorRgb.g}, ${colorRgb.b})`, 'RGB')}
                  className="rounded-lg border border-slate-300 px-2 py-1.5 text-xs"
                >
                  {t('format.copy')}
                </button>
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">HSL</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={`hsl(${colorHsl.h}, ${colorHsl.s}%, ${colorHsl.l}%)`}
                  readOnly
                  className="flex-1 rounded-lg border border-slate-300 px-2 py-1.5 font-mono text-sm"
                />
                <button
                  type="button"
                  onClick={() => copyToClipboard(`hsl(${colorHsl.h}, ${colorHsl.s}%, ${colorHsl.l}%)`, 'HSL')}
                  className="rounded-lg border border-slate-300 px-2 py-1.5 text-xs"
                >
                  {t('format.copy')}
                </button>
              </div>
            </div>
          </div>
          <div className="flex gap-2">
            <input
              type="range"
              min="0"
              max="255"
              value={colorRgb.r}
              onChange={(e) => handleColorChange('rgb', { ...colorRgb, r: parseInt(e.target.value) })}
              className="flex-1"
              style={{ accentColor: '#ef4444' }}
            />
            <input
              type="range"
              min="0"
              max="255"
              value={colorRgb.g}
              onChange={(e) => handleColorChange('rgb', { ...colorRgb, g: parseInt(e.target.value) })}
              className="flex-1"
              style={{ accentColor: '#22c55e' }}
            />
            <input
              type="range"
              min="0"
              max="255"
              value={colorRgb.b}
              onChange={(e) => handleColorChange('rgb', { ...colorRgb, b: parseInt(e.target.value) })}
              className="flex-1"
              style={{ accentColor: '#3b82f6' }}
            />
          </div>
        </div>
      ) : tab === 'timestamp' ? (
        <div className="space-y-4">
          <label className="mb-1 block text-sm font-medium text-slate-700">{t('format.input')}</label>
          <textarea
            value={timestamp}
            onChange={(e) => setTimestamp(e.target.value)}
            rows={2}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm"
            placeholder={t('format.timestampHint')}
          />
          <div className="flex items-center gap-2">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={timestampMs}
                onChange={(e) => setTimestampMs(e.target.checked)}
                className="rounded border-slate-300 text-brand-600 focus:ring-brand-500"
              />
              <span className="text-sm text-slate-600">{t('format.milliseconds')}</span>
            </label>
            <button
              type="button"
              onClick={() => setTimestamp(timestampMs ? Date.now().toString() : Math.floor(Date.now() / 1000).toString())}
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
            >
              {t('format.now')}
            </button>
          </div>
          {timestampResult.date && (
            <div className="flex items-center gap-2">
              <span className="w-16 text-sm font-medium text-slate-700">{t('format.date')}</span>
              <input
                type="text"
                readOnly
                value={timestampResult.date}
                className="flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm"
              />
              <button
                type="button"
                onClick={() => copyToClipboard(timestampResult.date, 'Date')}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
              >
                {t('format.copy')}
              </button>
            </div>
          )}
          {timestampResult.ts && (
            <div className="flex items-center gap-2">
              <span className="w-16 text-sm font-medium text-slate-700">{t('format.timestamp')}</span>
              <input
                type="text"
                readOnly
                value={timestampResult.ts.toString()}
                className="flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm"
              />
              <button
                type="button"
                onClick={() => copyToClipboard(timestampResult.ts.toString(), 'Timestamp')}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
              >
                {t('format.copy')}
              </button>
            </div>
          )}
        </div>
      ) : tab === 'ascii' ? (
        <AsciiTable />
      ) : tab === 'url' ? (
        <div className="space-y-4">
          <div className="mb-2 flex gap-2">
            <button
              type="button"
              onClick={() => setUrlInput(encodeURIComponent(urlInput))}
              className="rounded border px-3 py-1 text-xs"
            >
              {t('format.encode')}
            </button>
            <button
              type="button"
              onClick={() => {
                try {
                  setUrlInput(decodeURIComponent(urlInput))
                } catch (e) {
                  setUrlInput(`Error: ${e.message}`)
                }
              }}
              className="rounded border px-3 py-1 text-xs"
            >
              {t('format.decode')}
            </button>
          </div>
          <label className="mb-1 block text-sm font-medium text-slate-700">{t('format.input')}</label>
          <textarea
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            rows={4}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm"
            placeholder={t('format.urlHint')}
          />
          <label className="mb-1 block text-sm font-medium text-slate-700">{t('format.output')}</label>
          <textarea
            readOnly
            value={encodeURIComponent(urlInput)}
            rows={4}
            className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm"
          />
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
            value={typeof output === 'string' ? output : ''}
            rows={8}
            className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm"
          />
        </>
      )}
    </ToolPanel>
  )
}