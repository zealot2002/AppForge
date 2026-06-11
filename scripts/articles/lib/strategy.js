/** 面向用户的筛选策略说明（从 config 生成，不含 API Key） */

export const EVALUATION_DIMENSIONS = [
  { id: 'originality', zh: '内容原创性', en: 'Originality' },
  { id: 'depth', zh: '技术深度', en: 'Technical depth' },
  { id: 'utility', zh: '实用价值', en: 'Practical value' },
  { id: 'timeliness', zh: '时效性', en: 'Timeliness' },
]

export function getJudgeUserPromptTemplate() {
  return `请评价以下技术文章是否值得收录（外链阅读，只需元数据）。

来源：{source}
标题（英/原）：{titleEn}
标题（中）：{titleZh}
摘要：{summary}
互动：点赞 {likes}，评论 {comments}，收藏 {favorites}
链接：{url}

要求：
- 拒绝标题党、挂羊头卖狗肉、纯搬运、无实质深度、与移动开发无关的水文
- category 只能是：android | ios | ai-agent | career | side-hustle
- tags 3～6 个英文小写技术标签
- summaryZh / summaryEn 各 1～2 句客观概要（若缺中文请翻译生成）
- 从原创性、技术深度、实用价值、时效性四维打分（综合为 score 0-100）

{scoreHint}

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
}

export function buildStrategyPublic(config) {
  const llm = config.llm || {}
  const filters = config.filters || {}
  const sources = config.sources || {}

  return {
    schedule: '每 12 小时自动运行（GitHub Actions）',
    scheduleEn: 'Runs every 12 hours via GitHub Actions',
    threshold: filters.aiScoreThreshold ?? 75,
    maxAgeHours: filters.maxAgeHours ?? 72,
    rejectTitlePatterns: filters.rejectTitlePatterns ?? [],
    minContentLength: filters.minContentLength ?? null,
    sources: {
      devto: sources.devto?.enabled !== false
        ? {
            enabled: true,
            tags: sources.devto?.tags ?? [],
            minLikes: sources.devto?.minLikes ?? null,
            minComments: sources.devto?.minComments ?? null,
          }
        : { enabled: false },
      hackernews: sources.hackernews?.enabled !== false
        ? {
            enabled: true,
            minScore: sources.hackernews?.minScore ?? null,
            minComments: sources.hackernews?.minComments ?? null,
          }
        : { enabled: false },
    },
    dimensions: EVALUATION_DIMENSIONS,
    llm: {
      model: llm.model || 'gpt-4o-mini',
      temperature: llm.temperature ?? 0.2,
    },
    prompts: {
      system: config.prompts?.system || '你是移动开发技术策展人。',
      score: config.prompts?.score || '',
      userTemplate: getJudgeUserPromptTemplate(),
    },
    gates: [
      { id: 'source', zh: '公开 API 抓取候选（DEV / Hacker News）', en: 'Fetch candidates via public APIs' },
      { id: 'engagement', zh: '来源侧最低互动门槛（点赞/评论/分数）', en: 'Minimum engagement per source' },
      {
        id: 'freshness',
        zh: `仅收录最近 ${filters.maxAgeHours ?? 72} 小时内发布`,
        en: `Published within the last ${filters.maxAgeHours ?? 72} hours only`,
      },
      { id: 'title', zh: '标题黑名单硬过滤', en: 'Hard title blocklist' },
      { id: 'llm', zh: 'LLM 四维评分 + 标题党检测', en: 'LLM 4-dimension scoring + clickbait check' },
      { id: 'threshold', zh: '综合分 ≥ 阈值才发布', en: 'Publish only if score ≥ threshold' },
    ],
  }
}
