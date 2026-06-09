import articlesDb from './articles-db.json'

export const ARTICLE_CATEGORIES = [
  { id: 'hot' },
  { id: 'android' },
  { id: 'ios' },
  { id: 'ai-agent' },
  { id: 'career' },
  { id: 'side-hustle' },
]

export const ARTICLES = articlesDb.articles ?? []
export const ARTICLES_EXPORTED_AT = articlesDb.exportedAt
