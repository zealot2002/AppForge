import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig, mergeConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { createToolViteConfig } from './shared/vite/createToolViteConfig.js'

const rootDir = path.dirname(fileURLToPath(import.meta.url))

export default defineConfig(
  mergeConfig(
    createToolViteConfig({
      rootDir,
      defaultSiteUrl: 'https://appforge.pages.dev',
    }),
    {
      plugins: [react(), tailwindcss()],
    },
  ),
)
