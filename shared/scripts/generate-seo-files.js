import { writeFileSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { resolveSiteUrl } from './resolve-site-url.js'

const toolRoot = resolve(process.argv[2] || process.cwd())
const publicDir = resolve(toolRoot, 'public')
const defaultSiteUrl = process.env.VITE_DEFAULT_SITE_URL || 'https://example.pages.dev'
const siteUrl = resolveSiteUrl(defaultSiteUrl)

const staticRoutes = ['/', '/feedback', '/privacy', '/terms', '/disclaimer']

let moduleRoutes = []
try {
  const modulesPath = resolve(toolRoot, 'src/config/modules.js')
  const content = readFileSync(modulesPath, 'utf8')
  const activeLines = content
    .split('\n')
    .filter((line) => !line.trimStart().startsWith('//'))
    .join('\n')
  const matches = activeLines.matchAll(/path:\s*['"]([^'"]+)['"]/g)
  moduleRoutes = [...matches].map((m) => m[1]).filter((p) => p !== '/')
} catch {
  moduleRoutes = [
    '/assets',
    '/convert',
    '/format',
    '/algorithms',
    '/templates',
    '/standards',
    '/articles',
    '/more',
  ]
}

const routes = [...new Set([...staticRoutes, ...moduleRoutes])]

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routes
  .map(
    (path) => `  <url>
    <loc>${siteUrl}${path === '/' ? '/' : path}</loc>
    <changefreq>${path === '/' ? 'weekly' : 'monthly'}</changefreq>
    <priority>${path === '/' ? '1.0' : '0.8'}</priority>
  </url>`,
  )
  .join('\n')}
</urlset>
`

const robots = `User-agent: *
Allow: /

Sitemap: ${siteUrl}/sitemap.xml
`

writeFileSync(resolve(publicDir, 'sitemap.xml'), sitemap)
writeFileSync(resolve(publicDir, 'robots.txt'), robots)

console.log(`[joyjoy] SEO files generated for ${siteUrl}`)
