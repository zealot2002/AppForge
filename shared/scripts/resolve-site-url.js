const DEFAULT_SITE_URL = 'https://example.pages.dev'

function normalize(url) {
  return url.replace(/\/$/, '')
}

function isDeploymentPreviewUrl(url) {
  try {
    const { hostname } = new URL(url)
    return hostname.endsWith('.pages.dev') && hostname.split('.').length > 3
  } catch {
    return false
  }
}

export function resolveSiteUrl(defaultSiteUrl = DEFAULT_SITE_URL) {
  const explicit = process.env.VITE_SITE_URL?.trim()
  if (explicit) return normalize(explicit)

  const cfUrl = process.env.CF_PAGES_URL?.trim()
  if (cfUrl && !isDeploymentPreviewUrl(cfUrl)) return normalize(cfUrl)

  return normalize(defaultSiteUrl)
}
