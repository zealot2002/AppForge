#!/usr/bin/env node
/**
 * 把 export JSON 里已发布、但 DB 里缺失的条目补回 SQLite（累加模型，防止 JSON/DB 分叉）
 *
 * 用法：node scripts/articles/reconcile-db-from-export.js
 */

import fs from 'node:fs'
import { backupArticles } from './lib/backup.js'
import { ensureDb, normalizeUrl } from './lib/db.js'
import { EXPORT_PATH, LAST_GOOD_DIR } from './lib/paths.js'
import { replaceArticleTags } from './lib/repository.js'

function readExport(filePath) {
  if (!fs.existsSync(filePath)) return null
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf8'))
  } catch {
    return null
  }
}

function collectExportArticles() {
  const byId = new Map()
  for (const filePath of [
    EXPORT_PATH,
    `${LAST_GOOD_DIR}/articles-db.json`,
  ]) {
    const data = readExport(filePath)
    for (const article of data?.articles ?? []) {
      if (article?.id) byId.set(article.id, article)
    }
  }
  return [...byId.values()]
}

function main() {
  const exportArticles = collectExportArticles()
  if (!exportArticles.length) {
    console.log('[joyjoy] reconcile skipped: no export articles found')
    return
  }

  backupArticles({ reason: 'pre-reconcile' })
  const db = ensureDb()
  const now = new Date().toISOString()
  let inserted = 0
  let updated = 0
  let skipped = 0

  const getRow = db.prepare(
    `SELECT id, status FROM articles WHERE id = ? OR url_normalized = ? OR url = ?`,
  )
  const insertPublished = db.prepare(
    `INSERT INTO articles (
      id, url, url_normalized, source, category,
      title_zh, title_en, summary_zh, summary_en,
      published_at, status, curated,
      ai_score, ai_reason, hot_score,
      metrics_likes, metrics_comments, metrics_favorites,
      fetched_at, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'published', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  )
  const updatePublished = db.prepare(
    `UPDATE articles SET
      status = 'published',
      category = ?,
      title_zh = ?, title_en = ?, summary_zh = ?, summary_en = ?,
      ai_score = ?, ai_reason = ?,
      hot_score = ?,
      archived_at = NULL, archived_reason = NULL,
      updated_at = ?
    WHERE id = ?`,
  )

  for (const article of exportArticles) {
    const urlNormalized = normalizeUrl(article.url)
    const existing = getRow.get(article.id, urlNormalized, article.url)

    if (existing?.status === 'published') {
      skipped += 1
      continue
    }

    if (existing?.status === 'archived') {
      console.log(`[joyjoy] reconcile skip archived: ${article.id}`)
      skipped += 1
      continue
    }

    const publishedAt = article.publishedAt || `${article.date}T12:00:00.000Z`
    const hotScore = article.hotScore ?? 0
    const metrics = article.metrics ?? {}

    if (existing) {
      updatePublished.run(
        article.category,
        article.title?.zh ?? article.title?.en ?? 'Untitled',
        article.title?.en ?? null,
        article.summary?.zh ?? '',
        article.summary?.en ?? null,
        article.aiScore ?? null,
        article.aiReason ?? null,
        hotScore,
        now,
        existing.id,
      )
      replaceArticleTags(db, existing.id, article.tags ?? [])
      updated += 1
      console.log(`[joyjoy] reconcile updated pending→published: ${article.id}`)
      continue
    }

    insertPublished.run(
      article.id,
      article.url,
      urlNormalized,
      article.source,
      article.category,
      article.title?.zh ?? article.title?.en ?? 'Untitled',
      article.title?.en ?? null,
      article.summary?.zh ?? '',
      article.summary?.en ?? null,
      publishedAt,
      article.curated ?? 'ai',
      article.aiScore ?? null,
      article.aiReason ?? null,
      hotScore,
      metrics.stars ?? 0,
      metrics.comments ?? 0,
      metrics.favorites ?? 0,
      now,
      now,
      now,
    )
    replaceArticleTags(db, article.id, article.tags ?? [])
    inserted += 1
    console.log(`[joyjoy] reconcile inserted published: ${article.id}`)
  }

  const published = db.prepare(`SELECT COUNT(*) as c FROM articles WHERE status = 'published'`).get().c
  db.close()

  console.log('[joyjoy] reconcile done:', { inserted, updated, skipped, publishedInDb: published })
}

main()
