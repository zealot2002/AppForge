import { getJudgeUserPromptTemplate } from '../lib/strategy.js'
import { chatCompletion, parseJsonContent } from './client.js'

export const VALID_CATEGORIES = ['android', 'ios', 'ai-agent', 'career', 'side-hustle']

export function failsHardFilters(article, config) {
  const patterns = config.filters?.rejectTitlePatterns ?? []
  const title = `${article.title_zh || ''} ${article.title_en || ''}`
  for (const pattern of patterns) {
    if (pattern && title.includes(pattern)) {
      return { rejected: true, reason: `标题命中黑名单：${pattern}` }
    }
  }
  return { rejected: false }
}

function normalizeJudgeResult(raw) {
  const score = Number(raw.score)
  if (!Number.isFinite(score)) throw new Error('invalid score')

  let category = String(raw.category || 'android')
  if (!VALID_CATEGORIES.includes(category)) category = 'android'

  const tags = Array.isArray(raw.tags)
    ? raw.tags.map((t) => String(t).trim().toLowerCase()).filter(Boolean).slice(0, 8)
    : []

  return {
    score: Math.max(0, Math.min(100, Math.round(score))),
    category,
    tags,
    summaryZh: String(raw.summaryZh || raw.summary_zh || '').trim(),
    summaryEn: String(raw.summaryEn || raw.summary_en || '').trim(),
    titleZh: String(raw.titleZh || raw.title_zh || '').trim(),
    isClickbait: Boolean(raw.isClickbait ?? raw.is_clickbait),
    reason: String(raw.reason || '').trim(),
  }
}

export async function judgeArticle(article, config) {
  const llm = config.llm || {}
  const system = config.prompts?.system || '你是移动开发技术策展人。'
  const scoreHint = config.prompts?.score || ''

  const user = getJudgeUserPromptTemplate()
    .replace('{source}', article.source)
    .replace('{titleEn}', article.title_en || article.title_zh)
    .replace('{titleZh}', article.title_zh || '无')
    .replace('{summary}', article.summary_en || article.summary_zh || '无')
    .replace('{likes}', String(article.metrics_likes ?? 0))
    .replace('{comments}', String(article.metrics_comments ?? 0))
    .replace('{favorites}', String(article.metrics_favorites ?? 0))
    .replace('{url}', article.url)
    .replace('{scoreHint}', scoreHint)

  const content = await chatCompletion({
    model: llm.model || 'gpt-4o-mini',
    temperature: llm.temperature ?? 0.2,
    messages: [
      { role: 'system', content: system },
      { role: 'user', content: user },
    ],
  })

  return normalizeJudgeResult(parseJsonContent(content))
}

export function shouldPublish(judgeResult, config) {
  const threshold = config.filters?.aiScoreThreshold ?? 75
  if (judgeResult.isClickbait) {
    return { publish: false, reason: `标题党：${judgeResult.reason}` }
  }
  if (judgeResult.score < threshold) {
    return { publish: false, reason: `分数 ${judgeResult.score} < ${threshold}` }
  }
  return { publish: true, reason: judgeResult.reason }
}
