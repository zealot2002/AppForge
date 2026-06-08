import { useEffect, useRef, useState } from 'react'
import lottie from 'lottie-web'
import { useI18n } from '../../i18n'
import { detectAssetType, formatBytes } from '../../utils/tools'
import { DropZone, ToolPanel } from '../ui'

function SvgPreview({ url }) {
  return (
    <img src={url} alt="" className="mx-auto max-h-64 max-w-full object-contain" />
  )
}

function LottiePreview({ data }) {
  const containerRef = useRef(null)
  const animRef = useRef(null)

  useEffect(() => {
    if (!containerRef.current || !data) return
    animRef.current?.destroy()
    animRef.current = lottie.loadAnimation({
      container: containerRef.current,
      renderer: 'svg',
      loop: true,
      autoplay: true,
      animationData: data,
    })
    return () => animRef.current?.destroy()
  }, [data])

  return <div ref={containerRef} className="mx-auto h-64 w-64" />
}

export default function AssetPreviewTool() {
  const { t } = useI18n()
  const [items, setItems] = useState([])

  const addFiles = async (fileList) => {
    const files = Array.from(fileList)
    const newItems = await Promise.all(
      files.map(async (file) => {
        const type = detectAssetType(file)
        let previewUrl = null
        let lottieData = null

        if (type === 'svg' || type === 'webp' || type === 'raster') {
          previewUrl = URL.createObjectURL(file)
        } else if (type === 'lottie') {
          try {
            const text = await file.text()
            lottieData = JSON.parse(text)
          } catch {
            /* invalid json */
          }
        }

        return {
          id: `${file.name}-${file.size}-${file.lastModified}`,
          file,
          type,
          previewUrl,
          lottieData,
        }
      }),
    )
    setItems((prev) => [...prev, ...newItems].slice(0, 50))
  }

  const clearAll = () => {
    items.forEach((item) => {
      if (item.previewUrl) URL.revokeObjectURL(item.previewUrl)
    })
    setItems([])
  }

  return (
    <ToolPanel>
      <div className="mb-4 flex gap-2">
        <button
          type="button"
          onClick={clearAll}
          disabled={!items.length}
          className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
        >
          {t('common.clear')}
        </button>
      </div>

      <DropZone
        onFiles={addFiles}
        hint={t('common.dropHint')}
        accept=".svg,.webp,.png,.jpg,.jpeg,.json,.lottie,image/*"
      />

      {items.length > 0 && (
        <ul className="mt-6 grid gap-4 sm:grid-cols-2">
          {items.map((item) => (
            <li
              key={item.id}
              className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50 p-4"
            >
              <p className="mb-3 truncate text-sm font-medium text-slate-700">
                {t('assets.fileInfo', {
                  name: item.file.name,
                  size: formatBytes(item.file.size),
                })}
              </p>
              <div className="flex min-h-32 items-center justify-center rounded-lg bg-white p-4">
                {item.type === 'lottie' && item.lottieData ? (
                  <LottiePreview data={item.lottieData} />
                ) : item.previewUrl ? (
                  <SvgPreview url={item.previewUrl} />
                ) : (
                  <span className="text-sm text-slate-400">{t('assets.noPreview')}</span>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </ToolPanel>
  )
}
