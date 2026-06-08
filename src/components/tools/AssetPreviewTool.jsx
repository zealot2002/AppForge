import { useEffect, useRef, useState, useCallback } from 'react'
import lottie from 'lottie-web'
import { useI18n } from '../../i18n'
import { ToolPanel } from '../ui'

const SUPPORTED_TYPES = {
  svg: { extensions: ['.svg'], label: 'SVG' },
  webp: { extensions: ['.webp'], label: 'WebP' },
  png: { extensions: ['.png'], label: 'PNG' },
  lottie: { extensions: ['.json'], label: 'Lottie' },
  drawable: { extensions: ['.xml'], label: 'Drawable XML' },
}

function getAssetType(filename) {
  const ext = filename.toLowerCase().match(/\.[^.]+$/)?.[0]
  for (const [type, config] of Object.entries(SUPPORTED_TYPES)) {
    if (config.extensions.includes(ext)) return type
  }
  return null
}

function isAssetFile(filename) {
  return getAssetType(filename) !== null
}

const IGNORED_DIRS = ['build', 'dist', 'node_modules', '.git', 'target', 'out']

async function scanDirectory(dirHandle, basePath = '') {
  const files = []

  for await (const entry of dirHandle.values()) {
    const relativePath = basePath ? `${basePath}/${entry.name}` : entry.name

    if (entry.kind === 'directory') {
      if (IGNORED_DIRS.includes(entry.name.toLowerCase())) continue
      const subFiles = await scanDirectory(entry, relativePath)
      files.push(...subFiles)
    } else if (entry.kind === 'file' && isAssetFile(entry.name)) {
      const type = getAssetType(entry.name)
      files.push({
        name: entry.name,
        path: relativePath,
        type,
        handle: entry,
      })
    }
  }

  return files
}

function SvgPreview({ url }) {
  return <img src={url} alt="" className="max-h-full max-w-full object-contain" />
}

function ImagePreview({ url }) {
  return <img src={url} alt="" className="max-h-full max-w-full object-contain" />
}

function DrawablePreview({ url }) {
  return (
    <iframe
      src={url}
      className="max-h-full min-h-[200px] min-w-full border-0 bg-white"
      title="XML Preview"
      sandbox="allow-same-origin"
    />
  )
}

function LottiePreview({ containerRef, animationData }) {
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
  }, [containerRef, animationData])

  return <div ref={containerRef} className="h-48 w-48" />
}

function PreviewModal({ file, onClose }) {
  const { t } = useI18n()
  const [loading, setLoading] = useState(true)
  const [content, setContent] = useState(null)
  const [error, setError] = useState(null)
  const lottieContainerRef = useRef(null)
  const contentRef = useRef(null)

  useEffect(() => {
    if (!file) return
    setLoading(true)
    setError(null)
    setContent(null)

    const loadContent = async () => {
      try {
        const fileData = await file.handle.getFile()

        if (file.type === 'lottie') {
          const text = await fileData.text()
          contentRef.current = JSON.parse(text)
          setContent(contentRef.current)
        } else if (file.type === 'drawable') {
          const text = await fileData.text()
          const blob = new Blob([text], { type: 'application/xml' })
          contentRef.current = URL.createObjectURL(blob)
          setContent(contentRef.current)
        } else {
          const url = URL.createObjectURL(fileData)
          contentRef.current = url
          setContent(url)
        }
        setLoading(false)
      } catch (e) {
        setError(e.message)
        setLoading(false)
      }
    }

    loadContent()

    return () => {
      if (contentRef.current && contentRef.current.startsWith('blob:')) {
        URL.revokeObjectURL(contentRef.current)
      }
      contentRef.current = null
    }
  }, [file, t])

  if (!file) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="max-w-4xl max-h-[90vh] w-full overflow-auto rounded-2xl bg-white shadow-2xl">
        <div className="sticky top-0 flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4">
          <div className="min-w-0 flex-1">
            <h3 className="truncate font-semibold text-slate-800">{file.name}</h3>
            <p className="truncate text-sm text-slate-500">{file.path}</p>
          </div>
          <button
            onClick={onClose}
            className="ml-4 shrink-0 rounded-lg px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100"
          >
            {t('assets.close')}
          </button>
        </div>
        <div className="flex min-h-[300px] items-center justify-center bg-slate-50 p-6">
          {loading && (
            <div className="text-slate-400">
              <span className="animate-pulse">{t('assets.loading')}</span>
            </div>
          )}
          {error && <div className="text-red-500">{t('assets.loadError')}: {error}
          </div>}
          {!loading && !error && file.type === 'lottie' && content && (
            <LottiePreview containerRef={lottieContainerRef} animationData={content} />
          )}
          {!loading && !error && file.type === 'svg' && content && (
            <SvgPreview url={content} />
          )}
          {!loading && !error && (file.type === 'webp' || file.type === 'png') && content && (
            <ImagePreview url={content} />
          )}
          {!loading && !error && file.type === 'drawable' && content && (
            <DrawablePreview url={content} />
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

export default function AssetPreviewTool() {
  const { t } = useI18n()
  const [files, setFiles] = useState([])
  const [filteredFiles, setFilteredFiles] = useState([])
  const [searchQuery, setSearchQuery] = useState('')
  const [activeType, setActiveType] = useState('all')
  const [selectedFile, setSelectedFile] = useState(null)
  const [scanning, setScanning] = useState(false)
  const [projectName, setProjectName] = useState('')
  const fileInputRef = useRef(null)
  const thumbnailCache = useRef({})

  const generateThumbnails = useCallback(async (fileList) => {
    const updatedFiles = [...fileList]
    for (const file of updatedFiles) {
      if (!thumbnailCache.current[file.name + file.path]) {
        try {
          const fileData = await file.handle.getFile()
          if (file.type === 'svg' || file.type === 'webp' || file.type === 'png') {
            const url = URL.createObjectURL(fileData)
            thumbnailCache.current[file.name + file.path] = url
            file.thumbnail = url
          } else if (file.type === 'lottie') {
            file.thumbnail = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="%239333ea" stroke-width="2"><rect x="2" y="2" width="20" height="20" rx="2" stroke-linejoin="round"/><circle cx="12" cy="12" r="3"/><path d="M12 8v4l3 1"/></svg>'
          } else if (file.type === 'drawable') {
            file.thumbnail = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="%2314b8a6" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>'
          }
        } catch (e) {
          file.thumbnail = null
        }
      }
    }
    return updatedFiles
  }, [])

  const typeFilters = [
    { id: 'all', label: t('assets.typeAll') },
    { id: 'svg', label: t('assets.typeSvg') },
    { id: 'webp', label: t('assets.typeWebp') },
    { id: 'png', label: t('assets.typePng') },
    { id: 'lottie', label: t('assets.typeLottie') },
    { id: 'drawable', label: t('assets.typeDrawable') },
  ]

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
    applyFilters(files, searchQuery, activeType)
  }, [files, searchQuery, activeType, applyFilters])

  const handleDirectoryPicker = async () => {
    if (!('showDirectoryPicker' in window)) {
      fileInputRef.current?.click()
      return
    }

    try {
      setScanning(true)
      const dirHandle = await window.showDirectoryPicker()
      setProjectName(dirHandle.name)
      const scannedFiles = await scanDirectory(dirHandle)
      const filesWithThumbnails = await generateThumbnails(scannedFiles)
      setFiles(filesWithThumbnails)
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
    setProjectName('selected folder')

    const scannedFiles = []
    for (const file of items) {
      const path = file.webkitRelativePath || file.name
      const dirName = path.replace(/\/[^/]+$/, '').replace(/^\//, '')
      if (IGNORED_DIRS.some(dir => dirName.toLowerCase().includes(dir))) continue
      const type = getAssetType(file.name)
      if (type) {
        scannedFiles.push({
          name: file.name,
          path: dirName || file.name,
          type,
          handle: file,
          webkitFile: file,
        })
      }
    }

    const filesWithThumbnails = await generateThumbnails(scannedFiles)
    setFiles(filesWithThumbnails)
    setScanning(false)
    e.target.value = ''
  }

  const clearAll = () => {
    Object.values(thumbnailCache.current).forEach(url => {
      if (url.startsWith('blob:')) {
        URL.revokeObjectURL(url)
      }
    })
    thumbnailCache.current = {}
    setFiles([])
    setFilteredFiles([])
    setSearchQuery('')
    setActiveType('all')
    setProjectName('')
  }

  const typeLabels = {
    svg: 'SVG',
    webp: 'WebP',
    png: 'PNG',
    lottie: 'Lottie',
    drawable: 'XML',
  }

  const typeColors = {
    svg: 'bg-orange-100 text-orange-700',
    webp: 'bg-blue-100 text-blue-700',
    png: 'bg-green-100 text-green-700',
    lottie: 'bg-purple-100 text-purple-700',
    drawable: 'bg-teal-100 text-teal-700',
  }

  return (
    <ToolPanel>
      <div className="mb-6 space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={handleDirectoryPicker}
            disabled={scanning}
            className="rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-50"
          >
            {scanning ? t('assets.scanning') : t('assets.selectDir')}
          </button>
          <span className="text-sm text-slate-500">
            {projectName ? `${t('assets.currentProject')}: ${projectName}` : t('assets.selectProjectHint')}
          </span>
          {files.length > 0 && (
            <button
              onClick={clearAll}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
            >
              {t('assets.clear')}
            </button>
          )}
        </div>

        <input
          ref={fileInputRef}
          type="file"
          webkitdirectory="true"
          mozdirectory="true"
          className="hidden"
          onChange={handleFileInputChange}
        />

        {files.length > 0 && (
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
                {t('assets.fileCount', { count: filteredFiles.length, total: files.length })}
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

      {files.length === 0 && !scanning && (
        <div className="rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 p-12 text-center">
          <div className="text-4xl mb-4">📁</div>
          <h3 className="mb-2 text-lg font-semibold text-slate-700">选择项目目录</h3>
          <p className="text-sm text-slate-500">
            点击上方按钮选择 Android/iOS 项目根目录，自动扫描 SVG、WebP、PNG、Lottie、Drawable XML 等资源文件
          </p>
          <p className="mt-4 text-xs text-slate-400">
            支持 Chrome/Edge 完整目录扫描，或使用兼容模式选择文件夹
          </p>
        </div>
      )}

      {selectedFile && <PreviewModal file={selectedFile} onClose={() => setSelectedFile(null)} />}
    </ToolPanel>
  )
}
