#!/usr/bin/env node
/**
 * 结构化查询 CLI（只读）
 *
 * 示例：
 *   node scripts/articles/query.js --status published --category android --limit 10
 *   node scripts/articles/query.js --status archived
 *   node scripts/articles/query.js --source devto --min-likes 50
 *   node scripts/articles/query.js --hot --limit 20
 */

import { ensureDb } from './lib/db.js'

function parseArgs(argv) {
  const args = {
    status: 'published',
    category: null,
    source: null,
    tag: null,
    curated: null,
    minLikes: null,
    minComments: null,
    minAiScore: null,
    hot: false,
    limit: 50,
    json: false,
  }
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i]
    if (arg === '--status') args.status = argv[++i]
    else if (arg === '--category') args.category = argv[++i]
    else if (arg === '--source') args.source = argv[++i]
    else if (arg === '--tag') args.tag = argv[++i]
    else if (arg === '--curated') args.curated = argv[++i]
    else if (arg === '--min-likes') args.minLikes = Number(argv[++i])
    else if (arg === '--min-comments') args.minComments = Number(argv[++i])
    else if (arg === '--min-ai-score') args.minAiScore = Number(argv[++i])
    else if (arg === '--hot') args.hot = true
    else if (arg === '--limit') args.limit = Number(argv[++i])
    else if (arg === '--json') args.json = true
    else if (arg === '--all-status') args.status = null
    else if (arg === '--help' || arg === '-h') args.help = true
  }
  return args
}

function main() {
  const args = parseArgs(process.argv.slice(2))
  if (args.help) {
    console.log(`Usage: node scripts/articles/query.js [filters]

Filters:
  --status published|archived|pending|all  (default: published)
  --category android|ios|ai-agent|career|side-hustle
  --source devto|juejin|hackernews|...
  --tag <tag>
  --curated ai|manual
  --min-likes N   --min-comments N   --min-ai-score N
  --hot           sort by hot_score
  --limit N       (default 50)
  --json
`)
    process.exit(0)
  }

  const db = ensureDb()
  const where = []
  const params = []

  if (args.status) {
    where.push('a.status = ?')
    params.push(args.status)
  }
  if (args.category) {
    where.push('a.category = ?')
    params.push(args.category)
  }
  if (args.source) {
    where.push('a.source = ?')
    params.push(args.source)
  }
  if (args.curated) {
    where.push('a.curated = ?')
    params.push(args.curated)
  }
  if (args.minLikes != null) {
    where.push('a.metrics_likes >= ?')
    params.push(args.minLikes)
  }
  if (args.minComments != null) {
    where.push('a.metrics_comments >= ?')
    params.push(args.minComments)
  }
  if (args.minAiScore != null) {
    where.push('a.ai_score >= ?')
    params.push(args.minAiScore)
  }
  if (args.tag) {
    where.push('EXISTS (SELECT 1 FROM article_tags t WHERE t.article_id = a.id AND t.tag = ?)')
    params.push(args.tag)
  }

  const order = args.hot
    ? 'a.hot_score DESC, a.published_at DESC'
    : 'a.published_at DESC'

  const sql = `
    SELECT a.id, a.title_zh, a.source, a.category, a.status,
           a.published_at, a.hot_score, a.metrics_likes, a.metrics_comments, a.ai_score, a.url
    FROM articles a
    ${where.length ? `WHERE ${where.join(' AND ')}` : ''}
    ORDER BY ${order}
    LIMIT ?
  `
  params.push(args.limit)

  const rows = db.prepare(sql).all(...params)
  db.close()

  if (args.json) {
    console.log(JSON.stringify(rows, null, 2))
    return
  }

  if (!rows.length) {
    console.log('[joyjoy] no matches')
    return
  }

  console.log(`[joyjoy] ${rows.length} result(s)`)
  for (const row of rows) {
    console.log(
      `${row.id}\t[${row.status}] ${row.category}\t★${row.metrics_likes}/${row.metrics_comments}\t${row.title_zh}`,
    )
  }
}

main()
