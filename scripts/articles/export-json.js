#!/usr/bin/env node
/**
 * 导出已发布文章 → src/data/articles-db.json（前端 build 时读取）
 * 严禁写入空 export。
 */

import fs from 'node:fs'
import path from 'node:path'
import { META_PATH, backupArticles, saveLastGood } from './lib/backup.js'
import { ensureDb, loadTagsForArticles, rowToArticle } from './lib/db.js'
import { resolveExportOrThrow, safeWriteExport } from './lib/guard.js'
import { DB_PATH, EXPORT_PATH } from './lib/paths.js'

function main() {
  if (!fs.existsSync(DB_PATH)) {
    const resolved = resolveExportOrThrow({ publishedRows: [], context: 'export without db' })
    if (resolved.kept) {
      console.log(`[joyjoy] articles db missing, keeping ${resolved.source}`)
      return
    }
  }

  backupArticles({ reason: 'pre-export' })

  const db = ensureDb()
  const rows = db
    .prepare(
      `SELECT * FROM articles WHERE status = 'published' ORDER BY hot_score DESC, published_at DESC`,
    )
    .all()
  const tagMap = loadTagsForArticles(
    db,
    rows.map((r) => r.id),
  )
  db.close()

  const articles = rows.map((row) => rowToArticle(row, tagMap.get(row.id) ?? []))
  const resolved = resolveExportOrThrow({ publishedRows: articles, context: 'export from db' })

  if (resolved.kept) {
    console.log(
      `[joyjoy] db has 0 published, keeping ${resolved.source} (${resolved.payload.articles.length} articles)`,
    )
    console.log('[joyjoy] hint: run npm run articles:reconcile to sync JSON → DB before next pipeline')
    return
  }

  safeWriteExport(resolved.payload, { context: 'export from db', outPath: EXPORT_PATH })

  fs.mkdirSync(path.dirname(META_PATH), { recursive: true })
  fs.writeFileSync(
    META_PATH,
    JSON.stringify(
      {
        exportedAt: resolved.payload.exportedAt,
        publishedCount: resolved.payload.articles.length,
        dbPath: 'data/articles/articles.db',
      },
      null,
      2,
    ),
  )

  saveLastGood({ reason: 'export' })
  console.log(`[joyjoy] exported ${resolved.payload.articles.length} articles → ${EXPORT_PATH}`)
}

main()
