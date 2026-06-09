#!/usr/bin/env node
/**
 * LLM 精选 pending 文章 → published / archived
 *
 * 环境变量：ARTICLES_LLM_API_KEY、ARTICLES_LLM_BASE_URL（可选）
 *
 * 用法：
 *   node scripts/articles/judge.js
 *   node scripts/articles/judge.js --dry-run --limit 3
 *   node scripts/articles/judge.js --force
 */

import { loadConfig } from './lib/config.js'
import { backupArticles } from './lib/backup.js'
import { ensureDb } from './lib/db.js'
import { recordJudgeEvent, recordJudgeStats } from './lib/report-buffer.js'
import {
  applyJudgeResult,
  listPendingArticles,
  touchSyncMeta,
} from './lib/repository.js'
import { failsHardFilters, judgeArticle, shouldPublish } from './llm/judge.js'

function mockJudgeArticle(article) {
  const score = Math.min(100, Math.round(50 + (article.hot_score || 0) / 3))
  return {
    score,
    category: article.category || 'android',
    tags: article.tags?.length ? article.tags : ['mobile'],
    summaryZh: article.summary_zh || article.summary_en || '',
    summaryEn: article.summary_en || article.summary_zh || '',
    titleZh: article.title_zh || '',
    isClickbait: false,
    reason: 'mock judge (local test)',
  }
}

function parseArgs(argv) {
  const args = { dryRun: false, force: false, limit: 0, help: false, mock: false }
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i]
    if (arg === '--dry-run') args.dryRun = true
    else if (arg === '--force') args.force = true
    else if (arg === '--mock') args.mock = true
    else if (arg === '--limit') args.limit = Number(argv[++i])
    else if (arg === '--help' || arg === '-h') args.help = true
  }
  return args
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function articleTitle(article) {
  return article.title_zh || article.title_en || article.id
}

async function judgeOne(db, article, config, args) {
  if (!args.force && article.ai_score != null) {
    console.log(`[joyjoy] skip (already judged): ${article.id}`)
    return { skipped: 1 }
  }

  const hard = failsHardFilters(article, config)
  if (hard.rejected) {
    const fakeResult = { score: 0, reason: hard.reason, category: article.category, tags: [] }
    const action = applyJudgeResult(db, article.id, fakeResult, {
      publish: false,
      archiveReason: hard.reason,
      dryRun: args.dryRun,
    })
    if (!args.dryRun) {
      recordJudgeEvent({
        type: 'hard-filter',
        id: article.id,
        title: articleTitle(article),
        source: article.source,
        score: 0,
        reason: hard.reason,
      })
    }
    console.log(`[joyjoy] ${action}: ${article.id} — ${hard.reason}`)
    return { archived: 1 }
  }

  const result = args.mock
    ? mockJudgeArticle(article)
    : await judgeArticle(article, config)
  const decision = shouldPublish(result, config)
  const action = applyJudgeResult(db, article.id, result, {
    publish: decision.publish,
    archiveReason: decision.reason,
    dryRun: args.dryRun,
  })
  console.log(`[joyjoy] ${action}: ${article.id} score=${result.score} — ${decision.reason}`)
  if (!args.dryRun) {
    recordJudgeEvent({
      type: decision.publish ? 'published' : 'archived',
      id: article.id,
      title: articleTitle(article),
      source: article.source,
      category: result.category,
      score: result.score,
      reason: decision.reason,
    })
  }
  return decision.publish ? { published: 1 } : { archived: 1 }
}

async function main() {
  const args = parseArgs(process.argv.slice(2))
  if (args.help) {
    console.log(`Usage: node scripts/articles/judge.js [--dry-run] [--limit N] [--force] [--mock]`)
    process.exit(0)
  }

  const config = loadConfig()
  if (!args.dryRun) backupArticles({ reason: 'pre-judge' })
  const db = ensureDb()
  const stats = { published: 0, archived: 0, skipped: 0, errors: 0 }
  const batchSize = 50
  let processed = 0

  console.log(
    `[joyjoy] judging pending articles${args.dryRun ? ' (dry-run)' : ''}${args.mock ? ' (mock)' : ''}${args.limit ? ` (limit ${args.limit})` : ''}`,
  )

  while (true) {
    if (args.limit && processed >= args.limit) break

    const take = args.limit ? Math.min(batchSize, args.limit - processed) : batchSize
    const pending = listPendingArticles(db, { limit: take })
    if (!pending.length) break

    console.log(`[joyjoy] batch: ${pending.length} pending`)

    for (const article of pending) {
      if (args.limit && processed >= args.limit) break

      try {
        const delta = await judgeOne(db, article, config, args)
        stats.published += delta.published ?? 0
        stats.archived += delta.archived ?? 0
        stats.skipped += delta.skipped ?? 0
        processed += 1
        if (!delta.skipped) await sleep(800)
      } catch (err) {
        console.error(`[joyjoy] judge failed: ${article.id}`, err.message)
        stats.errors += 1
        processed += 1
      }
    }
  }

  if (!args.dryRun) {
    touchSyncMeta(db, 'last_judge_at', new Date().toISOString())
    touchSyncMeta(db, 'last_judge_published', String(stats.published))
    touchSyncMeta(db, 'last_judge_rejected', String(stats.archived))
    recordJudgeStats(stats)
  }

  db.close()
  console.log('[joyjoy] judge done:', stats)
}

main().catch((err) => {
  console.error('[joyjoy] judge aborted:', err.message)
  process.exit(1)
})
