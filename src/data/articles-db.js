import articlesDb from './articles-db.json'

export const ARTICLE_CATEGORIES = [
  { id: 'hot' },
  { id: 'android' },
  { id: 'ios' },
  { id: 'ai-agent' },
  { id: 'career' },
  { id: 'side-hustle' },
]

/** 发表时间新的在前 */
export function comparePublishedAtDesc(a, b) {
  const ta = new Date(a.publishedAt || a.date || 0).getTime()
  const tb = new Date(b.publishedAt || b.date || 0).getTime()
  return tb - ta
}

export const ARTICLES = [...(articlesDb.articles ?? [])].sort(comparePublishedAtDesc)
export const ARTICLES_EXPORTED_AT = articlesDb.exportedAt
