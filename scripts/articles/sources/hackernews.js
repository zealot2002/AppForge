const HN_API = 'https://hacker-news.firebaseio.com/v0'

async function fetchJson(url) {
  const res = await fetch(url, { headers: { Accept: 'application/json' } })
  if (!res.ok) throw new Error(`HN API ${res.status}: ${url}`)
  return res.json()
}

function isTechStory(story) {
  const text = `${story.title || ''} ${story.url || ''}`.toLowerCase()
  const keywords = [
    'android', 'ios', 'swift', 'kotlin', 'mobile', 'app', 'programming',
    'developer', 'software',
    'ai', 'llm', 'agent', 'agents', 'mcp', 'rag', 'gpt', 'claude', 'codex', 'gemini', 'openai',
    'anthropic', 'cursor', 'harness', 'vibecoding', 'vibe coding',
    'machine learning', 'machinelearning', 'genai', 'generative',
  ]
  return keywords.some((k) => text.includes(k))
}

export async function fetchHackerNewsCandidates(config) {
  if (config.enabled === false) return []

  const minScore = config.minScore ?? 50
  const minComments = config.minComments ?? 10
  const limit = config.limit ?? 80

  const ids = await fetchJson(`${HN_API}/topstories.json`)
  const slice = ids.slice(0, limit)
  const candidates = []

  for (const id of slice) {
    const story = await fetchJson(`${HN_API}/item/${id}.json`)
    if (!story || story.type !== 'story' || !story.url) continue
    if ((story.score ?? 0) < minScore) continue
    if ((story.descendants ?? 0) < minComments) continue
    if (!isTechStory(story)) continue

    candidates.push({
      id: `hn-${story.id}`,
      url: story.url,
      source: 'hackernews',
      title_en: story.title,
      title_zh: story.title,
      summary_en: '',
      summary_zh: '',
      published_at: new Date(story.time * 1000).toISOString(),
      tags: ['hackernews'],
      metrics_likes: story.score ?? 0,
      metrics_comments: story.descendants ?? 0,
      metrics_favorites: 0,
    })
  }

  console.log(`[joyjoy] hackernews candidates: ${candidates.length}`)
  return candidates
}
