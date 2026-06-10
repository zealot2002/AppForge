#!/usr/bin/env node
/**
 * 管线结束后校验：DB / JSON / report / meta / last-good 必须一致且已落盘
 */

import fs from 'node:fs'
import path from 'node:path'
import { ensureDb } from './lib/db.js'
import {
  DB_PATH,
  EXPORT_PATH,
  LAST_GOOD_DIR,
  META_PATH,
  REPORT_PATH,
} from './lib/paths.js'

function fail(message) {
  console.error(`[joyjoy] pipeline verify FAILED: ${message}`)
  process.exit(1)
}

function readJson(filePath) {
  if (!fs.existsSync(filePath)) return null
  return JSON.parse(fs.readFileSync(filePath, 'utf8'))
}

function main() {
  if (!fs.existsSync(DB_PATH)) fail(`missing ${DB_PATH}`)
  if (!fs.existsSync(EXPORT_PATH)) fail(`missing ${EXPORT_PATH}`)
  if (!fs.existsSync(REPORT_PATH)) fail(`missing ${REPORT_PATH}`)
  if (!fs.existsSync(META_PATH)) fail(`missing ${META_PATH}`)

  const db = ensureDb()
  const publishedDb = db.prepare(`SELECT COUNT(*) as c FROM articles WHERE status = 'published'`).get().c
  const archivedDb = db.prepare(`SELECT COUNT(*) as c FROM articles WHERE status = 'archived'`).get().c
  db.close()

  const exportData = readJson(EXPORT_PATH)
  const exportCount = exportData?.articles?.length ?? 0
  const meta = readJson(META_PATH)
  const report = readJson(REPORT_PATH)

  if (exportCount === 0) fail('export JSON has 0 published articles')
  if (publishedDb !== exportCount) {
    fail(`DB published (${publishedDb}) != export JSON (${exportCount}) — must match for cumulative model`)
  }
  if (meta?.publishedCount !== exportCount) {
    fail(`meta.json publishedCount (${meta?.publishedCount}) != export (${exportCount})`)
  }

  const lastGoodDb = path.join(LAST_GOOD_DIR, 'articles.db')
  const lastGoodJson = path.join(LAST_GOOD_DIR, 'articles-db.json')
  if (!fs.existsSync(lastGoodDb)) fail(`missing ${lastGoodDb}`)
  if (!fs.existsSync(lastGoodJson)) fail(`missing ${lastGoodJson}`)

  const lastGoodExport = readJson(lastGoodJson)
  if ((lastGoodExport?.articles?.length ?? 0) !== exportCount) {
    fail(`last-good export (${lastGoodExport?.articles?.length}) != current export (${exportCount})`)
  }

  if (report?.funnel?.published != null && report.funnel.published !== exportCount) {
    fail(`report funnel.published (${report.funnel.published}) != export (${exportCount})`)
  }

  console.log('[joyjoy] pipeline verify OK:', {
    published: exportCount,
    archived: archivedDb,
    passRate: report?.funnel?.passRate ?? null,
    rejectedSample: report?.rejectedSample?.length ?? 0,
  })
}

main()
