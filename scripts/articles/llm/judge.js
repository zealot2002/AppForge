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

  const user = `请评价以下技术文章是否值得收录（外链阅读，只需元数据）。

来源：${article.source}
标题（英/原）：${article.title_en || article.title_zh}
标题（中）：${article.title_zh || '无'}
摘要：${article.summary_en || article.summary_zh || '无'}
互动：点赞 ${article.metrics_likes}，评论 ${article.metrics_comments}，收藏 ${article.metrics_favorites}
链接：${article.url}

要求：
- 拒绝标题党、挂羊头卖狗肉、纯搬运、无实质深度、与移动开发无关的水文
- category 只能是：android | ios | ai-agent | career | side-hustle
- tags 3～6 个英文小写技术标签
- summaryZh / summaryEn 各 1～2 句客观概要（若缺中文请翻译生成）

${scoreHint}

请只输出 JSON：
{
  "score": 0-100,
  "category": "android|ios|ai-agent|career|side-hustle",
  "tags": ["tag1", "tag2"],
  "summaryZh": "...",
  "summaryEn": "...",
  "titleZh": "中文标题（可翻译原标题）",
  "isClickbait": false,
  "reason": "一句话理由"
}`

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
