const RES_XML_TYPE = 3
const RES_STRING_POOL_TYPE = 1
const RES_XML_START_ELEMENT_TYPE = 258

function readLength8(view, offset) {
  const first = view.getUint8(offset)
  if ((first & 0x80) === 0) return [first, 1]
  const second = view.getUint8(offset + 1)
  return [((first & 0x7f) << 7) | (second & 0x7f), 2]
}

function readLength16(view, offset) {
  const first = view.getUint16(offset, true)
  if ((first & 0x8000) === 0) return [first, 2]
  const second = view.getUint16(offset + 2, true)
  return [((first & 0x7fff) << 16) | second, 4]
}

function readUtf8String(view, offset) {
  const [, firstLenBytes] = readLength8(view, offset)
  const [utf8Len, secondLenBytes] = readLength8(view, offset + firstLenBytes)
  const start = offset + firstLenBytes + secondLenBytes
  const bytes = new Uint8Array(view.buffer, view.byteOffset + start, utf8Len)
  return new TextDecoder('utf-8').decode(bytes)
}

function readUtf16String(view, offset) {
  const [len, lenBytes] = readLength16(view, offset)
  const start = offset + lenBytes
  let out = ''
  for (let i = 0; i < len; i++) {
    out += String.fromCharCode(view.getUint16(start + i * 2, true))
  }
  return out
}

function parseStringPool(view, chunkOffset) {
  const stringCount = view.getUint32(chunkOffset + 8, true)
  const flags = view.getUint32(chunkOffset + 16, true)
  const stringsStart = view.getUint32(chunkOffset + 20, true)
  const headerSize = view.getUint16(chunkOffset + 2, true)
  const isUtf8 = (flags & 256) !== 0
  const offsets = []
  const strings = []

  for (let i = 0; i < stringCount; i++) {
    offsets.push(view.getUint32(chunkOffset + headerSize + i * 4, true))
  }

  const stringDataOffset = chunkOffset + stringsStart
  for (let i = 0; i < stringCount; i++) {
    try {
      const offset = stringDataOffset + offsets[i]
      strings.push(isUtf8 ? readUtf8String(view, offset) : readUtf16String(view, offset))
    } catch {
      strings.push('')
    }
  }
  return strings
}

function getString(strings, idx) {
  if (idx === 0xffffffff || idx == null) return ''
  return strings[idx] ?? ''
}

function parseAttributeValue(strings, rawValueIdx, valueType, valueData) {
  if (rawValueIdx !== 0xffffffff) {
    return getString(strings, rawValueIdx)
  }
  switch (valueType) {
    case 3:
      return getString(strings, valueData)
    case 16:
    case 17:
      return valueData
    case 18:
      return valueData !== 0
    default:
      return valueType === 1 ? `@0x${valueData.toString(16)}` : valueData
  }
}

function parseStartElement(view, cursor, headerSize, strings) {
  const tagNameIdx = view.getUint32(cursor + 20, true)
  const tagName = getString(strings, tagNameIdx)
  const attrStart = view.getUint16(cursor + 24, true)
  const attrSize = view.getUint16(cursor + 26, true) || 20
  const attrCount = view.getUint16(cursor + 28, true)
  const attrs = {}
  let attrCursor = cursor + headerSize + attrStart

  for (let i = 0; i < attrCount; i++) {
    if (attrCursor + 20 > view.byteLength) break
    const nameIdx = view.getUint32(attrCursor + 4, true)
    const rawValueIdx = view.getUint32(attrCursor + 8, true)
    const valueType = view.getUint8(attrCursor + 15)
    const valueData = view.getUint32(attrCursor + 16, true)
    const attrName = getString(strings, nameIdx)
    if (attrName) {
      attrs[attrName] = parseAttributeValue(strings, rawValueIdx, valueType, valueData)
    }
    attrCursor += attrSize
  }

  return { tagName, attrs }
}

function attrString(attrs, key) {
  const val = attrs[key]
  if (val == null || val === '') return ''
  return String(val)
}

function attrNumber(attrs, key) {
  const val = attrs[key]
  if (typeof val === 'number') return val
  const n = parseInt(String(val), 10)
  return Number.isNaN(n) ? null : n
}

export function parseManifestXml(data) {
  const view = new DataView(data.buffer, data.byteOffset, data.byteLength)
  if (view.getUint16(0, true) !== RES_XML_TYPE) {
    throw new Error('Not a valid Android binary XML')
  }

  const result = {
    package: '',
    versionName: '',
    versionCode: 0,
    minSdkVersion: null,
    targetSdkVersion: null,
    usesPermissions: [],
    permissions: [],
    activities: [],
    services: [],
    receivers: [],
    providers: [],
  }

  let strings = []
  let cursor = view.getUint16(2, true)

  while (cursor + 8 <= view.byteLength) {
    const chunkType = view.getUint16(cursor, true)
    const headerSize = view.getUint16(cursor + 2, true)
    const chunkSize = view.getUint32(cursor + 4, true)
    if (chunkSize <= 0 || cursor + chunkSize > view.byteLength) break

    if (chunkType === RES_STRING_POOL_TYPE) {
      strings = parseStringPool(view, cursor)
    } else if (chunkType === RES_XML_START_ELEMENT_TYPE && strings.length > 0) {
      const { tagName, attrs } = parseStartElement(view, cursor, headerSize, strings)

      if (tagName === 'manifest') {
        result.package = attrString(attrs, 'package') || result.package
        result.versionName = attrString(attrs, 'versionName') || result.versionName
        const versionCode = attrNumber(attrs, 'versionCode')
        if (versionCode != null) result.versionCode = versionCode
      }

      if (tagName === 'uses-sdk') {
        const minSdk = attrNumber(attrs, 'minSdkVersion')
        const targetSdk = attrNumber(attrs, 'targetSdkVersion')
        if (minSdk != null) result.minSdkVersion = minSdk
        if (targetSdk != null) result.targetSdkVersion = targetSdk
      }

      if (tagName === 'uses-permission' || tagName === 'uses-permission-sdk-23') {
        const name = attrString(attrs, 'name')
        if (name && !result.usesPermissions.includes(name)) {
          result.usesPermissions.push(name)
        }
      }

      if (tagName === 'permission') {
        const name = attrString(attrs, 'name')
        if (name && !result.permissions.includes(name)) {
          result.permissions.push(name)
        }
      }

      if (tagName === 'activity') {
        const name = attrString(attrs, 'name')
        if (name) result.activities.push({ name, exported: attrs.exported ?? null })
      }

      if (tagName === 'service') {
        const name = attrString(attrs, 'name')
        if (name) result.services.push({ name, exported: attrs.exported ?? null })
      }

      if (tagName === 'receiver') {
        const name = attrString(attrs, 'name')
        if (name) result.receivers.push({ name, exported: attrs.exported ?? null })
      }

      if (tagName === 'provider') {
        const name = attrString(attrs, 'name')
        if (name) result.providers.push({ name, exported: attrs.exported ?? null })
      }
    }

    cursor += chunkSize
  }

  return result
}
