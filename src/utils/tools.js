export { convertImageToWebp, convertSvgFileToPng } from './convert/image'

export function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

export function detectAssetType(file) {
  const name = file.name.toLowerCase()
  if (name.endsWith('.svg')) return 'svg'
  if (name.endsWith('.webp')) return 'webp'
  if (name.endsWith('.json') || name.endsWith('.lottie')) return 'lottie'
  if (/\.(png|jpe?g|gif)$/.test(name)) return 'raster'
  return 'unknown'
}

export function decodeUnicode(str) {
  return str.replace(/\\u([0-9a-fA-F]{4})/g, (_, hex) =>
    String.fromCharCode(parseInt(hex, 16)),
  )
}

export async function copyText(text) {
  await navigator.clipboard.writeText(text)
}
