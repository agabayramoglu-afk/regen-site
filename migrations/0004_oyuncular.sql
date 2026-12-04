-- FM tarzı oyuncu puanlama. Canlı sitede src/lib/regen/sema.server.ts ilk istekte uygular.
CREATE TABLE IF NOT EXISTS oyuncular (
  id TEXT PRIMARY KEY, slug TEXT NOT NULL UNIQUE, ad TEXT NOT NULL, takim TEXT NOT NULL DEFAULT '',
  mevki TEXT NOT NULL, ayak TEXT NOT NULL DEFAULT 'sag', dogum_yili INTEGER, uyruk TEXT NOT NULL DEFAULT '',
  created_by TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT (datetime('now')));
CREATE TABLE IF NOT EXISTS oyuncu_raporlari (
  id TEXT PRIMARY KEY, oyuncu_id TEXT NOT NULL, user_id TEXT NOT NULL, puanlar TEXT NOT NULL,
  istatistik TEXT NOT NULL DEFAULT '{}', sezon TEXT NOT NULL DEFAULT '', mevcut REAL, potansiyel REAL,
  genel REAL, guclu TEXT NOT NULL DEFAULT '', zayif TEXT NOT NULL DEFAULT '', rapor TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now')), updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE (oyuncu_id, user_id));
CREATE INDEX IF NOT EXISTS idx_raporlar_oyuncu ON oyuncu_raporlari(oyuncu_id);
CREATE INDEX IF NOT EXISTS idx_raporlar_user ON oyuncu_raporlari(user_id);
