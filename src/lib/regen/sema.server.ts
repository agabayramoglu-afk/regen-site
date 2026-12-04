// Veritabanı tablolarını ilk istekte kurar (yalnızca "IF NOT EXISTS" / "OR IGNORE").
// Böylece Cloudflare'de ayrı bir taşıma (migration) adımı gerekmez.
import type { D1Database } from "@cloudflare/workers-types";

const SEMA: string[] = [
  "CREATE TABLE IF NOT EXISTS users ( id TEXT PRIMARY KEY, email TEXT NOT NULL UNIQUE, name TEXT NOT NULL, password_hash TEXT NOT NULL, salt TEXT NOT NULL, role TEXT NOT NULL DEFAULT 'uye', bio TEXT NOT NULL DEFAULT '', created_at TEXT NOT NULL DEFAULT (datetime('now')) )",
  "CREATE TABLE IF NOT EXISTS sessions ( id TEXT PRIMARY KEY, user_id TEXT NOT NULL, expires_at TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT (datetime('now')) )",
  "CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id)",
  "CREATE TABLE IF NOT EXISTS topics ( id TEXT PRIMARY KEY, slug TEXT NOT NULL UNIQUE, title TEXT NOT NULL, description TEXT NOT NULL DEFAULT '', kind TEXT NOT NULL DEFAULT 'kategori', is_open INTEGER NOT NULL DEFAULT 1, sort INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL DEFAULT (datetime('now')) )",
  "CREATE TABLE IF NOT EXISTS boards ( id TEXT PRIMARY KEY, user_id TEXT NOT NULL, kind TEXT NOT NULL, title TEXT NOT NULL, data TEXT NOT NULL, is_public INTEGER NOT NULL DEFAULT 1, created_at TEXT NOT NULL DEFAULT (datetime('now')), updated_at TEXT NOT NULL DEFAULT (datetime('now')) )",
  "CREATE INDEX IF NOT EXISTS idx_boards_user ON boards(user_id)",
  "CREATE TABLE IF NOT EXISTS posts ( id TEXT PRIMARY KEY, slug TEXT NOT NULL UNIQUE, user_id TEXT NOT NULL, topic_id TEXT NOT NULL, title TEXT NOT NULL, excerpt TEXT NOT NULL DEFAULT '', body TEXT NOT NULL, board_id TEXT, status TEXT NOT NULL DEFAULT 'beklemede', featured INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL DEFAULT (datetime('now')), published_at TEXT )",
  "CREATE INDEX IF NOT EXISTS idx_posts_status ON posts(status, published_at)",
  "CREATE INDEX IF NOT EXISTS idx_posts_topic ON posts(topic_id)",
  "CREATE INDEX IF NOT EXISTS idx_posts_user ON posts(user_id)",
  "CREATE TABLE IF NOT EXISTS comments ( id TEXT PRIMARY KEY, post_id TEXT NOT NULL, user_id TEXT NOT NULL, body TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT (datetime('now')) )",
  "CREATE INDEX IF NOT EXISTS idx_comments_post ON comments(post_id)",
  "CREATE TABLE IF NOT EXISTS likes ( post_id TEXT NOT NULL, user_id TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT (datetime('now')), PRIMARY KEY (post_id, user_id) )",
  "INSERT OR IGNORE INTO topics (id, slug, title, description, kind, is_open, sort) VALUES ('kat-taktik', 'taktik', 'Taktik', 'Diziliş, pres, geçiş oyunu, duran toplar.', 'kategori', 1, 1), ('kat-psikoloji', 'psikoloji', 'Psikoloji', 'Baskı, özgüven, karar verme, takım içi dinamikler.', 'kategori', 1, 2), ('kat-oyuncu', 'oyuncu-analizi', 'Oyuncu analizi', 'Bir oyuncunun rolü, alışkanlıkları ve gelişimi.', 'kategori', 1, 3), ('kat-mac', 'mac-analizi', 'Maç analizi', 'Tek bir maçın kırılma anları ve planları.', 'kategori', 1, 4)"
];

// Sonradan eklenen sütunlar: her biri ayrı çalışır; sütun zaten varsa hata yok sayılır.
const EKLER: string[] = [
  "ALTER TABLE users ADD COLUMN handle TEXT",
  "ALTER TABLE users ADD COLUMN favori_takim TEXT NOT NULL DEFAULT ''",
  "ALTER TABLE users ADD COLUMN favori_dizilis TEXT NOT NULL DEFAULT ''",
  "ALTER TABLE users ADD COLUMN favori_oyuncu TEXT NOT NULL DEFAULT ''",
  "ALTER TABLE users ADD COLUMN renk TEXT NOT NULL DEFAULT 'turuncu'",
  "ALTER TABLE users ADD COLUMN forma_no TEXT NOT NULL DEFAULT ''",
  "ALTER TABLE users ADD COLUMN kapak TEXT NOT NULL DEFAULT 'kor'",
  "ALTER TABLE users ADD COLUMN konum TEXT NOT NULL DEFAULT ''",
  "ALTER TABLE users ADD COLUMN instagram TEXT NOT NULL DEFAULT ''",
  "ALTER TABLE users ADD COLUMN x_hesabi TEXT NOT NULL DEFAULT ''",
  "ALTER TABLE users ADD COLUMN youtube TEXT NOT NULL DEFAULT ''",
  "ALTER TABLE boards ADD COLUMN klasor TEXT NOT NULL DEFAULT ''",
  "ALTER TABLE boards ADD COLUMN notlar TEXT NOT NULL DEFAULT ''",
  "ALTER TABLE boards ADD COLUMN sabit INTEGER NOT NULL DEFAULT 0",
  "ALTER TABLE users ADD COLUMN kapak_gorsel TEXT NOT NULL DEFAULT ''",
  "ALTER TABLE users ADD COLUMN goruntulenme INTEGER NOT NULL DEFAULT 0",
  "ALTER TABLE posts ADD COLUMN oyuncu_id TEXT",
  "ALTER TABLE posts ADD COLUMN karar TEXT",
  "ALTER TABLE posts ADD COLUMN forma TEXT",
];

const SON: string[] = [
  "INSERT OR IGNORE INTO topics (id, slug, title, description, kind, is_open, sort) VALUES ('kat-forma', 'formalar', 'Formalar', 'Yeni çıkan formalar: tasarım, renk, hikâye. İstersen 10 üzerinden puan ver.', 'kategori', 1, 5)",
  `CREATE TABLE IF NOT EXISTS forma_puanlari (
    post_id TEXT NOT NULL, user_id TEXT NOT NULL, puan INTEGER NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now')), PRIMARY KEY (post_id, user_id))`,
  `CREATE TABLE IF NOT EXISTS karar_cevaplari (
    post_id TEXT NOT NULL, ziyaretci TEXT NOT NULL, x REAL NOT NULL, y REAL NOT NULL, ms INTEGER NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now')), PRIMARY KEY (post_id, ziyaretci))`,
  "CREATE INDEX IF NOT EXISTS idx_posts_oyuncu ON posts(oyuncu_id)",
  `CREATE TABLE IF NOT EXISTS oyuncular (
    id TEXT PRIMARY KEY, slug TEXT NOT NULL UNIQUE, ad TEXT NOT NULL, takim TEXT NOT NULL DEFAULT '',
    mevki TEXT NOT NULL, ayak TEXT NOT NULL DEFAULT 'sag', dogum_yili INTEGER, uyruk TEXT NOT NULL DEFAULT '',
    created_by TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT (datetime('now')))`,
  `CREATE TABLE IF NOT EXISTS oyuncu_raporlari (
    id TEXT PRIMARY KEY, oyuncu_id TEXT NOT NULL, user_id TEXT NOT NULL, puanlar TEXT NOT NULL,
    istatistik TEXT NOT NULL DEFAULT '{}', sezon TEXT NOT NULL DEFAULT '', mevcut REAL, potansiyel REAL,
    genel REAL, guclu TEXT NOT NULL DEFAULT '', zayif TEXT NOT NULL DEFAULT '', rapor TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL DEFAULT (datetime('now')), updated_at TEXT NOT NULL DEFAULT (datetime('now')),
    UNIQUE (oyuncu_id, user_id))`,
  "CREATE INDEX IF NOT EXISTS idx_raporlar_oyuncu ON oyuncu_raporlari(oyuncu_id)",
  "CREATE INDEX IF NOT EXISTS idx_raporlar_user ON oyuncu_raporlari(user_id)",
  `CREATE TABLE IF NOT EXISTS gorseller (
    id TEXT PRIMARY KEY, user_id TEXT NOT NULL, tur TEXT NOT NULL, mime TEXT NOT NULL,
    en INTEGER NOT NULL, boy INTEGER NOT NULL, boyut INTEGER NOT NULL, data BLOB NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now')))`,
  "CREATE INDEX IF NOT EXISTS idx_gorseller_user ON gorseller(user_id)",
  `CREATE TABLE IF NOT EXISTS meydanlar (
    id TEXT PRIMARY KEY, baslik TEXT NOT NULL, aciklama TEXT NOT NULL DEFAULT '', tahta TEXT NOT NULL,
    durum TEXT NOT NULL DEFAULT 'acik', bitis TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT (datetime('now')))`,
  `CREATE TABLE IF NOT EXISTS meydan_cevaplari (
    id TEXT PRIMARY KEY, meydan_id TEXT NOT NULL, user_id TEXT NOT NULL, board_id TEXT NOT NULL,
    aciklama TEXT NOT NULL DEFAULT '', created_at TEXT NOT NULL DEFAULT (datetime('now')), UNIQUE (meydan_id, user_id))`,
  `CREATE TABLE IF NOT EXISTS meydan_oylari (
    meydan_id TEXT NOT NULL, user_id TEXT NOT NULL, cevap_id TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now')), PRIMARY KEY (meydan_id, user_id))`,
  "CREATE UNIQUE INDEX IF NOT EXISTS idx_users_handle ON users(handle)",
  "CREATE INDEX IF NOT EXISTS idx_boards_klasor ON boards(user_id, klasor)",
];

async function kur(db: D1Database) {
  await db.batch(SEMA.map((s) => db.prepare(s)));
  for (const s of EKLER) {
    try {
      await db.prepare(s).run();
    } catch (err) {
      const m = err instanceof Error ? err.message : String(err);
      if (!/duplicate column/i.test(m)) throw err;
    }
  }
  await db.batch(SON.map((s) => db.prepare(s)));
}

let hazir: Promise<void> | null = null;

export function semaHazirla(db: D1Database | undefined): Promise<void> {
  if (!db) return Promise.resolve();
  if (!hazir) {
    hazir = kur(db).catch((err) => {
        hazir = null;
        throw err;
      });
  }
  return hazir;
}
