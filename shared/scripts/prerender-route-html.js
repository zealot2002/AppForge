import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { pathToFileURL } from 'node:url'
import { buildSeoRouteList, discoverModuleRoutes } from './seo-routes.js'
import { resolveSiteUrl } from './resolve-site-url.js'

const toolRoot = resolve(process.argv[2] || process.cwd())
const distDir = resolve(toolRoot, 'dist')
const defaultSiteUrl = process.env.VITE_DEFAULT_SITE_URL || 'https://appforge.pages.dev'
const siteUrl = resolveSiteUrl(defaultSiteUrl)

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

function replaceMetaTag(html, attr, key, content) {
  const re = new RegExp(`<meta[^>]*${attr}="${key}"[^>]*>`, 'gs')
  const tag =
    attr === 'property'
      ? `<meta property="${key}" content="${escapeHtml(content)}" />`
      : `<meta name="${key}" content="${escapeHtml(content)}" />`
  return html.replace(re, tag)
}

function injectRouteMeta(html, { title, description, keywords, path, siteName }) {
  const canonical = `${siteUrl}${path === '/' ? '' : path}`
  const ogImage = `${siteUrl}/og-image.svg`
  const robots = 'index, follow'

  let out = html
  out = out.replace(/<title>[^<]*<\/title>/, `<title>${escapeHtml(title)}</title>`)
  out = replaceMetaTag(out, 'name', 'description', description)
  out = replaceMetaTag(out, 'name', 'robots', robots)
  out = out.replace(
    /<link rel="canonical" href="[^"]*"\s*\/?>/,
    `<link rel="canonical" href="${escapeHtml(canonical)}" />`,
  )
  out = replaceMetaTag(out, 'property', 'og:title', title)
  out = replaceMetaTag(out, 'property', 'og:description', description)
  out = replaceMetaTag(out, 'property', 'og:url', canonical)
  out = replaceMetaTag(out, 'property', 'og:image', ogImage)
  out = replaceMetaTag(out, 'property', 'og:site_name', siteName)
  out = replaceMetaTag(out, 'name', 'twitter:title', title)
  out = replaceMetaTag(out, 'name', 'twitter:description', description)
  out = replaceMetaTag(out, 'name', 'twitter:image', ogImage)

  if (keywords) {
    if (/<meta[^>]*name="keywords"[^>]*>/s.test(out)) {
      out = replaceMetaTag(out, 'name', 'keywords', keywords)
    } else {
      out = out.replace(
        '</head>',
        `    <meta name="keywords" content="${escapeHtml(keywords)}" />\n  </head>`,
      )
    }
  }

  return out
}

async function main() {
  if (!existsSync(resolve(distDir, 'index.html'))) {
    console.error('[joyjoy] prerender skipped: dist/index.html not found')
    process.exit(0)
  }

  const template = readFileSync(resolve(distDir, 'index.html'), 'utf8')
  const zhModule = await import(pathToFileURL(resolve(toolRoot, 'src/i18n/locales/zh.js')).href)
  const zh = zhModule.default

  let modulePaths = []
  try {
    const modulesContent = readFileSync(resolve(toolRoot, 'src/config/modules.js'), 'utf8')
    modulePaths = discoverModuleRoutes(modulesContent)
  } catch {
    modulePaths = []
  }

  const routes = buildSeoRouteList(modulePaths)

  for (const route of routes) {
    const meta = zh.meta[route.metaKey]
    if (!meta) continue

    const html = injectRouteMeta(template, {
      title: meta.title,
      description: meta.description,
      keywords: meta.keywords,
      path: route.path,
      siteName: zh.siteName,
    })

    if (route.path === '/') continue

    const outPath = resolve(distDir, route.path.slice(1), 'index.html')
    mkdirSync(dirname(outPath), { recursive: true })
    writeFileSync(outPath, html)
  }

  console.log(`[joyjoy] prerendered ${routes.length - 1} route HTML files for ${siteUrl}`)
}

main().catch((err) => {
  console.error('[joyjoy] prerender failed:', err)
  process.exit(1)
})
