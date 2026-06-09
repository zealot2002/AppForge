import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { DatabaseSync } from 'node:sqlite'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
export const ROOT_DIR = path.resolve(__dirname, '../../..')
export const DB_PATH = path.join(ROOT_DIR, 'data/articles/articles.db')
export const SCHEMA_PATH = path.join(ROOT_DIR, 'scripts/articles/schema.sql')

export function normalizeUrl(url) {
  try {
    const u = new URL(url.trim())
    u.hash = ''
    if (u.pathname.endsWith('/') && u.pathname.length > 1) {
      u.pathname = u.pathname.slice(0, -1)
    }
    return u.toString()
  } catch {
    return url.trim()
  }
}

export function openDb({ readonly = false } = {}) {
  fs.mkdirSync(path.dirname(DB_PATH), { recursive: true })
  return new DatabaseSync(DB_PATH, readonly ? { readOnly: true } : {})
}

export function initSchema(db) {
  const schema = fs.readFileSync(SCHEMA_PATH, 'utf8')
  db.exec(schema)
}

export function ensureDb() {
  const db = openDb()
  initSchema(db)
  return db
}

export function computeHotScore({ metrics_likes = 0, metrics_comments = 0, metrics_favorites = 0, published_at }) {
  const base = metrics_likes + metrics_comments * 3 + metrics_favorites * 2
  if (!published_at) return base
  const ageDays = (Date.now() - new Date(published_at).getTime()) / 86400000
  const decay = ageDays <= 7 ? 1.2 : ageDays <= 30 ? 1 : Math.max(0.5, 1 - (ageDays - 30) / 90)
  return Math.round(base * decay * 10) / 10
}

export function rowToArticle(row, tags = []) {
  return {
    id: row.id,
    url: row.url,
    source: row.source,
    category: row.category,
    tags,
    title: { zh: row.title_zh, en: row.title_en || row.title_zh },
    summary: { zh: row.summary_zh, en: row.summary_en || row.summary_zh },
    publishedAt: row.published_at,
    date: row.published_at.slice(0, 10),
    status: row.status,
    curated: row.curated,
    aiScore: row.ai_score,
    aiReason: row.ai_reason,
    hotScore: row.hot_score,
    metrics: {
      stars: row.metrics_likes,
      comments: row.metrics_comments,
      favorites: row.metrics_favorites,
    },
    archivedAt: row.archived_at,
    archivedReason: row.archived_reason,
  }
}

export function loadTagsForArticles(db, ids) {
  if (!ids.length) return new Map()
  const placeholders = ids.map(() => '?').join(', ')
  const rows = db
    .prepare(`SELECT article_id, tag FROM article_tags WHERE article_id IN (${placeholders}) ORDER BY tag`)
    .all(...ids)
  const map = new Map(ids.map((id) => [id, []]))
  for (const row of rows) {
    map.get(row.article_id).push(row.tag)
  }
  return map
}
