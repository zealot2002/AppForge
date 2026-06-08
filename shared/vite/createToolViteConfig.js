import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { resolveSiteUrl } from '../scripts/resolve-site-url.js'

const __sharedDir = path.dirname(fileURLToPath(import.meta.url))

function dep(rootDir, name) {
  return path.resolve(rootDir, 'node_modules', name)
}

export function createToolViteConfig({ rootDir, defaultSiteUrl }) {
  const buildSiteUrl = resolveSiteUrl(defaultSiteUrl)
  const cfAnalyticsToken = process.env.VITE_CF_WEB_ANALYTICS_TOKEN || ''
  const sharedRoot = path.resolve(__sharedDir, '..')

  function cloudflareAnalyticsPlugin() {
    return {
      name: 'cloudflare-analytics',
      transformIndexHtml(html) {
        if (!cfAnalyticsToken) return html
        const beacon = `<script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token": "${cfAnalyticsToken}"}'></script>`
        return html.replace('<!-- CF_WEB_ANALYTICS -->', beacon)
      },
    }
  }

  return {
    root: rootDir,
    plugins: [cloudflareAnalyticsPlugin()],
    resolve: {
      alias: {
        '@shared': path.resolve(sharedRoot, 'src'),
        '@tool': path.resolve(rootDir, 'src'),
        react: dep(rootDir, 'react'),
        'react-dom': dep(rootDir, 'react-dom'),
        'react/jsx-runtime': dep(rootDir, 'react/jsx-runtime'),
        'react/jsx-dev-runtime': dep(rootDir, 'react/jsx-dev-runtime'),
        'react-router-dom': dep(rootDir, 'react-router-dom'),
      },
    },
    server: {
      fs: {
        allow: [rootDir, sharedRoot],
      },
    },
    define: {
      'import.meta.env.VITE_BUILD_SITE_URL': JSON.stringify(buildSiteUrl),
    },
  }
}
