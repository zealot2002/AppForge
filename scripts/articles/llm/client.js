const DEFAULT_BASE_URL = 'https://api.openai.com/v1'

export function getLlmEnv() {
  const apiKey = process.env.ARTICLES_LLM_API_KEY
  const baseURL = (process.env.ARTICLES_LLM_BASE_URL || DEFAULT_BASE_URL).replace(/\/$/, '')
  if (!apiKey) {
    throw new Error('ARTICLES_LLM_API_KEY is not set')
  }
  return { apiKey, baseURL }
}

export async function chatCompletion({ messages, model, temperature = 0.2 }) {
  const { apiKey, baseURL } = getLlmEnv()
  const res = await fetch(`${baseURL}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      temperature,
      messages,
      response_format: { type: 'json_object' },
    }),
  })

  if (!res.ok) {
    const body = await res.text()
    throw new Error(`LLM API ${res.status}: ${body.slice(0, 300)}`)
  }

  const data = await res.json()
  const content = data.choices?.[0]?.message?.content
  if (!content) throw new Error('LLM returned empty content')
  return content
}

export function parseJsonContent(text) {
  try {
    return JSON.parse(text)
  } catch {
    const match = text.match(/\{[\s\S]*\}/)
    if (match) return JSON.parse(match[0])
    throw new Error('LLM response is not valid JSON')
  }
}
