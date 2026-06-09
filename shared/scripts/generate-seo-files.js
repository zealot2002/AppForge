import { writeFileSync, readFileSync, existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { resolveSiteUrl } from './resolve-site-url.js'
import { buildSeoRouteList, discoverModuleRoutes } from './seo-routes.js'

const toolRoot = resolve(process.argv[2] || process.cwd())
const publicDir = resolve(toolRoot, 'public')
const defaultSiteUrl = process.env.VITE_DEFAULT_SITE_URL || 'https://appforge.pages.dev'
const siteUrl = resolveSiteUrl(defaultSiteUrl)
const buildDate = new Date().toISOString().slice(0, 10)

let modulePaths = []
try {
  const modulesContent = readFileSync(resolve(toolRoot, 'src/config/modules.js'), 'utf8')
  modulePaths = discoverModuleRoutes(modulesContent)
} catch {
  modulePaths = []
}

const routes = buildSeoRouteList(modulePaths)

let articlesLastMod = buildDate
const articlesDbPath = resolve(toolRoot, 'src/data/articles-db.json')
if (existsSync(articlesDbPath)) {
  try {
    const articlesDb = JSON.parse(readFileSync(articlesDbPath, 'utf8'))
    if (articlesDb.exportedAt) {
      articlesLastMod = articlesDb.exportedAt.slice(0, 10)
    }
  } catch {
    // keep buildDate
  }
}

function lastModForRoute(path) {
  return path === '/articles' ? articlesLastMod : buildDate
}

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routes
  .map(
    (route) => `  <url>
    <loc>${siteUrl}${route.path === '/' ? '/' : route.path}</loc>
    <lastmod>${lastModForRoute(route.path)}</lastmod>
    <changefreq>${route.changefreq}</changefreq>
    <priority>${route.priority}</priority>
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

console.log(`[joyjoy] SEO files generated for ${siteUrl} (${routes.length} routes)`)
