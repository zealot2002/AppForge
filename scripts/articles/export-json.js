#!/usr/bin/env node
/**
 * 导出已发布文章 → src/data/articles-db.json（前端 build 时读取）
 */

import fs from 'node:fs'
import path from 'node:path'
import { DB_PATH, ROOT_DIR, ensureDb, loadTagsForArticles, rowToArticle } from './lib/db.js'

const OUT_PATH = path.join(ROOT_DIR, 'src/data/articles-db.json')
const META_PATH = path.join(ROOT_DIR, 'data/articles/meta.json')

function main() {
  if (!fs.existsSync(DB_PATH)) {
    if (fs.existsSync(OUT_PATH)) {
      console.log('[joyjoy] articles db missing, keeping existing export')
      return
    }
    console.log('[joyjoy] articles db missing, writing empty export')
    writeExport({ version: 1, exportedAt: new Date().toISOString(), articles: [] })
    return
  }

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
  const exportedAt = new Date().toISOString()

  if (articles.length === 0 && fs.existsSync(OUT_PATH)) {
    const existing = JSON.parse(fs.readFileSync(OUT_PATH, 'utf8'))
    if (existing.articles?.length > 0) {
      console.log(
        `[joyjoy] db has 0 published but export has ${existing.articles.length}, keeping existing export`,
      )
      db.close()
      return
    }
  }

  writeExport({ version: 1, exportedAt, articles })

  fs.mkdirSync(path.dirname(META_PATH), { recursive: true })
  fs.writeFileSync(
    META_PATH,
    JSON.stringify(
      {
        exportedAt,
        publishedCount: articles.length,
        dbPath: 'data/articles/articles.db',
      },
      null,
      2,
    ),
  )

  console.log(`[joyjoy] exported ${articles.length} articles → ${OUT_PATH}`)
}

function writeExport(payload) {
  fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true })
  fs.writeFileSync(OUT_PATH, `${JSON.stringify(payload, null, 2)}\n`)
}

main()
