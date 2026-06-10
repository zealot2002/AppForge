import { useEffect, useRef, useState, useCallback, useMemo } from 'react'
import lottie from 'lottie-web'
import { useI18n } from '../../i18n'
import { buildDemoEntries, DEMO_PROJECT_NAME } from '../../data/demoAssets'
import { useDebouncedSearchTrack } from '../../utils/useDebouncedSearchTrack'
import { trackAssets } from '../../utils/trackEvent'
import {
  androidVectorToSvgBlobUrl,
  tryParseVectorDrawable,
} from '../../utils/assets/androidVector'
import { ToolPanel } from '../ui'

const SUPPORTED_TYPES = {
  svg: { extensions: ['.svg'], label: 'SVG' },
  webp: { extensions: ['.webp'], label: 'WebP' },
  png: { extensions: ['.png'], label: 'PNG' },
  jpeg: { extensions: ['.jpeg', '.jpg'], label: 'JPEG' },
  gif: { extensions: ['.gif'], label: 'GIF' },
  audio: { extensions: ['.mp3', '.wav', '.aac', '.ogg', '.m4a'], label: 'Audio' },
  video: { extensions: ['.mp4', '.webm', '.mov'], label: 'Video' },
  pdf: { extensions: ['.pdf'], label: 'PDF' },
  lottie: { extensions: ['.json'], label: 'Lottie' },
}

const TYPE_PLACEHOLDERS = {
  svg: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="%23f97316" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><circle cx="15.5" cy="8.5" r="1.5"/><path d="M3 16v-3a6 6 0 0 1 12 0v3"/></svg>',
  webp: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="%233b82f6" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><circle cx="15.5" cy="8.5" r="1.5"/><path d="M16 16v-1a4 4 0 0 0-4-4H6"/></svg>',
  png: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="%2322c55e" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><circle cx="15.5" cy="8.5" r="1.5"/><path d="M12 16v-1a2 2 0 0 0-2-2H6"/></svg>',
  jpeg: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="%23ec4899" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><circle cx="15.5" cy="8.5" r="1.5"/><path d="M3 16v-3a6 6 0 0 1 12 0v3"/></svg>',
  gif: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="%23a855f7" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><circle cx="15.5" cy="8.5" r="1.5"/><path d="M7 16l5-5 5 5"/></svg>',
  audio: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="%23ef4444" stroke-width="2"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>',
  video: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="%2306b6d4" stroke-width="2"><rect x="2" y="4" width="20" height="16" rx="2"/><polygon points="10 9 15 12 10 15"/></svg>',
  pdf: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="%23dc2626" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>',
  lottie: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="%239333ea" stroke-width="2"><rect x="2" y="2" width="20" height="20" rx="2"/><circle cx="12" cy="12" r="3"/><path d="M12 8v4l3 1"/></svg>',
  iconfont: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="%23d97706" stroke-width="2"><path d="M4 7V4h16v3M9 20h6M12 4v16"/></svg>',
  vector: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="%23059669" stroke-width="2"><polygon points="12 2 22 20 2 20"/><line x1="12" y1="6" x2="12" y2="14"/></svg>',
}

function getTypePlaceholder(type) {
  return TYPE_PLACEHOLDERS[type] || TYPE_PLACEHOLDERS.png
}

function normalizePath(path) {
  return path.replace(/\\/g, '/').toLowerCase()
}

function isPathMatch(relativePath, patterns) {
  const normalized = normalizePath(relativePath)
  return patterns.some(pattern => {
    const normalizedPattern = normalizePath(pattern)
    return normalized.includes(`/${normalizedPattern}/`) || normalized.startsWith(`${normalizedPattern}/`)
  })
}

const ICONFONT_FONT_EXTS = ['.ttf', '.woff', '.woff2']

/** 解析 iconfont.css 中的图标 class 与 unicode */
function parseIconfontCss(cssText) {
  const icons = []
  const re =
    /\.([a-zA-Z0-9_-]+)\s*:before\s*\{[^}]*content:\s*["']\\([0-9a-fA-F]+)["']/g
  let match
  while ((match = re.exec(cssText)) !== null) {
    icons.push({ name: match[1], code: parseInt(match[2], 16) })
  }
  return icons
}

function getAssetType(filename, relativePath = '', pathsConfig = {}) {
  const ext = filename.toLowerCase().match(/\.[^.]+$/)?.[0]
  if (!ext) return null

  const lottiePaths = pathsConfig.lottie || ['assets/lottie']
  const iconfontPaths = pathsConfig.iconfont || ['assets/iconfont']

  if (ext === '.json') {
    return isPathMatch(relativePath, lottiePaths) ? 'lottie' : null
  }

  if (isPathMatch(relativePath, iconfontPaths)) {
    if (ext === '.css') return 'iconfont_css'
    if (ICONFONT_FONT_EXTS.includes(ext)) return 'iconfont'
  }

  for (const [type, config] of Object.entries(SUPPORTED_TYPES)) {
    if (type === 'lottie') continue
    if (config.extensions.includes(ext)) return type
  }
  return null
}



/** FileSystemFileHandle（目录扫描）、File（webkitdirectory）或预设 URL */
async function resolveFileEntry(entry) {
  if (entry.presetUrl) {
    try {
      const res = await fetch(entry.presetUrl)
      if (!res.ok) return null
      const blob = await res.blob()
      return new File([blob], entry.name, { type: blob.type || 'application/octet-stream' })
    } catch {
      return null
    }
  }
  const source = entry.webkitFile || entry.handle
  if (!source) return null
  if (source instanceof File) return source
  if (typeof source.getFile === 'function') return source.getFile()
  return null
}

async function buildScannedEntry(name, relativePath, fileSource, pathsConfig) {
  const vector = await tryParseVectorDrawable(name, relativePath, fileSource)
  if (vector) {
    const base = {
      name,
      path: relativePath,
      type: 'vector',
      vectorXml: vector.vectorXml,
    }
    if (fileSource instanceof File) {
      return { ...base, handle: fileSource, webkitFile: fileSource }
    }
    return { ...base, handle: fileSource }
  }

  const type = getAssetType(name, relativePath, pathsConfig)
  if (!type) return null

  if (fileSource instanceof File) {
    return { name, path: relativePath, type, handle: fileSource, webkitFile: fileSource }
  }
  return { name, path: relativePath, type, handle: fileSource }
}

async function vectorPreviewUrl(entry, contentCache) {
  const cacheKey = entry.name + entry.path
  const cached = contentCache?.[cacheKey]
  let xml = entry.vectorXml
  if (!xml && typeof cached === 'string') xml = cached
  if (!xml) {
    const file = await resolveFileEntry(entry)
    if (!file) return null
    xml = await file.text()
  }
  return { url: androidVectorToSvgBlobUrl(xml), xml }
}

const IGNORED_DIRS = ['build', 'dist', 'node_modules', '.git', 'target', 'out']

async function scanDirectory(dirHandle, basePath = '', pathsConfig = {}) {
  const files = []

  for await (const entry of dirHandle.values()) {
    const relativePath = basePath ? `${basePath}/${entry.name}` : entry.name

    if (entry.kind === 'directory') {
      if (IGNORED_DIRS.includes(entry.name.toLowerCase())) continue
      const subFiles = await scanDirectory(entry, relativePath, pathsConfig)
      files.push(...subFiles)
    } else if (entry.kind === 'file') {
      const scanned = await buildScannedEntry(entry.name, relativePath, entry, pathsConfig)
      if (scanned) files.push(scanned)
    }
  }

  return files
}

function SvgPreview({ url, checkerboard = false }) {
  const img = <img src={url} alt="" className="max-h-[60vh] max-w-full object-contain" />
  if (!checkerboard) return img

  return (
    <div
      className="inline-flex items-center justify-center rounded-lg border border-slate-200 p-6"
      style={{
        backgroundColor: '#ffffff',
        backgroundImage:
          'linear-gradient(45deg, #cbd5e1 25%, transparent 25%), linear-gradient(-45deg, #cbd5e1 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #cbd5e1 75%), linear-gradient(-45deg, transparent 75%, #cbd5e1 75%)',
        backgroundSize: '16px 16px',
        backgroundPosition: '0 0, 0 8px, 8px -8px, -8px 0',
      }}
    >
      {img}
    </div>
  )
}

function ImagePreview({ url }) {
  return <img src={url} alt="" className="max-h-full max-w-full object-contain" />
}

function AudioPreview({ url }) {
  return (
    <audio controls className="w-full max-w-md" src={url}>
      您的浏览器不支持音频播放
    </audio>
  )
}

function VideoPreview({ url }) {
  return (
    <video controls className="max-h-[60vh] max-w-full" src={url}>
      您的浏览器不支持视频播放
    </video>
  )
}

function PdfPreview({ url }) {
  return (
    <iframe
      src={url}
      className="max-h-[70vh] min-h-[400px] w-full border-0"
      title="PDF Preview"
    />
  )
}



function LottiePreview({ animationData }) {
  const containerRef = useRef(null)
  const animRef = useRef(null)

  useEffect(() => {
    if (!containerRef.current || !animationData) return
    animRef.current?.destroy()
    animRef.current = lottie.loadAnimation({
      container: containerRef.current,
      renderer: 'svg',
      loop: true,
      autoplay: true,
      animationData,
    })
    return () => animRef.current?.destroy()
  }, [animationData])

  return <div ref={containerRef} className="h-48 w-48" />
}

function IconfontPreview({ fontUrl, fontName, icons }) {
  const { t } = useI18n()
  const [ready, setReady] = useState(false)
  const [error, setError] = useState(null)
  const fontFamilyRef = useRef(`Iconfont-${fontName}-${Date.now()}`)

  useEffect(() => {
    let cancelled = false
    const family = fontFamilyRef.current

    const load = async () => {
      try {
        const face = new FontFace(family, `url(${fontUrl})`)
        await face.load()
        if (cancelled) return
        document.fonts.add(face)
        setReady(true)
      } catch (e) {
        if (!cancelled) setError(e.message)
      }
    }

    load()
    return () => {
      cancelled = true
    }
  }, [fontUrl, fontName])

  if (error) {
    return <p className="text-sm text-red-500">{t('assets.loadError')}: {error}</p>
  }

  if (!ready) {
    return <span className="animate-pulse text-slate-400">{t('assets.loading')}</span>
  }

  const family = fontFamilyRef.current
  const glyphList =
    icons.length > 0
      ? icons
      : Array.from({ length: 64 }, (_, i) => ({ name: `\\e${(0x600 + i).toString(16)}`, code: 0xe600 + i }))

  return (
    <div className="w-full max-h-[60vh] overflow-auto">
      {!icons.length && (
        <p className="mb-4 text-center text-xs text-slate-500">{t('assets.iconfontNoCss')}</p>
      )}
      <div className="grid grid-cols-4 gap-3 sm:grid-cols-6 md:grid-cols-8">
        {glyphList.map((icon) => (
          <div
            key={`${icon.name}-${icon.code}`}
            className="flex flex-col items-center rounded-lg border border-slate-200 bg-white p-3"
            title={icon.name}
          >
            <span
              style={{ fontFamily: family, fontSize: 28, lineHeight: 1 }}
              className="mb-2 text-slate-800"
            >
              {String.fromCodePoint(icon.code)}
            </span>
            <span className="max-w-full truncate text-center text-[10px] text-slate-500">
              {icon.name}
            </span>
            <span className="text-[10px] text-slate-400">
              U+{icon.code.toString(16).toUpperCase().padStart(4, '0')}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

function PreviewModal({ file, allFiles, onClose, contentCache }) {
  const { t } = useI18n()
  const [loading, setLoading] = useState(true)
  const [content, setContent] = useState(null)
  
  const [iconfontIcons, setIconfontIcons] = useState([])
  const [error, setError] = useState(null)
  const blobUrlRef = useRef(null)

  useEffect(() => {
    if (!file) return
    setLoading(true)
    setError(null)
    setContent(null)
    
    setIconfontIcons([])

    let cancelled = false

    const loadIconfontCss = async () => {
      const dir = file.path.replace(/\/[^/]+$/, '')
      const cssEntry = allFiles.find(
        (f) =>
          f.type === 'iconfont_css' &&
          f.path.replace(/\/[^/]+$/, '') === dir.replace(/\\/g, '/'),
      )
      if (!cssEntry) return []
      const cssFile = await resolveFileEntry(cssEntry)
      if (!cssFile) return []
      const text = await cssFile.text()
      return parseIconfontCss(text)
    }

    const loadContent = async () => {
      try {
        const cacheKey = file.name + file.path
        let fileData = contentCache?.[cacheKey]
        
        if (!fileData) {
          fileData = await resolveFileEntry(file)
        }
        
        if (!fileData) {
          if (!cancelled) {
            setLoading(false)
          }
          return
        }

        if (file.type === 'lottie') {
          const text = await fileData.text()
          const data = JSON.parse(text)
          if (!cancelled) {
            setContent(data)
            setLoading(false)
          }
        } else if (file.type === 'vector') {
          const preview = await vectorPreviewUrl(file, contentCache)
          if (!preview) {
            if (!cancelled) setLoading(false)
            return
          }
          blobUrlRef.current = preview.url
          if (contentCache) contentCache[cacheKey] = preview.xml
          if (!cancelled) {
            setContent(preview.url)
            setLoading(false)
          }
        } else if (file.type === 'iconfont') {
          const url = URL.createObjectURL(fileData)
          blobUrlRef.current = url
          const icons = await loadIconfontCss()
          if (!cancelled) {
            setContent(url)
            setIconfontIcons(icons)
            setLoading(false)
          }
        } else {
          const url = URL.createObjectURL(fileData)
          blobUrlRef.current = url
          if (!cancelled) {
            setContent(url)
            setLoading(false)
          }
        }
      } catch (e) {
        if (!cancelled) {
          setError(e.message)
          setLoading(false)
        }
      }
    }

    loadContent()

    return () => {
      cancelled = true
      if (blobUrlRef.current) {
        URL.revokeObjectURL(blobUrlRef.current)
        blobUrlRef.current = null
      }
    }
  }, [file, allFiles, t])

  if (!file) return null

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose()
        }
      }}
    >
      <div className="max-w-4xl max-h-[90vh] w-full overflow-auto rounded-2xl bg-white shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="sticky top-0 flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4">
          <div className="min-w-0 flex-1">
            <h3 className="truncate font-semibold text-slate-800">{file.name}</h3>
            <p className="truncate text-sm text-slate-500">{file.path}</p>
          </div>
          <button
            onClick={(e) => {
              e.stopPropagation()
              onClose()
            }}
            className="ml-4 shrink-0 rounded-lg px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100"
          >
            {t('assets.close')}
          </button>
        </div>
        <div className="flex min-h-[300px] items-center justify-center bg-slate-50 p-6">
          {loading && file.type !== 'iconfont' && (
            <div className="text-slate-400">
              <span className="animate-pulse">{t('assets.loading')}</span>
            </div>
          )}
          {error && <div className="text-red-500">{t('assets.loadError')}: {error}
          </div>}
          {!loading && !error && file.type === 'lottie' && content && (
            <LottiePreview animationData={content} />
          )}
          {!loading && !error && (file.type === 'svg' || file.type === 'vector') && content && (
            <SvgPreview url={content} checkerboard />
          )}
          {!loading && !error && (file.type === 'webp' || file.type === 'png' || file.type === 'jpeg' || file.type === 'gif') && content && (
            <ImagePreview url={content} />
          )}
          {!loading && !error && file.type === 'audio' && content && (
            <AudioPreview url={content} />
          )}
          {!loading && !error && file.type === 'video' && content && (
            <VideoPreview url={content} />
          )}
          {!loading && !error && file.type === 'pdf' && content && (
            <PdfPreview url={content} />
          )}
          {!error && file.type === 'iconfont' && content && (
            <IconfontPreview
              fontUrl={content}
              fontName={file.name.replace(/\.[^.]+$/, '')}
              icons={iconfontIcons}
            />
          )}
        </div>
      </div>
    </div>
  )
}

function TypeFilter({ activeType, onChange, filters }) {
  return (
    <div className="flex flex-wrap gap-2">
      {filters.map((type) => (
        <button
          key={type.id}
          onClick={() => onChange(type.id)}
          className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
            activeType === type.id
              ? 'bg-brand-600 text-white'
              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
          }`}
        >
          {type.label}
        </button>
      ))}
    </div>
  )
}

const COOKIE_NAME = 'appforge_assets'

/** 跨路由 tab 切换时保留扫描结果（组件卸载不丢） */
const assetsThumbnailCache = {}
const assetsFileContentCache = {}
let assetsSession = null

function revokeAssetBlobUrls() {
  Object.values(assetsThumbnailCache).forEach((url) => {
    if (typeof url === 'string' && url.startsWith('blob:')) {
      URL.revokeObjectURL(url)
    }
  })
  Object.keys(assetsThumbnailCache).forEach((key) => delete assetsThumbnailCache[key])
  Object.keys(assetsFileContentCache).forEach((key) => delete assetsFileContentCache[key])
}

function persistAssetsSession(state) {
  assetsSession = state
}

function clearAssetsSession() {
  revokeAssetBlobUrls()
  assetsSession = null
}

function getCookie(name) {
  const value = `; ${document.cookie}`
  const parts = value.split(`; ${name}=`)
  if (parts.length === 2) return parts.pop().split(';').shift()
  return null
}

function setCookie(name, value, days = 7) {
  const date = new Date()
  date.setTime(date.getTime() + (days * 24 * 60 * 60 * 1000))
  document.cookie = `${name}=${encodeURIComponent(value)};expires=${date.toUTCString()};path=/;SameSite=Lax`
}

const DEFAULT_PATHS_CONFIG = {
  lottie: ['assets/lottie'],
  iconfont: ['assets/iconfont'],
}

export default function AssetPreviewTool() {
  const { t } = useI18n()
  const [files, setFiles] = useState([])
  const [filteredFiles, setFilteredFiles] = useState([])
  const [searchQuery, setSearchQuery] = useState('')
  const [activeType, setActiveType] = useState('all')
  const [selectedFile, setSelectedFile] = useState(null)
  const [scanning, setScanning] = useState(false)
  const [projectName, setProjectName] = useState('')
  const [showPathsConfig, setShowPathsConfig] = useState(false)
  const [pathsConfig, setPathsConfig] = useState(DEFAULT_PATHS_CONFIG)
  const [isDemo, setIsDemo] = useState(false)
  const fileInputRef = useRef(null)

  const saveToCookie = useCallback((fileList, project) => {
    try {
      const data = {
        files: fileList.map((f) => ({
          name: f.name,
          path: f.path,
          type: f.type,
        })),
        projectName: project,
        savedAt: Date.now(),
      }
      setCookie(COOKIE_NAME, JSON.stringify(data))
    } catch (e) {
      console.error('[joyjoy] Failed to save assets:', e)
    }
  }, [])

  const generateThumbnails = useCallback(async (fileList) => {
    const updatedFiles = fileList.map((f) => ({ ...f }))
    for (const file of updatedFiles) {
      const cacheKey = file.name + file.path
      if (assetsThumbnailCache[cacheKey]) {
        file.thumbnail = assetsThumbnailCache[cacheKey]
        continue
      }

      const placeholder = getTypePlaceholder(file.type)

      if (file.presetUrl) {
        const isImage = ['svg', 'webp', 'png', 'jpeg', 'gif'].includes(file.type)
        file.thumbnail = isImage ? file.presetUrl : placeholder
        try {
          const res = await fetch(file.presetUrl)
          if (res.ok) {
            const data = await res.blob()
            if (file.type === 'vector') {
              file.vectorXml = await data.text()
              assetsFileContentCache[cacheKey] = file.vectorXml
              const url = androidVectorToSvgBlobUrl(file.vectorXml)
              assetsThumbnailCache[cacheKey] = url
              file.thumbnail = url
            } else {
              assetsFileContentCache[cacheKey] = data
            }
          }
        } catch {
          file.thumbnail = placeholder
        }
        continue
      }

      if (file.type === 'vector') {
        try {
          let xml = file.vectorXml
          if (!xml) {
            const fileData = await resolveFileEntry(file)
            if (fileData) xml = await fileData.text()
          }
          if (xml) {
            assetsFileContentCache[cacheKey] = xml
            const url = androidVectorToSvgBlobUrl(xml)
            assetsThumbnailCache[cacheKey] = url
            file.thumbnail = url
          } else {
            file.thumbnail = placeholder
          }
        } catch {
          file.thumbnail = placeholder
        }
        continue
      }

      const fileData = await resolveFileEntry(file)

      if (!fileData) {
        file.thumbnail = placeholder
        continue
      }

      try {
        if (file.type === 'svg' || file.type === 'webp' || file.type === 'png' || file.type === 'jpeg' || file.type === 'gif') {
          const url = URL.createObjectURL(fileData)
          assetsThumbnailCache[cacheKey] = url
          file.thumbnail = url
          assetsFileContentCache[cacheKey] = fileData
        } else if (file.type === 'lottie' || file.type === 'audio' || file.type === 'video' || file.type === 'pdf') {
          assetsFileContentCache[cacheKey] = fileData
          file.thumbnail = placeholder
        } else {
          file.thumbnail = placeholder
        }
      } catch {
        file.thumbnail = placeholder
      }
    }
    return updatedFiles
  }, [])

  const loadDemoAssets = useCallback(async () => {
    trackAssets('scan', { source: 'demo' })
    setScanning(true)
    revokeAssetBlobUrls()
    setProjectName(DEMO_PROJECT_NAME)
    setIsDemo(true)
    setSearchQuery('')
    setActiveType('all')
    try {
      const withThumbs = await generateThumbnails(buildDemoEntries())
      setFiles(withThumbs)
    } catch (e) {
      console.error('[joyjoy] Failed to load demo assets:', e)
    } finally {
      setScanning(false)
    }
  }, [generateThumbnails])

  useEffect(() => {
    const init = async () => {
      if (assetsSession?.files?.length) {
        setFiles(assetsSession.files)
        setProjectName(assetsSession.projectName || '')
        setIsDemo(assetsSession.isDemo ?? false)
        setPathsConfig(assetsSession.pathsConfig || DEFAULT_PATHS_CONFIG)
        setSearchQuery(assetsSession.searchQuery || '')
        setActiveType(assetsSession.activeType || 'all')
        return
      }

      const savedData = getCookie(COOKIE_NAME)
      if (savedData) {
        try {
          const parsed = JSON.parse(decodeURIComponent(savedData))
          if (parsed.files?.length && parsed.projectName) {
            setProjectName(parsed.projectName)
            setIsDemo(false)
            generateThumbnails(parsed.files).then(setFiles)
            return
          }
        } catch (e) {
          console.error('[joyjoy] Failed to parse saved assets:', e)
        }
      }
      await loadDemoAssets()
    }
    init()
  }, [generateThumbnails, loadDemoAssets])

  useEffect(() => {
    if (files.length > 0 || isDemo) {
      persistAssetsSession({
        files,
        projectName,
        isDemo,
        pathsConfig,
        searchQuery,
        activeType,
      })
    }
  }, [files, projectName, isDemo, pathsConfig, searchQuery, activeType])

  const typeFilters = [
    { id: 'all', label: t('assets.typeAll') },
    { id: 'svg', label: t('assets.typeSvg') },
    { id: 'vector', label: t('assets.typeVector') },
    { id: 'webp', label: t('assets.typeWebp') },
    { id: 'png', label: t('assets.typePng') },
    { id: 'jpeg', label: t('assets.typeJpeg') },
    { id: 'gif', label: t('assets.typeGif') },
    { id: 'audio', label: t('assets.typeAudio') },
    { id: 'video', label: t('assets.typeVideo') },
    { id: 'pdf', label: t('assets.typePdf') },
    { id: 'lottie', label: t('assets.typeLottie') },
    { id: 'iconfont', label: t('assets.typeIconfont') },
  ]

  const visibleFiles = useMemo(
    () => files.filter((f) => f.type !== 'iconfont_css'),
    [files],
  )

  const applyFilters = useCallback((fileList, query, type) => {
    let result = fileList

    if (query) {
      const lowerQuery = query.toLowerCase()
      result = result.filter(
        (f) =>
          f.name.toLowerCase().includes(lowerQuery) ||
          f.path.toLowerCase().includes(lowerQuery)
      )
    }

    if (type && type !== 'all') {
      result = result.filter((f) => f.type === type)
    }

    setFilteredFiles(result)
  }, [])

  useEffect(() => {
    applyFilters(visibleFiles, searchQuery, activeType)
  }, [visibleFiles, searchQuery, activeType, applyFilters])

  useDebouncedSearchTrack('assets_search', searchQuery, filteredFiles.length)

  const handleDirectoryPicker = async () => {
    if (!('showDirectoryPicker' in window)) {
      fileInputRef.current?.click()
      return
    }

    try {
      setScanning(true)
      setIsDemo(false)
      revokeAssetBlobUrls()
      const dirHandle = await window.showDirectoryPicker()
      const projectName = dirHandle.name
      setProjectName(projectName)
      const scannedFiles = await scanDirectory(dirHandle, '', pathsConfig)
      const filesWithThumbnails = await generateThumbnails(scannedFiles)
      setFiles(filesWithThumbnails)
      saveToCookie(filesWithThumbnails, projectName)
      trackAssets('scan', { source: 'directory', count: filesWithThumbnails.length })
    } catch (e) {
      if (e.name !== 'AbortError') {
        console.error('Directory scan failed:', e)
      }
    } finally {
      setScanning(false)
    }
  }

  const handleFileInputChange = async (e) => {
    const items = e.target.files
    if (!items?.length) return

    setScanning(true)
    setIsDemo(false)
    revokeAssetBlobUrls()
    const projectName = 'selected folder'
    setProjectName(projectName)

    const scannedFiles = []
    for (const file of items) {
      const path = file.webkitRelativePath || file.name
      if (IGNORED_DIRS.some((dir) => normalizePath(path).includes(`/${dir}/`))) continue
      const scanned = await buildScannedEntry(file.name, path, file, pathsConfig)
      if (scanned) scannedFiles.push(scanned)
    }

    const filesWithThumbnails = await generateThumbnails(scannedFiles)
    setFiles(filesWithThumbnails)
    saveToCookie(filesWithThumbnails, projectName)
    setScanning(false)
    e.target.value = ''
  }

  const clearAll = () => {
    clearAssetsSession()
    setFiles([])
    setFilteredFiles([])
    setSearchQuery('')
    setActiveType('all')
    setProjectName('')
    setIsDemo(false)
    document.cookie = `${COOKIE_NAME}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/;SameSite=Lax`
  }

  const typeLabels = {
    svg: 'SVG',
    vector: 'Vector',
    webp: 'WebP',
    png: 'PNG',
    jpeg: 'JPEG',
    gif: 'GIF',
    audio: 'Audio',
    video: 'Video',
    pdf: 'PDF',
    lottie: 'Lottie',
    iconfont: 'Iconfont',
  }

  const typeColors = {
    svg: 'bg-orange-100 text-orange-700',
    vector: 'bg-teal-100 text-teal-700',
    webp: 'bg-blue-100 text-blue-700',
    png: 'bg-green-100 text-green-700',
    jpeg: 'bg-pink-100 text-pink-700',
    gif: 'bg-violet-100 text-violet-700',
    audio: 'bg-red-100 text-red-700',
    video: 'bg-cyan-100 text-cyan-700',
    pdf: 'bg-rose-100 text-rose-700',
    lottie: 'bg-purple-100 text-purple-700',
    iconfont: 'bg-amber-100 text-amber-700',
  }

  return (
    <ToolPanel>
      {isDemo && (
        <div className="mb-4 rounded-lg border border-brand-200 bg-brand-50 px-4 py-3 text-sm text-brand-800">
          {t('assets.demoBanner')}
        </div>
      )}
      <div className="mb-6 space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={handleDirectoryPicker}
            disabled={scanning}
            className="rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-50"
          >
            {scanning ? t('assets.scanning') : t('assets.selectDir')}
          </button>
          {!isDemo && visibleFiles.length === 0 && (
            <button
              onClick={loadDemoAssets}
              disabled={scanning}
              className="rounded-lg border border-brand-600 px-5 py-2.5 text-sm font-semibold text-brand-700 hover:bg-brand-50 disabled:opacity-50"
            >
              {t('assets.loadDemo')}
            </button>
          )}
          <span className="text-sm text-slate-500">
            {projectName ? `${t('assets.currentProject')}: ${projectName}` : t('assets.selectProjectHint')}
          </span>
          {visibleFiles.length > 0 && (
            <button
              onClick={clearAll}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
            >
              {t('assets.clear')}
            </button>
          )}
          <button
            onClick={() => setShowPathsConfig(!showPathsConfig)}
            className={`rounded-lg border px-4 py-2 text-sm font-medium transition ${
              showPathsConfig
                ? 'border-brand-500 bg-brand-50 text-brand-600'
                : 'border-slate-300 text-slate-600 hover:bg-slate-50'
            }`}
          >
            ⚙️ 路径配置
          </button>
        </div>

        {showPathsConfig && (
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="mb-3">
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Lottie 扫描路径（逗号分隔）
              </label>
              <input
                type="text"
                value={pathsConfig.lottie.join(', ')}
                onChange={(e) =>
                  setPathsConfig((prev) => ({
                    ...prev,
                    lottie: e.target.value.split(',').map((s) => s.trim()).filter(Boolean),
                  }))
                }
                placeholder="assets/lottie, res/anim"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
              />
            </div>
            <div className="mb-3">
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Iconfont 扫描路径（逗号分隔）
              </label>
              <input
                type="text"
                value={pathsConfig.iconfont.join(', ')}
                onChange={(e) =>
                  setPathsConfig((prev) => ({
                    ...prev,
                    iconfont: e.target.value.split(',').map((s) => s.trim()).filter(Boolean),
                  }))
                }
                placeholder="assets/iconfont, res/font"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
              />
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setPathsConfig(DEFAULT_PATHS_CONFIG)}
                className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100"
              >
                恢复默认
              </button>
              <span className="text-xs text-slate-500">
                修改后重新扫描生效
              </span>
            </div>
          </div>
        )}

        <input
          ref={fileInputRef}
          type="file"
          webkitdirectory="true"
          mozdirectory="true"
          className="hidden"
          onChange={handleFileInputChange}
        />

        {visibleFiles.length > 0 && (
          <>
            <div className="flex flex-wrap items-center gap-3">
              <input
                type="text"
                placeholder={t('assets.searchPlaceholder')}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="min-w-[200px] flex-1 rounded-lg border border-slate-300 px-4 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
              />
              <span className="text-sm text-slate-500">
                {t('assets.fileCount', { count: filteredFiles.length, total: visibleFiles.length })}
              </span>
            </div>

            <TypeFilter activeType={activeType} onChange={setActiveType} filters={typeFilters} />
          </>
        )}
      </div>

      {filteredFiles.length > 0 && (
        <div className="rounded-xl border border-slate-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-4 py-3 text-left font-semibold text-slate-700 w-16">预览</th>
                <th className="px-4 py-3 text-left font-semibold text-slate-700">文件名</th>
                <th className="px-4 py-3 text-left font-semibold text-slate-700">类型</th>
                <th className="px-4 py-3 text-left font-semibold text-slate-700">路径</th>
                <th className="px-4 py-3 text-right font-semibold text-slate-700">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredFiles.map((file, index) => (
                <tr
                  key={`${file.path}-${file.name}-${index}`}
                  className="hover:bg-slate-50 cursor-pointer transition"
                  onClick={() => setSelectedFile(file)}
                >
                  <td className="px-4 py-3">
                    <div className="h-10 w-10 rounded-lg overflow-hidden bg-slate-100 flex items-center justify-center">
                      {file.thumbnail ? (
                        <img
                          src={file.thumbnail}
                          alt=""
                          className="h-full w-full object-contain"
                          loading="lazy"
                        />
                      ) : (
                        <span className="text-xs text-slate-400">?</span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-slate-800">{file.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-block rounded px-2 py-0.5 text-xs font-medium ${
                        typeColors[file.type] || 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {typeLabels[file.type] || file.type}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-slate-500 truncate max-w-xs">{file.path}</span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        setSelectedFile(file)
                      }}
                      className="rounded px-3 py-1 text-xs font-medium text-brand-600 hover:bg-brand-50"
                    >
                      {t('assets.preview')}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {visibleFiles.length === 0 && !scanning && (
        <div className="rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 p-12 text-center">
          <div className="text-4xl mb-4">📁</div>
          <h3 className="mb-2 text-lg font-semibold text-slate-700">{t('assets.emptyTitle')}</h3>
          <p className="text-sm text-slate-500">{t('assets.emptyDesc')}</p>
          <p className="mt-4 text-xs text-slate-400">{t('assets.emptyHint')}</p>
          <button
            onClick={loadDemoAssets}
            className="mt-6 rounded-lg border border-brand-600 px-5 py-2 text-sm font-semibold text-brand-700 hover:bg-brand-50"
          >
            {t('assets.loadDemo')}
          </button>
        </div>
      )}

      {selectedFile && (
        <PreviewModal
          file={selectedFile}
          allFiles={files}
          contentCache={assetsFileContentCache}
          onClose={() => setSelectedFile(null)}
        />
      )}
    </ToolPanel>
  )
}
