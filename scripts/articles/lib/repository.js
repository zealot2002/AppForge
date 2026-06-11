import { computeHotScore, normalizeUrl } from './db.js'

function guessCategoryFromTags(tags = []) {
  const t = tags.map((x) => x.toLowerCase())
  if (t.some((x) => ['ios', 'swift', 'swiftui', 'apple'].includes(x))) return 'ios'
  if (t.some((x) => ['ai', 'llm', 'agent', 'agents', 'mcp', 'machinelearning', 'genai', 'generativeai', 'chatgpt', 'openai', 'nlp', 'deeplearning', 'rag', 'claude', 'codex', 'anthropic', 'harness', 'vibecoding', 'vibe'].includes(x))) return 'ai-agent'
  if (t.some((x) => ['career', 'productivity', 'leadership'].includes(x))) return 'career'
  if (t.some((x) => ['startup', 'indie', 'sideproject', 'freelance'].includes(x))) return 'side-hustle'
  return 'android'
}

export function upsertCandidate(db, candidate, { dryRun = false } = {}) {
  const now = new Date().toISOString()
  const urlNormalized = normalizeUrl(candidate.url)
  const existing = db
    .prepare('SELECT id, status, ai_score FROM articles WHERE url_normalized = ? OR url = ?')
    .get(urlNormalized, candidate.url)

  if (existing?.status === 'archived') {
    return { action: 'skipped_archived', id: existing.id }
  }

  if (existing?.status === 'published') {
    if (dryRun) return { action: 'would_update', id: existing.id }
    db.prepare(
      `UPDATE articles SET
        metrics_likes = ?, metrics_comments = ?, metrics_favorites = ?,
        hot_score = ?, fetched_at = ?, updated_at = ?,
        title_en = COALESCE(?, title_en),
        summary_en = COALESCE(?, summary_en)
      WHERE id = ?`,
    ).run(
      candidate.metrics_likes ?? 0,
      candidate.metrics_comments ?? 0,
      candidate.metrics_favorites ?? 0,
      computeHotScore({
        metrics_likes: candidate.metrics_likes ?? 0,
        metrics_comments: candidate.metrics_comments ?? 0,
        metrics_favorites: candidate.metrics_favorites ?? 0,
        published_at: candidate.published_at,
      }),
      new Date().toISOString(),
      new Date().toISOString(),
      candidate.title_en ?? null,
      candidate.summary_en ?? null,
      existing.id,
    )
    replaceTags(db, existing.id, candidate.tags ?? [], dryRun)
    return { action: 'skipped_published', id: existing.id }
  }

  if (existing?.status === 'pending' && existing.ai_score != null) {
    return { action: 'skipped_judged', id: existing.id }
  }

  const hotScore = computeHotScore({
    metrics_likes: candidate.metrics_likes ?? 0,
    metrics_comments: candidate.metrics_comments ?? 0,
    metrics_favorites: candidate.metrics_favorites ?? 0,
    published_at: candidate.published_at,
  })

  const category = candidate.category || guessCategoryFromTags(candidate.tags)

  if (existing) {
    if (dryRun) return { action: 'would_update', id: existing.id }
    db.prepare(
      `UPDATE articles SET
        metrics_likes = ?, metrics_comments = ?, metrics_favorites = ?,
        hot_score = ?, fetched_at = ?, updated_at = ?,
        title_en = COALESCE(?, title_en),
        summary_en = COALESCE(?, summary_en)
      WHERE id = ?`,
    ).run(
      candidate.metrics_likes ?? 0,
      candidate.metrics_comments ?? 0,
      candidate.metrics_favorites ?? 0,
      hotScore,
      now,
      now,
      candidate.title_en ?? null,
      candidate.summary_en ?? null,
      existing.id,
    )
    replaceTags(db, existing.id, candidate.tags ?? [], dryRun)
    return { action: 'updated', id: existing.id }
  }

  const id = candidate.id
  if (dryRun) return { action: 'would_insert', id }

  db.prepare(
    `INSERT INTO articles (
      id, url, url_normalized, source, category,
      title_zh, title_en, summary_zh, summary_en,
      published_at, status, curated,
      ai_score, ai_reason, hot_score,
      metrics_likes, metrics_comments, metrics_favorites,
      fetched_at, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', 'ai', NULL, NULL, ?, ?, ?, ?, ?, ?, ?)`,
  ).run(
    id,
    candidate.url,
    urlNormalized,
    candidate.source,
    category,
    candidate.title_zh || candidate.title_en || 'Untitled',
    candidate.title_en ?? null,
    candidate.summary_zh || candidate.summary_en || '',
    candidate.summary_en ?? null,
    candidate.published_at,
    hotScore,
    candidate.metrics_likes ?? 0,
    candidate.metrics_comments ?? 0,
    candidate.metrics_favorites ?? 0,
    now,
    now,
    now,
  )
  replaceTags(db, id, candidate.tags ?? [], dryRun)
  return { action: 'inserted', id }
}

function replaceTags(db, articleId, tags, dryRun) {
  if (dryRun || !tags.length) return
  db.prepare('DELETE FROM article_tags WHERE article_id = ?').run(articleId)
  const insert = db.prepare('INSERT OR IGNORE INTO article_tags (article_id, tag) VALUES (?, ?)')
  for (const tag of [...new Set(tags)]) {
    insert.run(articleId, tag)
  }
}

export function replaceArticleTags(db, articleId, tags) {
  replaceTags(db, articleId, tags, false)
}

export function listPendingArticles(db, { limit = 50 } = {}) {
  const rows = db
    .prepare(
      `SELECT * FROM articles
       WHERE status = 'pending' AND ai_score IS NULL
       ORDER BY hot_score DESC, published_at DESC
       LIMIT ?`,
    )
    .all(limit)

  const tagMap = new Map()
  if (rows.length) {
    const placeholders = rows.map(() => '?').join(', ')
    const tagRows = db
      .prepare(`SELECT article_id, tag FROM article_tags WHERE article_id IN (${placeholders})`)
      .all(...rows.map((r) => r.id))
    for (const row of tagRows) {
      if (!tagMap.has(row.article_id)) tagMap.set(row.article_id, [])
      tagMap.get(row.article_id).push(row.tag)
    }
  }

  return rows.map((row) => ({ ...row, tags: tagMap.get(row.id) ?? [] }))
}

export function applyJudgeResult(db, articleId, judgeResult, { publish, archiveReason, dryRun = false }) {
  const now = new Date().toISOString()

  if (dryRun) {
    return publish ? 'would_publish' : 'would_archive'
  }

  if (publish) {
    db.prepare(
      `UPDATE articles SET
        status = 'published',
        category = ?,
        title_zh = COALESCE(NULLIF(?, ''), title_zh),
        summary_zh = COALESCE(NULLIF(?, ''), summary_zh),
        summary_en = COALESCE(NULLIF(?, ''), summary_en),
        ai_score = ?,
        ai_reason = ?,
        updated_at = ?
      WHERE id = ?`,
    ).run(
      judgeResult.category,
      judgeResult.titleZh,
      judgeResult.summaryZh,
      judgeResult.summaryEn,
      judgeResult.score,
      judgeResult.reason,
      now,
      articleId,
    )
    replaceArticleTags(db, articleId, judgeResult.tags)
    return 'published'
  }

  db.prepare(
    `UPDATE articles SET
      status = 'archived',
      ai_score = ?,
      ai_reason = ?,
      archived_at = ?,
      archived_reason = ?,
      updated_at = ?
    WHERE id = ?`,
  ).run(judgeResult.score, judgeResult.reason, now, archiveReason, now, articleId)

  return 'archived'
}

export function touchSyncMeta(db, key, value) {
  const now = new Date().toISOString()
  db.prepare(
    `INSERT INTO sync_meta (key, value, updated_at) VALUES (?, ?, ?)
     ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`,
  ).run(key, value, now)
}
