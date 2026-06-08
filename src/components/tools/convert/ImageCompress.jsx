import { useState } from 'react'
import { useI18n } from '../../../i18n'
import { compressImageFile, isRasterImageFile } from '../../../utils/convert/image'
import ConvertShell from './ConvertShell'

export default function ImageCompress() {
  const { t } = useI18n()
  const [maxWidthOrHeight, setMaxWidthOrHeight] = useState(1920)
  const [maxSizeMB, setMaxSizeMB] = useState(2)
  const [quality, setQuality] = useState(0.8)

  const options = (
    <div className="mb-4 flex flex-wrap items-center gap-4">
      <label className="flex items-center gap-2 text-sm text-slate-600">
        {t('convert.maxSize')}
        <select
          value={maxWidthOrHeight}
          onChange={(e) => setMaxWidthOrHeight(Number(e.target.value))}
          className="rounded border border-slate-300 px-2 py-1"
        >
          {[720, 1080, 1920, 3840].map((n) => (
            <option key={n} value={n}>{n}px</option>
          ))}
        </select>
      </label>
      <label className="flex items-center gap-2 text-sm text-slate-600">
        {t('convert.maxFileSize')}
        <select
          value={maxSizeMB}
          onChange={(e) => setMaxSizeMB(Number(e.target.value))}
          className="rounded border border-slate-300 px-2 py-1"
        >
          {[0.5, 1, 2, 5].map((n) => (
            <option key={n} value={n}>{n} MB</option>
          ))}
        </select>
      </label>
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
    </div>
  )

  return (
    <ConvertShell
      accept=".png,.jpg,.jpeg,.webp,.gif,.bmp,image/*"
      filterFile={isRasterImageFile}
      trackMode="compress"
      options={options}
      convertFile={(file) => compressImageFile(file, { maxWidthOrHeight, maxSizeMB, quality })}
    />
  )
}
