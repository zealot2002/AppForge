import fs from 'node:fs'
import path from 'node:path'
import {
  BACKUP_DIR,
  DB_PATH,
  EXPORT_PATH,
  LAST_GOOD_DIR,
  META_PATH,
} from './paths.js'

const ARTIFACTS = [
  { key: 'db', src: DB_PATH, name: 'articles.db' },
  { key: 'export', src: EXPORT_PATH, name: 'articles-db.json' },
  { key: 'meta', src: META_PATH, name: 'meta.json' },
]

function timestamp() {
  return new Date().toISOString().replace(/[:.]/g, '-')
}

function copyIfExists(src, dest) {
  if (!fs.existsSync(src)) return false
  fs.mkdirSync(path.dirname(dest), { recursive: true })
  fs.copyFileSync(src, dest)
  return true
}

function readJsonIfExists(filePath) {
  if (!fs.existsSync(filePath)) return null
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf8'))
  } catch {
    return null
  }
}

export function restoreDbFromLastGoodIfMissing() {
  const lastGoodDb = path.join(LAST_GOOD_DIR, 'articles.db')
  if (fs.existsSync(DB_PATH) || !fs.existsSync(lastGoodDb)) return false

  fs.mkdirSync(path.dirname(DB_PATH), { recursive: true })
  fs.copyFileSync(lastGoodDb, DB_PATH)
  console.log('[joyjoy] db missing → restored from last-good/articles.db')
  return true
}

export function listBackups() {
  if (!fs.existsSync(BACKUP_DIR)) return []
  return fs
    .readdirSync(BACKUP_DIR, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => {
      const dir = path.join(BACKUP_DIR, entry.name)
      const manifest = readJsonIfExists(path.join(dir, 'manifest.json'))
      return { id: entry.name, dir, manifest }
    })
    .sort((a, b) => b.id.localeCompare(a.id))
}

export function backupArticles({ reason = 'manual', keep = 30 } = {}) {
  const id = timestamp()
  const dir = path.join(BACKUP_DIR, id)
  fs.mkdirSync(dir, { recursive: true })

  const copied = []
  for (const artifact of ARTIFACTS) {
    if (copyIfExists(artifact.src, path.join(dir, artifact.name))) {
      copied.push(artifact.key)
    }
  }

  const exportData = readJsonIfExists(path.join(dir, 'articles-db.json'))
  const manifest = {
    id,
    reason,
    createdAt: new Date().toISOString(),
    copied,
    publishedCount: exportData?.articles?.length ?? null,
  }
  fs.writeFileSync(path.join(dir, 'manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`)

  pruneBackups({ keep })
  console.log(`[joyjoy] backup saved: ${dir} (${copied.join(', ') || 'empty'})`)
  return { id, dir, manifest }
}

export function pruneBackups({ keep = 30 } = {}) {
  const backups = listBackups()
  for (const backup of backups.slice(keep)) {
    fs.rmSync(backup.dir, { recursive: true, force: true })
  }
}

export function saveLastGood({ reason = 'export' } = {}) {
  const exportData = readJsonIfExists(EXPORT_PATH)
  const count = exportData?.articles?.length ?? 0
  if (count === 0) {
    console.log('[joyjoy] skip last-good: export is empty')
    return false
  }

  fs.mkdirSync(LAST_GOOD_DIR, { recursive: true })
  for (const artifact of ARTIFACTS) {
    copyIfExists(artifact.src, path.join(LAST_GOOD_DIR, artifact.name))
  }

  const manifest = {
    reason,
    savedAt: new Date().toISOString(),
    publishedCount: count,
  }
  fs.writeFileSync(path.join(LAST_GOOD_DIR, 'manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`)
  console.log(`[joyjoy] last-good snapshot saved (${count} articles)`)
  return true
}

export function loadLastGoodExport() {
  return readJsonIfExists(path.join(LAST_GOOD_DIR, 'articles-db.json'))
}

function restoreFromDir(dir, { label }) {
  if (!fs.existsSync(dir)) {
    throw new Error(`${label} not found: ${dir}`)
  }

  const restored = []
  for (const artifact of ARTIFACTS) {
    const src = path.join(dir, artifact.name)
    if (copyIfExists(src, artifact.src)) restored.push(artifact.key)
  }

  console.log(`[joyjoy] restored from ${label}: ${restored.join(', ')}`)
  return restored
}

export function restoreBackup({ id, latest = false, lastGood = false, assertRestoreSafe }) {
  let dir
  let label

  if (lastGood) {
    dir = LAST_GOOD_DIR
    label = 'last-good'
  } else if (latest) {
    const backups = listBackups()
    if (!backups.length) throw new Error('no backups found')
    dir = backups[0].dir
    label = `backup ${backups[0].id}`
  } else {
    if (!id) throw new Error('backup id required')
    dir = path.join(BACKUP_DIR, id)
    label = `backup ${id}`
  }

  if (assertRestoreSafe) assertRestoreSafe(dir)
  return restoreFromDir(dir, { label })
}

export function getSafetyExportFallback() {
  const current = readJsonIfExists(EXPORT_PATH)
  if (current?.articles?.length > 0) return { source: 'current-export', payload: current }

  const lastGood = loadLastGoodExport()
  if (lastGood?.articles?.length > 0) return { source: 'last-good', payload: lastGood }

  return null
}

export { EXPORT_PATH, META_PATH, BACKUP_DIR, LAST_GOOD_DIR }
