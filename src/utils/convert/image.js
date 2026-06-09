import { svgAsPngUri } from 'save-svg-as-png'

const MIME = {
  png: 'image/png',
  jpeg: 'image/jpeg',
  webp: 'image/webp',
}

const EXT = {
  png: 'png',
  jpeg: 'jpg',
  webp: 'webp',
}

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

function baseName(filename) {
  return filename.replace(/\.[^.]+$/, '')
}

export function baseNameFromFilename(filename) {
  return baseName(filename)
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
    return { blob, filename: `${baseName(file.name)}.png` }
  } finally {
    container.remove()
  }
}

async function loadImageFromFile(file) {
  const url = URL.createObjectURL(file)
  try {
    return await new Promise((resolve, reject) => {
      const image = new Image()
      image.onload = () => resolve(image)
      image.onerror = () => reject(new Error('Invalid image file'))
      image.src = url
    })
  } finally {
    URL.revokeObjectURL(url)
  }
}

export async function convertRasterImage(file, targetFormat = 'webp', quality = 0.85) {
  const mime = MIME[targetFormat]
  if (!mime) throw new Error(`Unsupported format: ${targetFormat}`)

  const img = await loadImageFromFile(file)
  const canvas = document.createElement('canvas')
  canvas.width = img.naturalWidth
  canvas.height = img.naturalHeight
  const ctx = canvas.getContext('2d')
  ctx.drawImage(img, 0, 0)

  const blob = await new Promise((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error('Conversion failed'))),
      mime,
      quality,
    )
  })

  return { blob, filename: `${baseName(file.name)}.${EXT[targetFormat]}` }
}

/** @deprecated use convertRasterImage */
export async function convertImageToWebp(file, quality = 0.85) {
  return convertRasterImage(file, 'webp', quality)
}

export async function convertImageFormat(file, { targetFormat = 'webp', scale = 2, quality = 0.85 } = {}) {
  const name = file.name.toLowerCase()
  if (name.endsWith('.svg')) {
    if (targetFormat !== 'png') {
      throw new Error('SVG can only be converted to PNG')
    }
    return convertSvgFileToPng(file, scale)
  }
  return convertRasterImage(file, targetFormat, quality)
}

export async function convertHeicFile(file, targetFormat = 'jpeg', quality = 0.92) {
  const { default: heic2any } = await import('heic2any')
  const toType = targetFormat === 'png' ? 'image/png' : 'image/jpeg'
  const result = await heic2any({
    blob: file,
    toType,
    quality,
  })
  const blob = Array.isArray(result) ? result[0] : result
  const ext = targetFormat === 'png' ? 'png' : 'jpg'
  return { blob, filename: `${baseName(file.name)}.${ext}` }
}

export async function compressImageFile(file, { maxWidthOrHeight = 1920, maxSizeMB = 2, quality = 0.8 } = {}) {
  const { default: imageCompression } = await import('browser-image-compression')
  const compressed = await imageCompression(file, {
    maxWidthOrHeight,
    maxSizeMB,
    initialQuality: quality,
    useWebWorker: true,
  })
  return { blob: compressed, filename: file.name }
}

export function isHeicFile(file) {
  const name = file.name.toLowerCase()
  return name.endsWith('.heic') || name.endsWith('.heif') || file.type === 'image/heic' || file.type === 'image/heif'
}

export function isRasterImageFile(file) {
  const name = file.name.toLowerCase()
  return /\.(png|jpe?g|webp|gif|bmp)$/i.test(name)
}

export function isSvgFile(file) {
  return file.name.toLowerCase().endsWith('.svg')
}

export function isConvertibleImageFile(file) {
  return isSvgFile(file) || isRasterImageFile(file)
}
