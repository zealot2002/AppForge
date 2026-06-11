#!/usr/bin/env node
/**
 * 抓取候选 → 写入 SQLite（status=pending，待 LLM 精选后改 published）
 *
 * 数据源：仅公开 API（见 config）；需登录或无 API 的站点不接入。
 * LLM：ARTICLES_LLM_API_KEY、ARTICLES_LLM_BASE_URL（Phase D judge 使用）
 *
 * 用法：
 *   node scripts/articles/sync.js
 *   node scripts/articles/sync.js --dry-run
 */

import { loadConfig } from './lib/config.js'
import { backupArticles } from './lib/backup.js'
import { ensureDb, normalizeUrl } from './lib/db.js'
import { initPipelineRun, recordSyncStats } from './lib/report-buffer.js'
import { touchSyncMeta, upsertCandidate } from './lib/repository.js'
import { fetchDevToCandidates } from './sources/devto.js'
import { fetchHackerNewsCandidates } from './sources/hackernews.js'
import { getMaxAgeHours, isWithinFreshnessWindow } from './lib/freshness.js'

function parseArgs(argv) {
  return { dryRun: argv.includes('--dry-run'), help: argv.includes('--help') || argv.includes('-h') }
}

async function main() {
  const args = parseArgs(process.argv.slice(2))
  if (args.help) {
    console.log('Usage: node scripts/articles/sync.js [--dry-run]')
    process.exit(0)
  }

  const config = loadConfig()
  if (!args.dryRun) {
    backupArticles({ reason: 'pre-sync' })
    initPipelineRun()
  }
  const db = ensureDb()
  const maxAgeHours = getMaxAgeHours(config)
  const stats = {
    inserted: 0,
    updated: 0,
    skipped_archived: 0,
    skipped_stale: 0,
    would_insert: 0,
    would_update: 0,
  }

  const batches = []
  const sourceCounts = {}
  if (config.sources?.devto?.enabled !== false) {
    const devto = await fetchDevToCandidates(config.sources.devto)
    batches.push(devto)
    sourceCounts.devto = devto.length
  }
  if (config.sources?.hackernews?.enabled !== false) {
    const hn = await fetchHackerNewsCandidates(config.sources.hackernews)
    batches.push(hn)
    sourceCounts.hackernews = hn.length
  }

  const candidates = batches.flat()
  console.log(`[joyjoy] total candidates: ${candidates.length}${maxAgeHours ? ` (freshness ≤ ${maxAgeHours}h)` : ''}`)

  for (const candidate of candidates) {
    const urlNormalized = normalizeUrl(candidate.url)
    const existing = db
      .prepare('SELECT status FROM articles WHERE url_normalized = ? OR url = ?')
      .get(urlNormalized, candidate.url)

    const allowStale = existing?.status === 'published'
    if (!allowStale && !isWithinFreshnessWindow(candidate.published_at, maxAgeHours)) {
      stats.skipped_stale += 1
      continue
    }

    const result = upsertCandidate(db, candidate, { dryRun: args.dryRun })
    stats[result.action] = (stats[result.action] || 0) + 1
  }

  if (!args.dryRun) {
    touchSyncMeta(db, 'last_collect_at', new Date().toISOString())
    touchSyncMeta(db, 'last_collect_count', String(candidates.length))
    recordSyncStats({ sourceCounts, stats, candidatesTotal: candidates.length })
  }

  db.close()
  console.log(`[joyjoy] sync done${args.dryRun ? ' (dry-run)' : ''}:`, stats)
}

main().catch((err) => {
  console.error('[joyjoy] sync failed:', err)
  process.exit(1)
})
