#!/usr/bin/env node
/**
 * 从备份或 last-good 快照恢复文章数据
 *
 * 用法：
 *   node scripts/articles/restore.js --last-good
 *   node scripts/articles/restore.js --latest
 *   node scripts/articles/restore.js --id <backup-id>
 */

import { assertRestoreSafe } from './lib/guard.js'
import { listBackups, restoreBackup } from './lib/backup.js'

function parseArgs(argv) {
  const args = { lastGood: false, latest: false, id: null, help: false }
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i]
    if (arg === '--last-good') args.lastGood = true
    else if (arg === '--latest') args.latest = true
    else if (arg === '--id') args.id = argv[++i]
    else if (arg === '--list') args.list = true
    else if (arg === '--help' || arg === '-h') args.help = true
  }
  return args
}

function main() {
  const args = parseArgs(process.argv.slice(2))
  if (args.help) {
    console.log(`Usage:
  node scripts/articles/restore.js --last-good
  node scripts/articles/restore.js --latest
  node scripts/articles/restore.js --id <backup-id>
  node scripts/articles/restore.js --list`)
    process.exit(0)
  }

  if (args.list) {
    for (const backup of listBackups()) {
      console.log(backup.id, backup.manifest?.publishedCount ?? '?')
    }
    return
  }

  restoreBackup({
    id: args.id,
    latest: args.latest,
    lastGood: args.lastGood,
    assertRestoreSafe,
  })
}

main()
