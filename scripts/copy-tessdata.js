import { copyFileSync, existsSync, mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const outDir = resolve(root, 'public/tessdata')

const files = [
  ['eng', '@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz'],
  ['chi_sim', '@tesseract.js-data/chi_sim/4.0.0_best_int/chi_sim.traineddata.gz'],
]

mkdirSync(outDir, { recursive: true })

for (const [lang, rel] of files) {
  const src = resolve(root, 'node_modules', rel)
  const dest = resolve(outDir, `${lang}.traineddata.gz`)
  if (!existsSync(src)) {
    console.error(`[joyjoy] tessdata missing: ${src} — run npm install`)
    process.exit(1)
  }
  copyFileSync(src, dest)
  console.log(`[joyjoy] tessdata copied: ${lang}.traineddata.gz`)
}
