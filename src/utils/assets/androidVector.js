const ANDROID_NS = 'http://schemas.android.com/apk/res/android'

function attr(el, name) {
  return (
    el.getAttributeNS(ANDROID_NS, name) ||
    el.getAttribute(`android:${name}`) ||
    el.getAttribute(name) ||
    ''
  )
}

function stripUnit(value) {
  return String(value).replace(/dp$|sp$|px$/, '')
}

function escapeAttr(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
}

function resolveColor(value) {
  if (!value) return 'none'
  if (value.startsWith('@') || value.startsWith('?')) return '#9ca3af'
  return value
}

function tagName(el) {
  const raw = el.localName || el.tagName || ''
  return raw.includes(':') ? raw.split(':').pop() : raw
}

function convertElement(el) {
  const tag = tagName(el)
  if (tag === 'path') {
    const d = attr(el, 'pathData')
    if (!d) return ''
    const parts = [`d="${escapeAttr(d)}"`]
    const fill = attr(el, 'fillColor')
    const stroke = attr(el, 'strokeColor')
    if (fill) parts.push(`fill="${resolveColor(fill)}"`)
    else if (!stroke) parts.push('fill="#000000"')
    if (stroke) parts.push(`stroke="${resolveColor(stroke)}"`)
    const strokeWidth = attr(el, 'strokeWidth')
    if (strokeWidth) parts.push(`stroke-width="${stripUnit(strokeWidth)}"`)
    const lineCap = attr(el, 'strokeLineCap')
    if (lineCap) parts.push(`stroke-linecap="${lineCap.toLowerCase()}"`)
    const lineJoin = attr(el, 'strokeLineJoin')
    if (lineJoin) parts.push(`stroke-linejoin="${lineJoin.toLowerCase()}"`)
    const fillAlpha = attr(el, 'fillAlpha')
    if (fillAlpha) parts.push(`fill-opacity="${fillAlpha}"`)
    const strokeAlpha = attr(el, 'strokeAlpha')
    if (strokeAlpha) parts.push(`stroke-opacity="${strokeAlpha}"`)
    return `<path ${parts.join(' ')}/>`
  }

  if (tag === 'group') {
    const transforms = []
    const rot = attr(el, 'rotation')
    const px = stripUnit(attr(el, 'pivotX') || '0')
    const py = stripUnit(attr(el, 'pivotY') || '0')
    const tx = stripUnit(attr(el, 'translateX') || '0')
    const ty = stripUnit(attr(el, 'translateY') || '0')
    const sx = attr(el, 'scaleX') || '1'
    const sy = attr(el, 'scaleY') || '1'
    if (rot) transforms.push(`rotate(${rot} ${px} ${py})`)
    if (tx !== '0' || ty !== '0') transforms.push(`translate(${tx} ${ty})`)
    if (sx !== '1' || sy !== '1') transforms.push(`scale(${sx} ${sy})`)
    const inner = Array.from(el.children).map(convertElement).join('')
    return `<g${transforms.length ? ` transform="${transforms.join(' ')}"` : ''}>${inner}</g>`
  }

  if (tag === 'clip-path') {
    return Array.from(el.children).map(convertElement).join('')
  }

  return Array.from(el.children).map(convertElement).join('')
}

function findVectorRoot(doc) {
  const rootTag = tagName(doc.documentElement)
  if (rootTag === 'vector') return doc.documentElement
  return null
}

/** 是否为 Android Vector Drawable（根节点必须是 vector，排除 layout/shape/selector 等） */
export function isAndroidVectorDrawable(xmlText) {
  try {
    const doc = new DOMParser().parseFromString(xmlText, 'text/xml')
    if (doc.querySelector('parsererror')) return false
    return Boolean(findVectorRoot(doc))
  } catch {
    return false
  }
}

/** Android Vector Drawable → SVG 字符串（浏览器预览用） */
export function androidVectorToSvg(xmlText) {
  const doc = new DOMParser().parseFromString(xmlText, 'text/xml')
  const vector = findVectorRoot(doc)
  if (!vector) throw new Error('Not an Android vector drawable')

  const vw = stripUnit(attr(vector, 'viewportWidth') || '24')
  const vh = stripUnit(attr(vector, 'viewportHeight') || '24')
  const width = stripUnit(attr(vector, 'width') || vw)
  const height = stripUnit(attr(vector, 'height') || vh)
  const body = Array.from(vector.children).map(convertElement).join('')

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${vw} ${vh}" width="${width}" height="${height}">${body}</svg>`
}

export function androidVectorToSvgBlobUrl(xmlText) {
  const svg = androidVectorToSvg(xmlText)
  const blob = new Blob([svg], { type: 'image/svg+xml' })
  return URL.createObjectURL(blob)
}

export function androidVectorToSvgDataUrl(xmlText) {
  const svg = androidVectorToSvg(xmlText)
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
}

/** 解析 vector 条目对应的 XML 文本 */
export async function resolveVectorXml(entry, contentCache) {
  const cacheKey = entry.name + entry.path
  const cached = contentCache?.[cacheKey]
  if (entry.vectorXml) return entry.vectorXml
  if (typeof cached === 'string') return cached
  if (entry.presetUrl) {
    const res = await fetch(entry.presetUrl)
    if (res.ok) return res.text()
  }
  const file = await (async () => {
    const source = entry.webkitFile || entry.handle
    if (!source) return null
    if (source instanceof File) return source
    if (typeof source.getFile === 'function') return source.getFile()
    return null
  })()
  if (!file) return null
  return file.text()
}

/** 从 res/drawable* 下的 xml 文件识别 Vector Drawable（非 vector 根节点一律忽略） */
export async function tryParseVectorDrawable(name, relativePath, fileSource) {
  if (!name.toLowerCase().endsWith('.xml')) return null
  if (!isAndroidDrawablePath(relativePath)) return null

  const file =
    fileSource instanceof File
      ? fileSource
      : typeof fileSource?.getFile === 'function'
        ? await fileSource.getFile()
        : null
  if (!file) return null

  const text = await file.text()
  if (!isAndroidVectorDrawable(text)) return null

  return { type: 'vector', vectorXml: text }
}

/** res/drawable* 目录下的 xml */
export function isAndroidDrawablePath(relativePath) {
  return /(?:^|\/)res\/drawable[^/]*\//i.test(normalizeDrawablePath(relativePath))
}

function normalizeDrawablePath(path) {
  const normalized = path.replace(/\\/g, '/')
  return normalized.startsWith('/') ? normalized : `/${normalized}`
}
