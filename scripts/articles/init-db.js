#!/usr/bin/env node
import { DB_PATH, ensureDb } from './lib/db.js'

const db = ensureDb()
db.close()
console.log(`[joyjoy] articles db ready: ${DB_PATH}`)
