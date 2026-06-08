const DENSITY_ORDER = ['xxxhdpi', 'xxhdpi', 'xhdpi', 'hdpi', 'mdpi', 'ldpi', 'anydpi']
const ICON_NAMES = ['ic_launcher', 'ic_launcher_round', 'ic_launcher_foreground', 'icon', 'app_icon']

function scoreIconPath(path) {
  const lower = path.toLowerCase()
  if (!/\.(png|webp|jpg|jpeg)$/i.test(lower)) return -1

  let score = 0
  const densityIdx = DENSITY_ORDER.findIndex((d) => lower.includes(`mipmap-${d}`) || lower.includes(`drawable-${d}`))
  if (densityIdx >= 0) score += (DENSITY_ORDER.length - densityIdx) * 10

  const nameIdx = ICON_NAMES.findIndex((n) => lower.includes(`/${n}.`))
  if (nameIdx >= 0) score += (ICON_NAMES.length - nameIdx) * 5

  if (lower.includes('/mipmap-')) score += 3
  if (lower.includes('ic_launcher')) score += 2

  return score
}

export async function findAppIcon(zip) {
  let bestPath = null
  let bestScore = -1

  zip.forEach((relativePath, entry) => {
    if (entry.dir) return
    const score = scoreIconPath(relativePath)
    if (score > bestScore) {
      bestScore = score
      bestPath = relativePath
    }
  })

  if (!bestPath || bestScore < 0) return null

  const entry = zip.file(bestPath)
  if (!entry) return null

  const blob = await entry.async('blob')
  const ext = bestPath.split('.').pop()?.toLowerCase() || 'png'
  const mime = ext === 'webp' ? 'image/webp' : ext === 'jpg' || ext === 'jpeg' ? 'image/jpeg' : 'image/png'

  return {
    path: bestPath,
    blob,
    url: URL.createObjectURL(blob),
    mime,
    filename: bestPath.split('/').pop() ?? `icon.${ext}`,
  }
}

export function revokeIconUrl(icon) {
  if (icon?.url) URL.revokeObjectURL(icon.url)
}
