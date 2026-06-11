const DEV_API = 'https://dev.to/api'

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

async function fetchJson(url, retries = 3) {
  for (let i = 0; i < retries; i += 1) {
    const res = await fetch(url, {
      headers: { Accept: 'application/json', 'User-Agent': 'AppForge-Articles/1.0' },
    })
    if (res.status === 429) {
      await sleep(2000 * (i + 1))
      continue
    }
    if (!res.ok) throw new Error(`DEV API ${res.status}: ${url}`)
    return res.json()
  }
  throw new Error(`DEV API rate limited: ${url}`)
}

function mapDevArticle(article) {
  const tags = (article.tag_list || []).map(String)
  return {
    id: `devto-${article.id}`,
    url: article.url,
    source: 'devto',
    title_en: article.title,
    title_zh: article.title,
    summary_en: article.description || '',
    summary_zh: article.description || '',
    published_at: article.published_at || new Date().toISOString(),
    tags,
    metrics_likes: article.positive_reactions_count ?? 0,
    metrics_comments: article.comments_count ?? 0,
    metrics_favorites: article.public_reactions_count ?? 0,
  }
}

function passesFilter(article, config) {
  const minLikes = config.minLikes ?? 0
  const minComments = config.minComments ?? 0
  return article.metrics_likes >= minLikes && article.metrics_comments >= minComments
}

export async function fetchDevToCandidates(config) {
  if (config.enabled === false) return []

  const tags = config.tags?.length
    ? config.tags
    : [
        'android',
        'kotlin',
        'ios',
        'swift',
        'programming',
        'ai',
        'agent',
        'agents',
        'claude',
        'codex',
        'harness',
        'vibecoding',
        'vibe',
        'llm',
        'machinelearning',
        'openai',
        'chatgpt',
        'generativeai',
        'nlp',
        'deeplearning',
        'mcp',
      ]
  const perPage = config.perPage ?? 30
  const topDays = config.topDays ?? 3
  const candidates = []
  const seen = new Set()

  for (const tag of tags) {
    const url = `${DEV_API}/articles?tag=${encodeURIComponent(tag)}&per_page=${perPage}&top=${topDays}`
    console.log(`[joyjoy] devto fetch tag=${tag}`)
    const batch = await fetchJson(url)
    for (const item of batch) {
      const mapped = mapDevArticle(item)
      if (!passesFilter(mapped, config)) continue
      if (seen.has(mapped.id)) continue
      seen.add(mapped.id)
      candidates.push(mapped)
    }
    await sleep(1200)
  }

  console.log(`[joyjoy] devto candidates: ${candidates.length}`)
  return candidates
}
