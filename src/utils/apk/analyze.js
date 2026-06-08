export function analyzeZipEntries(zip) {
  const files = []
  let dexCount = 0
  let nativeLibCount = 0
  const abis = new Set()

  zip.forEach((relativePath, entry) => {
    if (entry.dir) return

    files.push({
      path: relativePath,
      size: entry.uncompressedSize ?? 0,
      compressedSize: entry.compressedSize ?? 0,
    })

    const base = relativePath.split('/').pop() ?? relativePath
    if (/^classes(\d*)?\.dex$/i.test(base)) dexCount += 1

    const libMatch = relativePath.match(/^lib\/([^/]+)\/.+\.so$/i)
    if (libMatch) {
      nativeLibCount += 1
      abis.add(libMatch[1])
    }
  })

  files.sort((a, b) => a.path.localeCompare(b.path))

  return {
    files,
    dexCount,
    nativeLibCount,
    abis: [...abis].sort(),
    hasNativeLibs: nativeLibCount > 0,
  }
}

export function groupFilesByTopLevel(files) {
  const groups = new Map()
  for (const file of files) {
    const top = file.path.includes('/') ? file.path.split('/')[0] : file.path
    if (!groups.has(top)) groups.set(top, [])
    groups.get(top).push(file)
  }
  return [...groups.entries()].sort(([a], [b]) => a.localeCompare(b))
}
