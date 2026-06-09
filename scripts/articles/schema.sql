-- AppForge 技术文章元数据库（SQLite，提交至 GitHub）

PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS articles (
  id              TEXT PRIMARY KEY,
  url             TEXT NOT NULL UNIQUE,
  url_normalized  TEXT NOT NULL UNIQUE,
  source          TEXT NOT NULL,
  category        TEXT NOT NULL CHECK (category IN (
    'android', 'ios', 'ai-agent', 'career', 'side-hustle'
  )),
  title_zh        TEXT NOT NULL,
  title_en        TEXT,
  summary_zh      TEXT NOT NULL,
  summary_en      TEXT,
  published_at    TEXT NOT NULL,
  status          TEXT NOT NULL DEFAULT 'published' CHECK (status IN (
    'published', 'archived', 'pending'
  )),
  curated         TEXT NOT NULL DEFAULT 'ai' CHECK (curated IN ('ai', 'manual')),
  ai_score        REAL,
  ai_reason       TEXT,
  hot_score       REAL NOT NULL DEFAULT 0,
  metrics_likes   INTEGER NOT NULL DEFAULT 0,
  metrics_comments INTEGER NOT NULL DEFAULT 0,
  metrics_favorites INTEGER NOT NULL DEFAULT 0,
  fetched_at      TEXT,
  archived_at     TEXT,
  archived_reason TEXT,
  created_at      TEXT NOT NULL,
  updated_at      TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS article_tags (
  article_id TEXT NOT NULL REFERENCES articles(id) ON DELETE CASCADE,
  tag        TEXT NOT NULL,
  PRIMARY KEY (article_id, tag)
);

CREATE TABLE IF NOT EXISTS sync_meta (
  key        TEXT PRIMARY KEY,
  value      TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_articles_list
  ON articles (status, category, published_at DESC);

CREATE INDEX IF NOT EXISTS idx_articles_hot
  ON articles (status, hot_score DESC, published_at DESC);

CREATE INDEX IF NOT EXISTS idx_articles_source
  ON articles (source, status, published_at DESC);

CREATE INDEX IF NOT EXISTS idx_articles_published_at
  ON articles (published_at DESC);

CREATE INDEX IF NOT EXISTS idx_article_tags_tag
  ON article_tags (tag, article_id);
