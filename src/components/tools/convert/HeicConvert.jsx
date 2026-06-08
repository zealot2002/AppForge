import { useState } from 'react'
import { useI18n } from '../../../i18n'
import { convertHeicFile, isHeicFile } from '../../../utils/convert/image'
import ConvertShell from './ConvertShell'

export default function HeicConvert() {
  const { t } = useI18n()
  const [targetFormat, setTargetFormat] = useState('jpeg')
  const [quality, setQuality] = useState(0.92)

  const options = (
    <div className="mb-4 flex flex-wrap items-center gap-4">
      <label className="flex items-center gap-2 text-sm text-slate-600">
        {t('convert.targetFormat')}
        <select
          value={targetFormat}
          onChange={(e) => setTargetFormat(e.target.value)}
          className="rounded border border-slate-300 px-2 py-1"
        >
          <option value="jpeg">{t('convert.format.jpeg')}</option>
          <option value="png">{t('convert.format.png')}</option>
        </select>
      </label>
      {targetFormat === 'jpeg' && (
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
      <p className="w-full text-xs text-slate-500">{t('convert.heicHint')}</p>
    </div>
  )

  return (
    <ConvertShell
      accept=".heic,.heif,image/heic,image/heif"
      filterFile={isHeicFile}
      trackMode="heic"
      options={options}
      convertFile={(file) => convertHeicFile(file, targetFormat, quality)}
    />
  )
}
