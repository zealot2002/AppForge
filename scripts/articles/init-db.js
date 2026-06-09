#!/usr/bin/env node
/**
 * 初始化 SQLite schema（不删除、不覆盖已有 articles.db）
 */
import fs from 'node:fs'
import { DB_PATH, ensureDb } from './lib/db.js'
import { LAST_GOOD_DIR } from './lib/paths.js'

if (!fs.existsSync(DB_PATH)) {
  console.log('[joyjoy] articles db not found, will create schema only if no last-good to restore')
}

const db = ensureDb()
const published = db.prepare(`SELECT count(*) as c FROM articles WHERE status = 'published'`).get()
db.close()

console.log(`[joyjoy] articles db ready: ${DB_PATH} (published: ${published.c})`)
if (published.c === 0 && fs.existsSync(`${LAST_GOOD_DIR}/articles.db`)) {
  console.log('[joyjoy] hint: db has 0 published but last-good exists — run npm run articles:restore -- --last-good')
}
