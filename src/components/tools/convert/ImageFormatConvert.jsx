import { useState } from 'react'
import { useI18n } from '../../../i18n'
import { convertImageFormat, isConvertibleImageFile } from '../../../utils/convert/image'
import ConvertShell from './ConvertShell'

const TARGET_FORMATS = ['png', 'jpeg', 'webp']

export default function ImageFormatConvert() {
  const { t } = useI18n()
  const [targetFormat, setTargetFormat] = useState('webp')
  const [scale, setScale] = useState(2)
  const [quality, setQuality] = useState(0.85)

  const options = (
    <div className="mb-4 flex flex-wrap items-center gap-4">
      <label className="flex items-center gap-2 text-sm text-slate-600">
        {t('convert.targetFormat')}
        <select
          value={targetFormat}
          onChange={(e) => setTargetFormat(e.target.value)}
          className="rounded border border-slate-300 px-2 py-1"
        >
          {TARGET_FORMATS.map((fmt) => (
            <option key={fmt} value={fmt}>
              {t(`convert.format.${fmt}`)}
            </option>
          ))}
        </select>
      </label>
      {targetFormat === 'png' && (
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
          <span className="text-xs text-slate-400">{t('convert.scaleSvgHint')}</span>
        </label>
      )}
      {(targetFormat === 'jpeg' || targetFormat === 'webp') && (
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
  )

  return (
    <ConvertShell
      accept=".svg,.png,.jpg,.jpeg,.webp,.gif,.bmp,image/*"
      filterFile={isConvertibleImageFile}
      trackMode="image-format"
      options={options}
      convertFile={(file) => convertImageFormat(file, { targetFormat, scale, quality })}
    />
  )
}
