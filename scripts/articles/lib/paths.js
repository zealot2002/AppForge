import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
export const ROOT_DIR = path.resolve(__dirname, '../../..')
export const DB_PATH = path.join(ROOT_DIR, 'data/articles/articles.db')
export const SCHEMA_PATH = path.join(ROOT_DIR, 'scripts/articles/schema.sql')
export const EXPORT_PATH = path.join(ROOT_DIR, 'src/data/articles-db.json')
export const META_PATH = path.join(ROOT_DIR, 'data/articles/meta.json')
export const BACKUP_DIR = path.join(ROOT_DIR, 'data/articles/backups')
export const LAST_GOOD_DIR = path.join(ROOT_DIR, 'data/articles/last-good')
