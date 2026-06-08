import { useEffect, useMemo, useRef, useState } from 'react'
import { saveAs } from 'file-saver'
import { useI18n } from '../../i18n'
import { packResourcesZip, parseApkFile, readZipEntryBlob } from '../../utils/apk/parseApk'
import { revokeIconUrl } from '../../utils/apk/icon'
import { filterResourceFiles, getResourceKind } from '../../utils/apk/resources'
import { formatBytes } from '../../utils/tools'
import { trackEvent } from '../../utils/trackEvent'
import { CopyButton, DropZone, TabBar, ToolPanel } from '../ui'

const MAX_APK_BYTES = 200 * 1024 * 1024
const JADX_URL = 'https://github.com/skylot/jadx'

function ComponentList({ items, emptyLabel }) {
  if (!items.length) {
    return <p className="text-sm text-slate-400">{emptyLabel}</p>
  }
  return (
    <ul className="divide-y divide-slate-100 rounded-lg border border-slate-200">
      {items.map((item) => (
        <li key={item.name} className="px-3 py-2 text-sm">
          <code className="break-all text-slate-800">{item.name}</code>
          {item.exported != null && (
            <span className="ml-2 text-xs text-slate-500">
              exported={String(item.exported)}
            </span>
          )}
        </li>
      ))}
    </ul>
  )
}

export default function ApkTool() {
  const { t } = useI18n()
  const [tab, setTab] = useState('overview')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [phase, setPhase] = useState('')
  const [error, setError] = useState(null)
  const [fileFilter, setFileFilter] = useState('')
  const [packing, setPacking] = useState(false)
  const zipRef = useRef(null)

  const tabs = [
    { id: 'overview', label: t('apk.tabOverview') },
    { id: 'manifest', label: t('apk.tabManifest') },
    { id: 'resources', label: t('apk.tabResources') },
  ]

  const categories = [
    { id: 'local', label: t('apk.categoryLocal') },
    { id: 'jadx', label: t('apk.categoryJadx'), href: JADX_URL, external: true },
  ]

  useEffect(() => {
    return () => {
      if (result?.icon) revokeIconUrl(result.icon)
    }
  }, [result])

  const clearResult = () => {
    if (result?.icon) revokeIconUrl(result.icon)
    zipRef.current = null
    setResult(null)
    setError(null)
    setPhase('')
    setFileFilter('')
  }

  const handleFile = async (fileList) => {
    const file = fileList?.[0]
    if (!file) return

    if (file.size > MAX_APK_BYTES) {
      setError(t('apk.errorTooLarge', { max: formatBytes(MAX_APK_BYTES) }))
      return
    }

    clearResult()
    setLoading(true)
    setError(null)
    trackEvent('apk', { size: file.size })

    try {
      const parsed = await parseApkFile(file, {
        onProgress: setPhase,
      })
      zipRef.current = parsed.zip
      const { zip, ...rest } = parsed
      setResult(rest)
      setTab('overview')
    } catch (err) {
      console.error('[joyjoy] apk parse failed:', err)
      const code = err.code
      const errorKey = {
        NOT_APK: 'apk.errorNotApk',
        NOT_A_ZIP: 'apk.errorNotZip',
        MANIFEST_NOT_FOUND: 'apk.errorNoManifest',
        INVALID_AXML: 'apk.errorParse',
        INCOMPLETE_MANIFEST: 'apk.errorParse',
      }[code]
      setError(errorKey ? t(errorKey) : t('apk.errorParse'))
    } finally {
      setLoading(false)
      setPhase('')
    }
  }

  const handleDownloadEntry = async (path) => {
    const blob = await readZipEntryBlob(zipRef.current, path)
    if (blob) saveAs(blob, path.split('/').pop() ?? 'file')
  }

  const resourceFiles = useMemo(
    () => (result ? filterResourceFiles(result.analysis.files) : []),
    [result],
  )

  const filteredResources = resourceFiles.filter((f) =>
    f.path.toLowerCase().includes(fileFilter.toLowerCase()),
  )

  const handleDownloadAllResources = async () => {
    if (!zipRef.current || !resourceFiles.length || packing) return
    setPacking(true)
    try {
      const baseName = (result?.fileName ?? 'app').replace(/\.apk$/i, '')
      const blob = await packResourcesZip(zipRef.current, resourceFiles)
      saveAs(blob, `${baseName}-resources.zip`)
    } catch (err) {
      console.error('[joyjoy] pack resources failed:', err)
    } finally {
      setPacking(false)
    }
  }

  const { meta, manifest, analysis, icon } = result ?? {}
  const permissions = manifest?.usesPermissions ?? []

  return (
    <>
      <TabBar tabs={categories} active="local" onChange={() => {}} />

      <DropZone
        onFiles={handleFile}
        hint={t('apk.dropHint')}
        accept=".apk,application/vnd.android.package-archive"
      />

      {loading && (
        <p className="mt-4 text-sm text-slate-500">
          {phase && t(`apk.phase.${phase}`) !== `apk.phase.${phase}`
            ? t(`apk.phase.${phase}`)
            : t('common.processing')}
        </p>
      )}

      {error && (
        <p className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>
      )}

      {result && (
        <ToolPanel className="mt-6">
          <div className="mb-4 flex justify-end">
            <button
              type="button"
              onClick={clearResult}
              className="text-sm text-slate-500 hover:text-slate-700"
            >
              {t('common.clear')}
            </button>
          </div>
          <TabBar tabs={tabs} active={tab} onChange={setTab} />

          {tab === 'overview' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-start gap-6">
                {icon?.url ? (
                  <img
                    src={icon.url}
                    alt=""
                    className="h-20 w-20 rounded-2xl border border-slate-200 bg-slate-50 object-contain p-1"
                  />
                ) : (
                  <div className="flex h-20 w-20 items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50 text-xs text-slate-400">
                    {t('apk.noIcon')}
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <h2 className="text-xl font-bold text-slate-900">{meta?.label || manifest?.package}</h2>
                  <p className="mt-1 font-mono text-sm text-slate-600">{manifest?.package || meta?.packageName}</p>
                  <p className="mt-2 text-sm text-slate-500">
                    {manifest?.versionName || meta?.versionName} ({manifest?.versionCode ?? meta?.versionCode})
                  </p>
                </div>
              </div>

              <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {[
                  [t('apk.fieldSize'), formatBytes(result.fileSize)],
                  [t('apk.fieldResourceCount'), String(resourceFiles.length)],
                  [t('apk.fieldDex'), String(analysis.dexCount)],
                  [t('apk.fieldNativeLibs'), analysis.hasNativeLibs ? t('apk.yes') : t('apk.no')],
                  [t('apk.fieldAbis'), analysis.abis.join(', ') || '—'],
                  [t('apk.fieldMinSdk'), manifest?.minSdkVersion ?? '—'],
                  [t('apk.fieldTargetSdk'), manifest?.targetSdkVersion ?? '—'],
                  [t('apk.fieldMd5'), meta?.apkMd5 || '—'],
                ].map(([label, value]) => (
                  <div key={label} className="rounded-lg bg-slate-50 px-4 py-3">
                    <dt className="text-xs text-slate-500">{label}</dt>
                    <dd className="mt-1 break-all text-sm font-medium text-slate-800">{value}</dd>
                  </div>
                ))}
              </dl>

              {icon && (
                <button
                  type="button"
                  onClick={() => saveAs(icon.blob, icon.filename)}
                  className="rounded-lg border-2 border-brand-600 px-4 py-2 text-sm font-bold text-brand-700"
                >
                  {t('apk.downloadIcon')}
                </button>
              )}
            </div>
          )}

          {tab === 'manifest' && manifest && (
            <div className="space-y-6">
              <section>
                <div className="mb-2 flex items-center justify-between">
                  <h3 className="font-semibold text-slate-800">
                    {t('apk.permissions')} ({permissions.length})
                  </h3>
                  {permissions.length > 0 && (
                    <CopyButton text={permissions.join('\n')} />
                  )}
                </div>
                {permissions.length ? (
                  <ul className="max-h-64 overflow-auto divide-y divide-slate-100 rounded-lg border border-slate-200">
                    {permissions.map((p) => (
                      <li key={p} className="px-3 py-2 font-mono text-xs text-slate-700">{p}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-slate-400">{t('apk.emptyPermissions')}</p>
                )}
              </section>

              <section>
                <h3 className="mb-2 font-semibold text-slate-800">
                  {t('apk.activities')} ({manifest.activities.length})
                </h3>
                <ComponentList items={manifest.activities} emptyLabel={t('apk.emptyComponents')} />
              </section>

              <section>
                <h3 className="mb-2 font-semibold text-slate-800">
                  {t('apk.services')} ({manifest.services.length})
                </h3>
                <ComponentList items={manifest.services} emptyLabel={t('apk.emptyComponents')} />
              </section>

              <section>
                <h3 className="mb-2 font-semibold text-slate-800">
                  {t('apk.receivers')} ({manifest.receivers.length})
                </h3>
                <ComponentList items={manifest.receivers} emptyLabel={t('apk.emptyComponents')} />
              </section>

              <section>
                <h3 className="mb-2 font-semibold text-slate-800">
                  {t('apk.providers')} ({manifest.providers.length})
                </h3>
                <ComponentList items={manifest.providers} emptyLabel={t('apk.emptyComponents')} />
              </section>
            </div>
          )}

          {tab === 'resources' && analysis && (
            <div>
              <p className="mb-4 text-xs text-slate-500">{t('apk.resourcesHint')}</p>
              <input
                type="search"
                value={fileFilter}
                onChange={(e) => setFileFilter(e.target.value)}
                placeholder={t('apk.fileSearch')}
                className="mb-4 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-slate-500">
                  {t('apk.resourceCount', { count: filteredResources.length, total: resourceFiles.length })}
                </p>
                <button
                  type="button"
                  onClick={handleDownloadAllResources}
                  disabled={!resourceFiles.length || packing}
                  className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-bold text-white hover:bg-brand-700 disabled:opacity-40"
                >
                  {packing ? t('common.processing') : t('apk.downloadAllResources', { count: resourceFiles.length })}
                </button>
              </div>
              {filteredResources.length === 0 ? (
                <p className="text-sm text-slate-400">{t('apk.emptyResources')}</p>
              ) : (
                <ul className="max-h-[28rem] overflow-auto divide-y divide-slate-100 rounded-lg border border-slate-200">
                  {filteredResources.map((file) => (
                    <li key={file.path} className="flex items-center gap-3 px-3 py-2 text-sm">
                      <span className="shrink-0 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-slate-500">
                        {getResourceKind(file.path)}
                      </span>
                      <span className="min-w-0 flex-1 truncate font-mono text-xs text-slate-700" title={file.path}>
                        {file.path}
                      </span>
                      <span className="shrink-0 text-xs text-slate-500">{formatBytes(file.size)}</span>
                      <button
                        type="button"
                        onClick={() => handleDownloadEntry(file.path)}
                        className="shrink-0 rounded bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-200"
                      >
                        {t('common.download')}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </ToolPanel>
      )}
    </>
  )
}
