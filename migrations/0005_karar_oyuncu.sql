-- Yazıya oyuncu bağlama, karar anı ve okur cevapları. Canlıda sema.server.ts uygular.
ALTER TABLE posts ADD COLUMN oyuncu_id TEXT;
ALTER TABLE posts ADD COLUMN karar TEXT;
CREATE TABLE IF NOT EXISTS karar_cevaplari (
  post_id TEXT NOT NULL, ziyaretci TEXT NOT NULL, x REAL NOT NULL, y REAL NOT NULL, ms INTEGER NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')), PRIMARY KEY (post_id, ziyaretci));
CREATE INDEX IF NOT EXISTS idx_posts_oyuncu ON posts(oyuncu_id);
