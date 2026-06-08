import { svgAsPngUri } from 'save-svg-as-png'

function parseSvgText(svgText) {
  const parser = new DOMParser()
  const doc = parser.parseFromString(svgText, 'image/svg+xml')
  const parseError = doc.querySelector('parsererror')
  if (parseError) throw new Error('Invalid SVG file')
  const svg = doc.documentElement
  if (svg.tagName.toLowerCase() !== 'svg') throw new Error('File is not a valid SVG')
  return svg
}

function ensureSvgDimensions(svg) {
  const clone = svg.cloneNode(true)
  const viewBox = clone.getAttribute('viewBox')
  let width = parseFloat(clone.getAttribute('width'))
  let height = parseFloat(clone.getAttribute('height'))

  if ((!width || !height) && viewBox) {
    const parts = viewBox.split(/[\s,]+/).map(Number)
    if (parts.length === 4) {
      width = width || parts[2]
      height = height || parts[3]
    }
  }

  width = width || 512
  height = height || 512
  clone.setAttribute('width', String(width))
  clone.setAttribute('height', String(height))
  if (!clone.getAttribute('xmlns')) {
    clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg')
  }
  return { svg: clone, width, height }
}

function mountSvg(svg) {
  const container = document.createElement('div')
  container.style.cssText = 'position:fixed;left:-9999px;top:-9999px;pointer-events:none'
  container.appendChild(svg)
  document.body.appendChild(container)
  return container
}

export async function convertSvgFileToPng(file, scale = 2) {
  const svgText = await file.text()
  const parsed = parseSvgText(svgText)
  const { svg, width, height } = ensureSvgDimensions(parsed)
  const container = mountSvg(svg)

  try {
    const uri = await svgAsPngUri(svg, {
      scale,
      backgroundColor: 'transparent',
      width: width * scale,
      height: height * scale,
    })
    const response = await fetch(uri)
    const blob = await response.blob()
    const baseName = file.name.replace(/\.svg$/i, '')
    return { blob, filename: `${baseName}.png` }
  } finally {
    container.remove()
  }
}

export async function convertImageToWebp(file, quality = 0.85) {
  const url = URL.createObjectURL(file)
  try {
    const img = await new Promise((resolve, reject) => {
      const image = new Image()
      image.onload = () => resolve(image)
      image.onerror = () => reject(new Error('Invalid image file'))
      image.src = url
    })

    const canvas = document.createElement('canvas')
    canvas.width = img.naturalWidth
    canvas.height = img.naturalHeight
    const ctx = canvas.getContext('2d')
    ctx.drawImage(img, 0, 0)

    const blob = await new Promise((resolve, reject) => {
      canvas.toBlob(
        (b) => (b ? resolve(b) : reject(new Error('WebP conversion failed'))),
        'image/webp',
        quality,
      )
    })

    const baseName = file.name.replace(/\.(png|jpe?g)$/i, '')
    return { blob, filename: `${baseName}.webp` }
  } finally {
    URL.revokeObjectURL(url)
  }
}

export function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

export function detectAssetType(file) {
  const name = file.name.toLowerCase()
  if (name.endsWith('.svg')) return 'svg'
  if (name.endsWith('.webp')) return 'webp'
  if (name.endsWith('.json') || name.endsWith('.lottie')) return 'lottie'
  if (/\.(png|jpe?g|gif)$/.test(name)) return 'raster'
  return 'unknown'
}

export function formatAndroidLog(raw) {
  return raw
    .split('\n')
    .map((line) => {
      const match = line.match(
        /^(\d{2}-\d{2}\s+\d{2}:\d{2}:\d{2}\.\d{3})\s+(\d+)\s+(\d+)\s+([VDIWEF])\s+([^:]+):\s*(.*)$/,
      )
      if (!match) return line
      const [, time, pid, tid, level, tag, msg] = match
      const levelMap = { V: 'VERBOSE', D: 'DEBUG', I: 'INFO', W: 'WARN', E: 'ERROR', F: 'FATAL' }
      return `[${time}] ${levelMap[level] || level}/${tag} (PID:${pid} TID:${tid})\n  └─ ${msg}`
    })
    .join('\n')
}

export function decodeUnicode(str) {
  return str.replace(/\\u([0-9a-fA-F]{4})/g, (_, hex) =>
    String.fromCharCode(parseInt(hex, 16)),
  )
}

export async function copyText(text) {
  await navigator.clipboard.writeText(text)
}
