-- Formalar konusu, yazıdaki forma kartı ve okur puanları. Canlıda sema.server.ts uygular.
ALTER TABLE posts ADD COLUMN forma TEXT;
INSERT OR IGNORE INTO topics (id, slug, title, description, kind, is_open, sort) VALUES ('kat-forma', 'formalar', 'Formalar', 'Yeni çıkan formalar: tasarım, renk, hikâye. İstersen 10 üzerinden puan ver.', 'kategori', 1, 5);
CREATE TABLE IF NOT EXISTS forma_puanlari (
  post_id TEXT NOT NULL, user_id TEXT NOT NULL, puan INTEGER NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')), PRIMARY KEY (post_id, user_id));
