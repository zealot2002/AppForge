import JSZip from 'jszip'
import { parseApkMeta } from 'apk-meta-parser'
import { analyzeZipEntries } from './analyze.js'
import { findAppIcon } from './icon.js'
import { parseManifestXml } from './manifest.js'

export async function parseApkFile(file, { onProgress } = {}) {
  onProgress?.('loading')

  if (!file.name.toLowerCase().endsWith('.apk')) {
    const err = new Error('NOT_APK')
    err.code = 'NOT_APK'
    throw err
  }

  const buffer = await file.arrayBuffer()
  let zip
  try {
    zip = await JSZip.loadAsync(buffer)
  } catch {
    const err = new Error('NOT_A_ZIP')
    err.code = 'NOT_A_ZIP'
    throw err
  }

  onProgress?.('meta')
  const skipMd5 = file.size > 100 * 1024 * 1024
  const meta = await parseApkMeta(file, { skipMd5 })

  onProgress?.('manifest')
  const manifestEntry = zip.file('AndroidManifest.xml')
  if (!manifestEntry) {
    const err = new Error('MANIFEST_NOT_FOUND')
    err.code = 'MANIFEST_NOT_FOUND'
    throw err
  }
  const manifestBytes = await manifestEntry.async('uint8array')
  const manifest = parseManifestXml(manifestBytes)

  onProgress?.('analyze')
  const analysis = analyzeZipEntries(zip)

  onProgress?.('icon')
  const icon = await findAppIcon(zip)

  return {
    fileName: file.name,
    fileSize: file.size,
    meta,
    manifest,
    analysis,
    icon,
    zip,
  }
}

export async function readZipEntryBlob(zip, path) {
  const entry = zip.file(path)
  if (!entry) return null
  return entry.async('blob')
}

export async function packResourcesZip(apkZip, resourceFiles) {
  const outZip = new JSZip()
  for (const file of resourceFiles) {
    const entry = apkZip.file(file.path)
    if (!entry) continue
    outZip.file(file.path, await entry.async('uint8array'))
  }
  return outZip.generateAsync({ type: 'blob' })
}
