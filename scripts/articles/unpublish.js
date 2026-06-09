#!/usr/bin/env node
/**
 * 下架文章：将 status 设为 archived，前端 export 时不再包含
 *
 * 用法：
 *   node scripts/articles/unpublish.js --id <article-id> [--reason "标题党"]
 *   node scripts/articles/unpublish.js --url <url> [--reason "..."]
 *   node scripts/articles/unpublish.js --list-archived
 */

import { ensureDb, normalizeUrl } from './lib/db.js'

function parseArgs(argv) {
  const args = { id: null, url: null, reason: 'manual unpublish', listArchived: false }
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i]
    if (arg === '--id') args.id = argv[++i]
    else if (arg === '--url') args.url = argv[++i]
    else if (arg === '--reason') args.reason = argv[++i]
    else if (arg === '--list-archived') args.listArchived = true
    else if (arg === '--help' || arg === '-h') args.help = true
  }
  return args
}

function printHelp() {
  console.log(`Usage:
  node scripts/articles/unpublish.js --id <id> [--reason "..."]
  node scripts/articles/unpublish.js --url <url> [--reason "..."]
  node scripts/articles/unpublish.js --list-archived
`)
}

function listArchived(db) {
  const rows = db
    .prepare(
      `SELECT id, title_zh, url, archived_at, archived_reason
       FROM articles WHERE status = 'archived'
       ORDER BY archived_at DESC`,
    )
    .all()
  if (!rows.length) {
    console.log('[joyjoy] no archived articles')
    return
  }
  for (const row of rows) {
    console.log(`- ${row.id}\t${row.archived_at}\t${row.title_zh}\n  ${row.url}`)
    if (row.archived_reason) console.log(`  reason: ${row.archived_reason}`)
  }
}

function main() {
  const args = parseArgs(process.argv.slice(2))
  if (args.help) {
    printHelp()
    process.exit(0)
  }

  const db = ensureDb()

  if (args.listArchived) {
    listArchived(db)
    db.close()
    return
  }

  if (!args.id && !args.url) {
    printHelp()
    process.exit(1)
  }

  const now = new Date().toISOString()
  let row

  if (args.id) {
    row = db.prepare('SELECT id, title_zh, status FROM articles WHERE id = ?').get(args.id)
  } else {
    const normalized = normalizeUrl(args.url)
    row = db
      .prepare('SELECT id, title_zh, status FROM articles WHERE url = ? OR url_normalized = ?')
      .get(args.url, normalized)
  }

  if (!row) {
    console.error('[joyjoy] article not found')
    db.close()
    process.exit(1)
  }

  if (row.status === 'archived') {
    console.log(`[joyjoy] already archived: ${row.id} — ${row.title_zh}`)
    db.close()
    return
  }

  db.prepare(
    `UPDATE articles
     SET status = 'archived', archived_at = ?, archived_reason = ?, updated_at = ?
     WHERE id = ?`,
  ).run(now, args.reason, now, row.id)

  console.log(`[joyjoy] archived: ${row.id} — ${row.title_zh}`)
  console.log(`[joyjoy] reason: ${args.reason}`)
  db.close()
}

main()
