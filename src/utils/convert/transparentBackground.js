import { baseNameFromFilename } from './image'

async function loadImageFromBlob(blob) {
  const url = URL.createObjectURL(blob)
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

function clamp255(value) {
  return Math.max(0, Math.min(255, Math.round(value)))
}

function canvasToPngBlob(canvas) {
  return new Promise((resolve, reject) => {
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('PNG encode failed'))), 'image/png')
  })
}

/**
 * 边缘优化：去除白底溢色 + 轻微羽化 Alpha，缓解锯齿与白边
 */
export async function refineCutoutEdges(blob, { featherPx = 1, defringeWhite = true } = {}) {
  if (!featherPx && !defringeWhite) return blob

  const img = await loadImageFromBlob(blob)
  const width = img.naturalWidth
  const height = img.naturalHeight

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  ctx.drawImage(img, 0, 0)
  const imageData = ctx.getImageData(0, 0, width, height)
  const { data } = imageData

  if (defringeWhite) {
    for (let i = 0; i < data.length; i += 4) {
      const alpha = data[i + 3] / 255
      if (alpha <= 0.02 || alpha >= 0.98) continue
      data[i] = clamp255((data[i] - 255 * (1 - alpha)) / alpha)
      data[i + 1] = clamp255((data[i + 1] - 255 * (1 - alpha)) / alpha)
      data[i + 2] = clamp255((data[i + 2] - 255 * (1 - alpha)) / alpha)
    }
  }

  if (featherPx > 0) {
    const alphaCanvas = document.createElement('canvas')
    alphaCanvas.width = width
    alphaCanvas.height = height
    const alphaCtx = alphaCanvas.getContext('2d')
    const alphaImage = alphaCtx.createImageData(width, height)
    for (let i = 0; i < data.length; i += 4) {
      const alpha = data[i + 3]
      alphaImage.data[i] = alpha
      alphaImage.data[i + 1] = alpha
      alphaImage.data[i + 2] = alpha
      alphaImage.data[i + 3] = 255
    }
    alphaCtx.putImageData(alphaImage, 0, 0)

    const blurred = document.createElement('canvas')
    blurred.width = width
    blurred.height = height
    const blurredCtx = blurred.getContext('2d')
    blurredCtx.filter = `blur(${featherPx}px)`
    blurredCtx.drawImage(alphaCanvas, 0, 0)
    const blurredAlpha = blurredCtx.getImageData(0, 0, width, height).data

    for (let i = 0; i < data.length; i += 4) {
      data[i + 3] = blurredAlpha[i]
    }
  }

  ctx.putImageData(imageData, 0, 0)
  return canvasToPngBlob(canvas)
}

/** 裁剪 PNG 非透明区域，去掉多余透明边距 */
export async function trimTransparentPng(blob, padding = 0) {
  const img = await loadImageFromBlob(blob)
  const width = img.naturalWidth
  const height = img.naturalHeight

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  ctx.drawImage(img, 0, 0)
  const { data } = ctx.getImageData(0, 0, width, height)

  let minX = width
  let minY = height
  let maxX = -1
  let maxY = -1

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const alpha = data[(y * width + x) * 4 + 3]
      if (alpha > 0) {
        if (x < minX) minX = x
        if (y < minY) minY = y
        if (x > maxX) maxX = x
        if (y > maxY) maxY = y
      }
    }
  }

  if (maxX < minX || maxY < minY) {
    return blob
  }

  minX = Math.max(0, minX - padding)
  minY = Math.max(0, minY - padding)
  maxX = Math.min(width - 1, maxX + padding)
  maxY = Math.min(height - 1, maxY + padding)

  const cropW = maxX - minX + 1
  const cropH = maxY - minY + 1
  if (cropW === width && cropH === height) {
    return blob
  }

  const out = document.createElement('canvas')
  out.width = cropW
  out.height = cropH
  out.getContext('2d').drawImage(canvas, minX, minY, cropW, cropH, 0, 0, cropW, cropH)

  return canvasToPngBlob(out)
}

/** 浏览器端 AI 抠图，输出透明背景 PNG */
export async function removeImageBackground(
  file,
  { onProgress, trimToContent = true, edgeSmooth = 1, defringeWhite = true } = {},
) {
  const { removeBackground } = await import('@imgly/background-removal')
  let blob = await removeBackground(file, {
    rescale: true,
    output: { format: 'image/png' },
    progress: (key, current, total) => {
      if (!onProgress) return
      const percent = total > 0 ? Math.min(100, Math.round((current / total) * 100)) : 0
      const downloadKey = /fetch|download|wasm|onnx|chunk|model|data/i.test(key)
      onProgress({
        key,
        current,
        total,
        percent,
        phase: downloadKey || (total > 0 && percent < 100) ? 'download' : 'process',
      })
    },
  })

  if (edgeSmooth > 0 || defringeWhite) {
    blob = await refineCutoutEdges(blob, { featherPx: edgeSmooth, defringeWhite })
  }

  if (trimToContent) {
    blob = await trimTransparentPng(blob)
  }

  return { blob, filename: `${baseNameFromFilename(file.name)}.png` }
}
