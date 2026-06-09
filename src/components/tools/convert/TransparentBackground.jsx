import { useState } from 'react'
import { useI18n } from '../../../i18n'
import { isRasterImageFile } from '../../../utils/convert/image'
import { removeImageBackground } from '../../../utils/convert/transparentBackground'
import ConvertShell from './ConvertShell'

export default function TransparentBackground() {
  const { t } = useI18n()
  const [trimToContent, setTrimToContent] = useState(true)
  const [edgeSmooth, setEdgeSmooth] = useState(1)
  const [defringeWhite, setDefringeWhite] = useState(true)

  const options = (
    <div className="mb-4 space-y-3">
      <p className="text-sm leading-relaxed text-slate-600">{t('convert.transparentBackgroundHint')}</p>
      <div className="flex flex-wrap items-center gap-4">
        <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-700">
          <input
            type="checkbox"
            checked={trimToContent}
            onChange={(e) => setTrimToContent(e.target.checked)}
            className="rounded border-slate-300 text-brand-600 focus:ring-brand-500"
          />
          {t('convert.trimToContent')}
        </label>
        <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-700">
          <input
            type="checkbox"
            checked={defringeWhite}
            onChange={(e) => setDefringeWhite(e.target.checked)}
            className="rounded border-slate-300 text-brand-600 focus:ring-brand-500"
          />
          {t('convert.defringeWhite')}
        </label>
        <label className="flex items-center gap-2 text-sm text-slate-600">
          {t('convert.edgeSmooth')}
          <select
            value={edgeSmooth}
            onChange={(e) => setEdgeSmooth(Number(e.target.value))}
            className="rounded border border-slate-300 px-2 py-1"
          >
            <option value={0}>{t('convert.edgeSmoothOff')}</option>
            <option value={1}>{t('convert.edgeSmoothLight')}</option>
            <option value={2}>{t('convert.edgeSmoothMedium')}</option>
          </select>
        </label>
      </div>
    </div>
  )

  return (
    <ConvertShell
      accept=".png,.jpg,.jpeg,.webp,.bmp,image/*"
      filterFile={isRasterImageFile}
      trackMode="transparent-background"
      options={options}
      showGlobalProgress
      convertFile={(file, ctx) =>
        removeImageBackground(file, { ...ctx, trimToContent, edgeSmooth, defringeWhite })
      }
    />
  )
}
