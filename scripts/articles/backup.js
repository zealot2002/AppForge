#!/usr/bin/env node
/**
 * 文章数据备份 / 恢复
 *
 * 用法：
 *   node scripts/articles/backup.js              # 立即备份
 *   node scripts/articles/backup.js --list
 *   node scripts/articles/restore.js --last-good
 *   node scripts/articles/restore.js --latest
 *   node scripts/articles/restore.js --id 2026-06-09T05-08-52-754Z
 */

import { backupArticles, listBackups } from './lib/backup.js'

function parseArgs(argv) {
  const args = { list: false, help: false }
  for (const arg of argv) {
    if (arg === '--list') args.list = true
    else if (arg === '--help' || arg === '-h') args.help = true
  }
  return args
}

function main() {
  const args = parseArgs(process.argv.slice(2))
  if (args.help) {
    console.log(`Usage:
  node scripts/articles/backup.js
  node scripts/articles/backup.js --list`)
    process.exit(0)
  }

  if (args.list) {
    const backups = listBackups()
    if (!backups.length) {
      console.log('[joyjoy] no backups')
      return
    }
    for (const backup of backups) {
      const m = backup.manifest
      console.log(
        `${backup.id}\t${m?.publishedCount ?? '?'} articles\t${m?.reason ?? ''}\t${m?.createdAt ?? ''}`,
      )
    }
    return
  }

  backupArticles({ reason: 'manual' })
}

main()
