export const STATIC_SEO_ROUTES = [
  { path: '/', metaKey: 'home', changefreq: 'weekly', priority: '1.0' },
  { path: '/articles', metaKey: 'articles', changefreq: 'daily', priority: '0.9' },
  { path: '/feedback', metaKey: 'feedback', changefreq: 'monthly', priority: '0.5' },
  { path: '/privacy', metaKey: 'privacy', changefreq: 'yearly', priority: '0.3' },
  { path: '/terms', metaKey: 'terms', changefreq: 'yearly', priority: '0.3' },
  { path: '/disclaimer', metaKey: 'disclaimer', changefreq: 'yearly', priority: '0.3' },
]

export const MODULE_META_KEYS = {
  '/assets': 'assets',
  '/convert': 'convert',
  '/apk': 'apk',
  '/ocr': 'ocr',
  '/format': 'format',
  '/apis': 'apis',
}

export function discoverModuleRoutes(modulesFileContent) {
  const activeLines = modulesFileContent
    .split('\n')
    .filter((line) => !line.trimStart().startsWith('//'))
    .join('\n')
  const matches = activeLines.matchAll(/path:\s*['"]([^'"]+)['"]/g)
  return [...matches].map((m) => m[1]).filter((p) => p !== '/')
}

export function buildSeoRouteList(modulePaths = []) {
  const moduleRoutes = modulePaths.map((path) => ({
    path,
    metaKey: MODULE_META_KEYS[path] ?? path.slice(1),
    changefreq: 'monthly',
    priority: '0.8',
  }))

  const seen = new Set()
  return [...STATIC_SEO_ROUTES, ...moduleRoutes].filter((route) => {
    if (seen.has(route.path)) return false
    seen.add(route.path)
    return true
  })
}
