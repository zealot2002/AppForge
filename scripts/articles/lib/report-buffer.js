import fs from 'node:fs'
import path from 'node:path'
import { PIPELINE_RUN_PATH } from './paths.js'

function readRun() {
  if (!fs.existsSync(PIPELINE_RUN_PATH)) {
    return { version: 1, startedAt: null, sync: null, judge: { stats: null, events: [] } }
  }
  try {
    return JSON.parse(fs.readFileSync(PIPELINE_RUN_PATH, 'utf8'))
  } catch {
    return { version: 1, startedAt: null, sync: null, judge: { stats: null, events: [] } }
  }
}

function writeRun(data) {
  fs.mkdirSync(path.dirname(PIPELINE_RUN_PATH), { recursive: true })
  fs.writeFileSync(PIPELINE_RUN_PATH, `${JSON.stringify(data, null, 2)}\n`)
}

export function initPipelineRun() {
  const data = {
    version: 1,
    startedAt: new Date().toISOString(),
    sync: null,
    judge: { stats: null, events: [] },
  }
  writeRun(data)
  return data
}

export function recordSyncStats({ sourceCounts, stats, candidatesTotal }) {
  const run = readRun()
  if (!run.startedAt) run.startedAt = new Date().toISOString()
  run.sync = {
    at: new Date().toISOString(),
    sourceCounts,
    stats,
    candidatesTotal,
  }
  writeRun(run)
}

export function recordJudgeEvent(event) {
  const run = readRun()
  if (!run.judge) run.judge = { stats: null, events: [] }
  run.judge.events.push({
    at: new Date().toISOString(),
    ...event,
  })
  writeRun(run)
}

export function recordJudgeStats(stats) {
  const run = readRun()
  if (!run.judge) run.judge = { stats: null, events: [] }
  run.judge.stats = { ...stats, at: new Date().toISOString() }
  writeRun(run)
}

export function loadPipelineRun() {
  return readRun()
}

export function clearPipelineRun() {
  if (fs.existsSync(PIPELINE_RUN_PATH)) fs.unlinkSync(PIPELINE_RUN_PATH)
}
