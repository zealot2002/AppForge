const IMAGE_EXT = /\.(png|jpe?g|webp|gif|bmp)$/i
const SVG_EXT = /\.svg$/i
const LOTTIE_EXT = /\.lottie$/i

/** APK paths that are visual assets (images / svg / lottie), not dex/xml/etc. */
export function isApkResourcePath(path) {
  const lower = path.toLowerCase()
  const name = lower.split('/').pop() ?? lower

  if (IMAGE_EXT.test(name) || SVG_EXT.test(name)) {
    return /^(res\/|assets\/)/.test(lower)
  }

  if (LOTTIE_EXT.test(name)) {
    return /^(res\/|assets\/)/.test(lower)
  }

  if (name.endsWith('.json')) {
    if (/lottie/i.test(lower)) return true
    if (/^assets\/.+\.json$/i.test(lower)) return true
  }

  return false
}

export function filterResourceFiles(files) {
  return files.filter((f) => isApkResourcePath(f.path))
}

export function getResourceKind(path) {
  const lower = path.toLowerCase()
  const name = lower.split('/').pop() ?? lower
  if (SVG_EXT.test(name)) return 'svg'
  if (/lottie/i.test(lower) || LOTTIE_EXT.test(name)) return 'lottie'
  if (name.endsWith('.json')) return 'lottie'
  if (/\.webp$/i.test(name)) return 'webp'
  if (/\.gif$/i.test(name)) return 'gif'
  if (/\.png$/i.test(name)) return 'png'
  if (/\.jpe?g$/i.test(name)) return 'jpeg'
  if (/\.bmp$/i.test(name)) return 'bmp'
  return 'image'
}
