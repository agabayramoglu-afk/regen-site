-- Görseller (maç görüntüsü, kapak), profil sayaçları ve haftalık meydan okuması.
-- Canlı sitede src/lib/regen/sema.server.ts tarafından ilk istekte uygulanır.
ALTER TABLE users ADD COLUMN kapak_gorsel TEXT NOT NULL DEFAULT '';
ALTER TABLE users ADD COLUMN goruntulenme INTEGER NOT NULL DEFAULT 0;
CREATE TABLE IF NOT EXISTS gorseller (
  id TEXT PRIMARY KEY, user_id TEXT NOT NULL, tur TEXT NOT NULL, mime TEXT NOT NULL,
  en INTEGER NOT NULL, boy INTEGER NOT NULL, boyut INTEGER NOT NULL, data BLOB NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')));
CREATE INDEX IF NOT EXISTS idx_gorseller_user ON gorseller(user_id);
CREATE TABLE IF NOT EXISTS meydanlar (
  id TEXT PRIMARY KEY, baslik TEXT NOT NULL, aciklama TEXT NOT NULL DEFAULT '', tahta TEXT NOT NULL,
  durum TEXT NOT NULL DEFAULT 'acik', bitis TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT (datetime('now')));
CREATE TABLE IF NOT EXISTS meydan_cevaplari (
  id TEXT PRIMARY KEY, meydan_id TEXT NOT NULL, user_id TEXT NOT NULL, board_id TEXT NOT NULL,
  aciklama TEXT NOT NULL DEFAULT '', created_at TEXT NOT NULL DEFAULT (datetime('now')), UNIQUE (meydan_id, user_id));
CREATE TABLE IF NOT EXISTS meydan_oylari (
  meydan_id TEXT NOT NULL, user_id TEXT NOT NULL, cevap_id TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')), PRIMARY KEY (meydan_id, user_id));
