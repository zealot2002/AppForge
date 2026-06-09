#!/usr/bin/env node
/**
 * 导出筛选报告 → src/data/articles-report.json（前端透明 log）
 */

import fs from 'node:fs'
import path from 'node:path'
import { loadConfig } from './lib/config.js'
import { ensureDb } from './lib/db.js'
import { loadPipelineRun, clearPipelineRun } from './lib/report-buffer.js'
import { EXPORT_PATH, REPORT_HISTORY_PATH, REPORT_PATH } from './lib/paths.js'
import { buildStrategyPublic } from './lib/strategy.js'

const REJECTED_SAMPLE_LIMIT = 12
const HISTORY_LIMIT = 3

function pickTitle(row) {
  return row.title_zh || row.title_en || row.id
}

function getMeta(db, key) {
  const row = db.prepare('SELECT value FROM sync_meta WHERE key = ?').get(key)
  return row?.value ?? null
}

function metaNumber(db, key) {
  const raw = getMeta(db, key)
  if (raw == null || raw === '') return null
  const n = Number(raw)
  return Number.isFinite(n) ? n : null
}

function buildPublishedFromDb(db) {
  const rows = db
    .prepare(
      `SELECT id, title_zh, title_en, source, category, ai_score, ai_reason
       FROM articles WHERE status = 'published'
       ORDER BY hot_score DESC`,
    )
    .all()
  if (rows.length > 0) {
    return rows.map((row) => ({
      id: row.id,
      title: pickTitle(row),
      score: row.ai_score,
      reason: row.ai_reason,
      source: row.source,
      category: row.category,
    }))
  }

  if (fs.existsSync(EXPORT_PATH)) {
    const data = JSON.parse(fs.readFileSync(EXPORT_PATH, 'utf8'))
    return (data.articles ?? []).map((a) => ({
      id: a.id,
      title: a.title?.zh || a.title?.en || a.id,
      score: a.aiScore,
      reason: a.aiReason,
      source: a.source,
      category: a.category,
    }))
  }

  return []
}

function buildRejectedFromDb(db, { sinceIso = null, limit = REJECTED_SAMPLE_LIMIT } = {}) {
  const rows = sinceIso
    ? db
        .prepare(
          `SELECT id, title_zh, title_en, source, ai_score, archived_reason, ai_reason, url
           FROM articles WHERE status = 'archived' AND archived_at >= ?
           ORDER BY COALESCE(ai_score, 999) ASC, archived_at DESC
           LIMIT ?`,
        )
        .all(sinceIso, limit)
    : db
        .prepare(
          `SELECT id, title_zh, title_en, source, ai_score, archived_reason, ai_reason, url
           FROM articles WHERE status = 'archived'
           ORDER BY archived_at DESC, COALESCE(ai_score, 999) ASC
           LIMIT ?`,
        )
        .all(limit)

  return rows.map((row) => ({
    id: row.id,
    title: pickTitle(row),
    score: row.ai_score ?? 0,
    reason: row.archived_reason || row.ai_reason || '',
    source: row.source,
    url: row.url,
    method: row.archived_reason?.includes('黑名单') ? 'hard-filter' : 'llm',
  }))
}

function countRejected(db, { sinceIso = null } = {}) {
  if (sinceIso) {
    return db
      .prepare(`SELECT COUNT(*) as c FROM articles WHERE status = 'archived' AND archived_at >= ?`)
      .get(sinceIso).c
  }
  return db.prepare(`SELECT COUNT(*) as c FROM articles WHERE status = 'archived'`).get().c
}

function buildFunnel({ run, db }) {
  const events = run.judge?.events ?? []
  const judgeStats = run.judge?.stats ?? {}
  const hardFiltered = events.filter((e) => e.type === 'hard-filter').length

  const candidates =
    run.sync?.candidatesTotal ?? metaNumber(db, 'last_collect_count')

  const eventPublished = events.filter((e) => e.type === 'published').length
  const eventRejected = events.filter((e) => e.type === 'archived' || e.type === 'hard-filter').length

  const runPublished =
    judgeStats.published != null
      ? judgeStats.published
      : eventPublished > 0
        ? eventPublished
        : metaNumber(db, 'last_judge_published')

  const runRejected =
    judgeStats.archived != null
      ? judgeStats.archived
      : eventRejected > 0
        ? eventRejected
        : metaNumber(db, 'last_judge_rejected')

  const collectAt = getMeta(db, 'last_collect_at')
  const rejectedTotal = countRejected(db, { sinceIso: collectAt })
  const rejectedFromDb = countRejected(db)
  const rejected =
    runRejected != null && runRejected > 0
      ? runRejected
      : rejectedTotal > 0
        ? rejectedTotal
        : rejectedFromDb

  const publishedOnSite = buildPublishedFromDb(db).length
  const published = runPublished != null && runPublished > 0 ? runPublished : publishedOnSite

  const evaluated = candidates ?? (published + rejected > 0 ? published + rejected : null)

  let passRate = null
  if (evaluated != null && evaluated > 0 && published != null) {
    passRate = Math.round((published / evaluated) * 1000) / 10
  }

  return {
    candidates,
    evaluated,
    hardFiltered: hardFiltered || null,
    llmJudged: events.filter((e) => e.type === 'published' || e.type === 'archived').length || null,
    published,
    rejected,
    rejectedTotal: rejectedTotal || rejected || 0,
    passRate,
    skipped: judgeStats.skipped ?? null,
    errors: judgeStats.errors ?? null,
  }
}

function buildFromPipelineRun(run, db, config) {
  const events = run.judge?.events ?? []
  const publishedEvents = events.filter((e) => e.type === 'published')
  const archivedEvents = events.filter((e) => e.type === 'archived' || e.type === 'hard-filter')
  const sourceCounts = run.sync?.sourceCounts ?? {}
  const collectAt = getMeta(db, 'last_collect_at')

  const published =
    publishedEvents.length > 0 ? publishedEvents.map(mapEventToPublished) : buildPublishedFromDb(db)

  let rejectedSample = archivedEvents
    .sort((a, b) => (a.score ?? 0) - (b.score ?? 0))
    .slice(0, REJECTED_SAMPLE_LIMIT)
    .map(mapEventToRejected)

  if (rejectedSample.length === 0) {
    rejectedSample = buildRejectedFromDb(db, { sinceIso: collectAt })
  }
  if (rejectedSample.length === 0) {
    rejectedSample = buildRejectedFromDb(db)
  }

  const funnel = buildFunnel({ run, db })

  return {
    version: 1,
    runAt: run.startedAt || getMeta(db, 'last_judge_at') || new Date().toISOString(),
    exportedAt: new Date().toISOString(),
    sources: sourceCounts,
    sync: run.sync?.stats ?? null,
    funnel,
    strategy: buildStrategyPublic(config),
    published,
    rejectedSample,
  }
}

function mapEventToPublished(e) {
  return {
    id: e.id,
    title: e.title,
    score: e.score,
    reason: e.reason,
    source: e.source,
    category: e.category,
  }
}

function mapEventToRejected(e) {
  return {
    id: e.id,
    title: e.title,
    score: e.score ?? 0,
    reason: e.reason,
    source: e.source,
    method: e.type === 'hard-filter' ? 'hard-filter' : 'llm',
  }
}

function appendHistory(report) {
  const summary = {
    runAt: report.runAt,
    exportedAt: report.exportedAt,
    funnel: report.funnel,
    publishedCount: report.published?.length ?? 0,
  }

  let history = { version: 1, runs: [] }
  if (fs.existsSync(REPORT_HISTORY_PATH)) {
    try {
      history = JSON.parse(fs.readFileSync(REPORT_HISTORY_PATH, 'utf8'))
    } catch {
      history = { version: 1, runs: [] }
    }
  }

  const runs = [summary, ...history.runs.filter((r) => r.runAt !== summary.runAt)].slice(0, HISTORY_LIMIT)
  fs.mkdirSync(path.dirname(REPORT_HISTORY_PATH), { recursive: true })
  fs.writeFileSync(REPORT_HISTORY_PATH, `${JSON.stringify({ version: 1, runs }, null, 2)}\n`)
}

function main() {
  const config = loadConfig()
  const run = loadPipelineRun()
  const hasRun = Boolean(run.startedAt && (run.sync || run.judge?.events?.length))

  const db = ensureDb()
  let report

  if (hasRun) {
    report = buildFromPipelineRun(run, db, config)
    clearPipelineRun()
  } else {
    report = buildFromPipelineRun(
      {
        startedAt: getMeta(db, 'last_judge_at') || getMeta(db, 'last_collect_at'),
        sync: null,
        judge: { events: [], stats: null },
      },
      db,
      config,
    )
    if (!run.startedAt) report.partial = true
  }

  db.close()

  fs.mkdirSync(path.dirname(REPORT_PATH), { recursive: true })
  fs.writeFileSync(REPORT_PATH, `${JSON.stringify(report, null, 2)}\n`)
  appendHistory(report)

  console.log(
    `[joyjoy] report exported → ${REPORT_PATH} (${report.published?.length ?? 0} published, passRate=${report.funnel?.passRate ?? 'n/a'}%)`,
  )
}

main()
