import fs from 'node:fs'
import path from 'node:path'
import { getSafetyExportFallback } from './backup.js'
import { EXPORT_PATH } from './paths.js'

export class DestructiveOperationError extends Error {
  constructor(message) {
    super(message)
    this.name = 'DestructiveOperationError'
  }
}

const FORBIDDEN_SQL = [
  /\bdelete\s+from\s+articles\b/i,
  /\bdrop\s+table\s+articles\b/i,
  /\btruncate\s+table\s+articles\b/i,
  /\bdelete\s+from\s+article_tags\b(?!.*\bwhere\b)/i,
]

export function assertSafeSql(sql) {
  const text = String(sql)
  for (const pattern of FORBIDDEN_SQL) {
    if (pattern.test(text)) {
      throw new DestructiveOperationError(`[joyjoy] FORBIDDEN SQL blocked: ${text.slice(0, 120)}`)
    }
  }
}

export function countPublishedInExport(payload) {
  return payload?.articles?.length ?? 0
}

export function assertNonEmptyExport(payload, context) {
  if (countPublishedInExport(payload) === 0) {
    throw new DestructiveOperationError(
      `[joyjoy] FORBIDDEN: empty export blocked (${context}). Run: npm run articles:restore -- --last-good`,
    )
  }
}

export function assertExportNotShrinking(nextCount, context = 'export') {
  const fallback = getSafetyExportFallback()
  const prevCount = fallback?.payload?.articles?.length ?? 0
  if (prevCount > 0 && nextCount < prevCount) {
    throw new DestructiveOperationError(
      `[joyjoy] FORBIDDEN: ${context} would shrink published ${prevCount} → ${nextCount}. ` +
        'Cumulative model requires DB reconcile before export. Run: npm run articles:reconcile',
    )
  }
}

export function safeWriteExport(payload, { context = 'export', outPath = EXPORT_PATH } = {}) {
  assertNonEmptyExport(payload, context)
  assertExportNotShrinking(countPublishedInExport(payload), context)
  fs.mkdirSync(path.dirname(outPath), { recursive: true })
  fs.writeFileSync(outPath, `${JSON.stringify(payload, null, 2)}\n`)
}

export function resolveExportOrThrow({ publishedRows, context = 'export' }) {
  if (publishedRows.length > 0) {
    return {
      payload: {
        version: 1,
        exportedAt: new Date().toISOString(),
        articles: publishedRows,
      },
      source: 'db',
    }
  }

  const fallback = getSafetyExportFallback()
  if (fallback) {
    return { payload: fallback.payload, source: fallback.source, kept: true }
  }

  throw new DestructiveOperationError(
    `[joyjoy] FORBIDDEN: ${context} would produce 0 articles and no fallback exists. Restore backup first.`,
  )
}

export function assertRestoreSafe(sourceDir) {
  const backupExport = path.join(sourceDir, 'articles-db.json')
  const current = fs.existsSync(EXPORT_PATH)
    ? JSON.parse(fs.readFileSync(EXPORT_PATH, 'utf8'))
    : null
  const backup = fs.existsSync(backupExport) ? JSON.parse(fs.readFileSync(backupExport, 'utf8')) : null

  const currentCount = current?.articles?.length ?? 0
  const backupCount = backup?.articles?.length ?? 0

  if (backupCount === 0 && currentCount > 0) {
    throw new DestructiveOperationError(
      `[joyjoy] FORBIDDEN: refuse to restore empty backup over ${currentCount} existing articles`,
    )
  }
}

export function createGuardedDb(rawDb) {
  const guardedExec = rawDb.exec.bind(rawDb)
  rawDb.exec = (sql) => {
    assertSafeSql(sql)
    return guardedExec(sql)
  }

  const guardedPrepare = rawDb.prepare.bind(rawDb)
  rawDb.prepare = (sql) => {
    assertSafeSql(sql)
    return guardedPrepare(sql)
  }

  return rawDb
}
