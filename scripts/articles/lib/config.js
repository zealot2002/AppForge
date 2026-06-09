import fs from 'node:fs'
import path from 'node:path'
import { ROOT_DIR } from './db.js'

const DEFAULT_CONFIG_PATH = path.join(ROOT_DIR, 'scripts/articles/config.json')
const EXAMPLE_PATH = path.join(ROOT_DIR, 'scripts/articles/config.example.json')

export function loadConfig(configPath = DEFAULT_CONFIG_PATH) {
  const file = fs.existsSync(configPath) ? configPath : EXAMPLE_PATH
  const config = JSON.parse(fs.readFileSync(file, 'utf8'))
  if (process.env.ARTICLES_LLM_MODEL) {
    config.llm = { ...config.llm, model: process.env.ARTICLES_LLM_MODEL }
  }
  return config
}
