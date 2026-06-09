/**
 * 生成资源预览示例用的二进制文件（可选，首次已提交到 public/demo-assets/）
 * 运行：node scripts/generate-demo-assets.js
 */
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const out = resolve(root, 'public/demo-assets')

const PNG_1X1 = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
  'base64',
)

function write(rel, data) {
  const file = resolve(out, rel)
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, data)
  console.log('[joyjoy] wrote', rel)
}

write('app/src/main/res/drawable-xxhdpi/img_banner.png', PNG_1X1)
console.log('[joyjoy] regenerate demo binaries if needed; SVG/Lottie/CSS are committed as text')
