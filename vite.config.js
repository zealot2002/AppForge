import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig, mergeConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { createToolViteConfig } from './shared/vite/createToolViteConfig.js'

const rootDir = path.dirname(fileURLToPath(import.meta.url))

function stripDevAnalyticsPlugin() {
  return {
    name: 'strip-dev-analytics',
    transformIndexHtml(html, ctx) {
      if (ctx.server) {
        return html.replace(
          /<!-- Cloudflare Web Analytics -->[\s\S]*?<!-- End Cloudflare Web Analytics -->\n?/,
          '',
        )
      }
      return html
    },
  }
}

export default defineConfig(
  mergeConfig(
    createToolViteConfig({
      rootDir,
      defaultSiteUrl: 'https://appforge.pages.dev',
    }),
    {
      plugins: [react(), tailwindcss(), stripDevAnalyticsPlugin()],
    },
  ),
)
