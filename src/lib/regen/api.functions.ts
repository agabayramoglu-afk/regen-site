import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { getCookie, setCookie } from "@tanstack/react-start/server";

import {
  aktifUye,
  handleAta,
  db,
  oturumAc,
  oturumKapat,
  rastgeleHex,
  sifreDogrula,
  sifreOzetle,
  uyeGerekli,
  yoneticiGerekli,
  type Uye,
} from "./auth.server";
import { tahtaTemizle, type Tahta } from "./board";
import { ozetCikar, slugYap } from "./metin";
import { FORMA_RENKLERI, HANDLE_KURALI, KAPAKLAR, SOSYAL_KURALI } from "./profil";
import { oyuncuOzetleri, type OyuncuMini } from "./oyuncu.server";

async function oyuncuMiniGetir(id: string): Promise<OyuncuMini | null> {
  const [ozet] = await oyuncuOzetleri("o.id = ?", [id]);
  if (ozet) return ozet;
  const o = await db().prepare("SELECT id, slug, ad, takim, mevki FROM oyuncular WHERE id = ?").bind(id).first<{ id: string; slug: string; ad: string; takim: string; mevki: string }>();
  return o ? { ...o, topluluk: {}, genel: null, raporSayisi: 0 } : null;
}

export type Konu = {
  id: string;
  slug: string;
  title: string;
  description: string;
  kind: "kategori" | "konu";
  is_open: number;
  yazi_sayisi: number;
};

export type YaziKart = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  status: string;
  featured: number;
  published_at: string | null;
  created_at: string;
  topic_title: string;
  topic_slug: string;
  topic_kind: string;
  author: string;
  author_handle: string | null;
  begeni: number;
  yorum: number;
  board_data: string | null;
  forma: string | null;
  forma_ort: number | null;
  forma_sayi: number;
};

export type Yorum = { id: string; body: string; created_at: string; author: string; author_handle: string | null; user_id: string };

const KART_SQL = `
  SELECT p.id, p.slug, p.title, p.excerpt, p.status, p.featured, p.published_at, p.created_at,
         t.title AS topic_title, t.slug AS topic_slug, t.kind AS topic_kind, u.name AS author, u.handle AS author_handle,
         (SELECT COUNT(*) FROM likes l WHERE l.post_id = p.id) AS begeni,
         (SELECT COUNT(*) FROM comments c WHERE c.post_id = p.id) AS yorum,
         b.data AS board_data, p.forma,
         (SELECT AVG(f.puan) FROM forma_puanlari f WHERE f.post_id = p.id) AS forma_ort,
         (SELECT COUNT(*) FROM forma_puanlari f WHERE f.post_id = p.id) AS forma_sayi
  FROM posts p
  JOIN topics t ON t.id = p.topic_id
  JOIN users u ON u.id = p.user_id
  LEFT JOIN boards b ON b.id = p.board_id`;

const KONU_SQL = `
  SELECT t.id, t.slug, t.title, t.description, t.kind, t.is_open,
         (SELECT COUNT(*) FROM posts p WHERE p.topic_id = t.id AND p.status = 'yayinda') AS yazi_sayisi
  FROM topics t`;

async function konular(sadeceAcik: boolean): Promise<Konu[]> {
  const r = await db()
    .prepare(`${KONU_SQL} ${sadeceAcik ? "WHERE t.is_open = 1" : ""} ORDER BY t.kind DESC, t.sort, t.created_at DESC`)
    .all<Konu>();
  return r.results;
}

/* ---------- Üyelik ---------- */

export const getMe = createServerFn({ method: "GET" }).handler(async (): Promise<Uye | null> => {
  try {
    return await aktifUye();
  } catch {
    return null;
  }
});

export const kayitOl = createServerFn({ method: "POST" })
  .validator(
    z.object({
      name: z.string().trim().min(2, "İsim en az 2 harf olmalı.").max(40),
      email: z.string().trim().toLowerCase().email("Geçerli bir e-posta yaz."),
      password: z.string().min(8, "Şifre en az 8 karakter olmalı.").max(200),
    }),
  )
  .handler(async ({ data }) => {
    const d = db();
    const var_ = await d.prepare("SELECT id FROM users WHERE email = ?").bind(data.email).first();
    if (var_) throw new Error("Bu e-posta ile zaten bir hesap var.");
    const sayi = await d.prepare("SELECT COUNT(*) AS n FROM users").first<{ n: number }>();
    const role = (sayi?.n ?? 0) === 0 ? "admin" : "uye";
    const { ozet, tuz } = await sifreOzetle(data.password);
    const id = rastgeleHex(12);
    await d
      .prepare("INSERT INTO users (id, email, name, password_hash, salt, role) VALUES (?, ?, ?, ?, ?, ?)")
      .bind(id, data.email, data.name, ozet, tuz, role)
      .run();
    await handleAta(id, data.name);
    await oturumAc(id);
    return { ok: true, role };
  });

export const girisYap = createServerFn({ method: "POST" })
  .validator(z.object({ email: z.string().trim().toLowerCase(), password: z.string().max(200) }))
  .handler(async ({ data }) => {
    const u = await db()
      .prepare("SELECT id, password_hash, salt FROM users WHERE email = ?")
      .bind(data.email)
      .first<{ id: string; password_hash: string; salt: string }>();
    if (!u || !(await sifreDogrula(data.password, u.password_hash, u.salt))) {
      throw new Error("E-posta ya da şifre hatalı.");
    }
    await oturumAc(u.id);
    return { ok: true };
  });

export const cikisYap = createServerFn({ method: "POST" }).handler(async () => {
  await oturumKapat();
  return { ok: true };
});

/* ---------- Yazılar ---------- */

export const anaSayfaVerisi = createServerFn({ method: "GET" }).handler(async () => {
  try {
    const yazilar = await db()
      .prepare(`${KART_SQL} WHERE p.status = 'yayinda' ORDER BY p.featured DESC, p.published_at DESC LIMIT 6`)
      .all<YaziKart>();
    return { yazilar: yazilar.results, konular: await konular(true) };
  } catch {
    return { yazilar: [] as YaziKart[], konular: [] as Konu[] };
  }
});

export const yazilariListele = createServerFn({ method: "GET" })
  .validator(z.object({ konu: z.string().max(80).optional() }))
  .handler(async ({ data }) => {
    const tumKonular = await konular(false);
    const secili = data.konu ? tumKonular.find((k) => k.slug === data.konu) ?? null : null;
    const sorgu = secili
      ? db().prepare(`${KART_SQL} WHERE p.status = 'yayinda' AND p.topic_id = ? ORDER BY p.published_at DESC LIMIT 60`).bind(secili.id)
      : db().prepare(`${KART_SQL} WHERE p.status = 'yayinda' ORDER BY p.published_at DESC LIMIT 60`);
    const r = await sorgu.all<YaziKart>();
    return { yazilar: r.results, konular: tumKonular, secili };
  });

export const yaziGetir = createServerFn({ method: "GET" })
  .validator(z.object({ slug: z.string().max(120) }))
  .handler(async ({ data }) => {
    const uye = await aktifUye();
    const yazi = await db()
      .prepare(`${KART_SQL.replace("p.excerpt,", "p.excerpt, p.body, p.user_id, p.board_id, p.oyuncu_id, p.karar,")} WHERE p.slug = ?`)
      .bind(data.slug)
      .first<YaziKart & { body: string; user_id: string; board_id: string | null; oyuncu_id: string | null; karar: string | null }>();
    if (!yazi) return null;
    const benim = uye?.id === yazi.user_id;
    const yonetici = uye?.role === "admin";
    if (yazi.status !== "yayinda" && !benim && !yonetici) return null;
    const yorumlar = await db()
      .prepare(
        `SELECT c.id, c.body, c.created_at, c.user_id, u.name AS author, u.handle AS author_handle FROM comments c
         JOIN users u ON u.id = c.user_id WHERE c.post_id = ? ORDER BY c.created_at ASC LIMIT 200`,
      )
      .bind(yazi.id)
      .all<Yorum>();
    const begendim = uye
      ? !!(await db().prepare("SELECT 1 FROM likes WHERE post_id = ? AND user_id = ?").bind(yazi.id, uye.id).first())
      : false;
    const oyuncu = yazi.oyuncu_id ? await oyuncuMiniGetir(yazi.oyuncu_id) : null;
    let karar: KararAni | null = null;
    try {
      karar = yazi.karar ? (JSON.parse(yazi.karar) as KararAni) : null;
    } catch {
      karar = null;
    }
    const formaPuan = yazi.forma ? await formaPuanBilgisi(yazi.id, uye?.id ?? null) : null;
    const kararSonucu = karar ? await kararSonuclari(yazi.id, karar, (await ziyaretciKimligi(false)) ?? null) : null;
    return {
      yazi: { ...yazi, karar: undefined },
      karar,
      kararSonucu: kararSonucu?.benim ? kararSonucu : null,
      oyuncu,
      formaPuan,
      yorumlar: yorumlar.results,
      begendim,
      benim,
      yonetici,
      girisli: !!uye,
      uyeId: uye?.id ?? null,
    };
  });

export const FORMA_TURLERI = ["ic", "deplasman", "ucuncu", "kaleci", "ozel"] as const;
export type FormaBilgisi = {
  takim: string;
  sezon: string;
  tur: (typeof FORMA_TURLERI)[number];
  marka: string;
  gorsel: string | null;
  puan: number | null;
};

async function formaPuanBilgisi(postId: string, userId: string | null) {
  const r = await db().prepare("SELECT user_id, puan FROM forma_puanlari WHERE post_id = ?").bind(postId).all<{ user_id: string; puan: number }>();
  const dagilim = Array.from({ length: 10 }, (_, i) => r.results.filter((x) => x.puan === i + 1).length);
  const toplam = r.results.reduce((a, b) => a + b.puan, 0);
  return {
    ortalama: r.results.length ? toplam / r.results.length : null,
    sayi: r.results.length,
    dagilim,
    benim: userId ? (r.results.find((x) => x.user_id === userId)?.puan ?? null) : null,
  };
}

export const formaPuanla = createServerFn({ method: "POST" })
  .validator(z.object({ postId: z.string().max(40), puan: z.number().int().min(1).max(10).nullable() }))
  .handler(async ({ data }) => {
    const uye = await uyeGerekli();
    const p = await db().prepare("SELECT forma, user_id, status FROM posts WHERE id = ?").bind(data.postId).first<{ forma: string | null; user_id: string; status: string }>();
    if (!p?.forma) throw new Error("Bu yazıda puanlanacak forma yok.");
    if (p.user_id === uye.id) throw new Error("Kendi formana puanını yazarken verdin; okur puanları başkalarının.");
    if (data.puan === null) {
      await db().prepare("DELETE FROM forma_puanlari WHERE post_id = ? AND user_id = ?").bind(data.postId, uye.id).run();
    } else {
      await db()
        .prepare(
          `INSERT INTO forma_puanlari (post_id, user_id, puan) VALUES (?, ?, ?)
           ON CONFLICT(post_id, user_id) DO UPDATE SET puan = excluded.puan, created_at = datetime('now')`,
        )
        .bind(data.postId, uye.id, data.puan)
        .run();
    }
    return formaPuanBilgisi(data.postId, uye.id);
  });

export type KararAni = { soru: string; sure: 2 | 3 | 5; cevap: [number, number] | null; aciklama: string };
export type KararSonucu = {
  noktalar: [number, number][];
  sayi: number;
  ortalamaMs: number | null;
  benim: { x: number; y: number; ms: number } | null;
  yazarYakinYuzde: number | null;
};

const ZIYARETCI_CEREZ = "regen_z";

async function ziyaretciKimligi(olustur: boolean) {
  const uye = await aktifUye();
  if (uye) return `u:${uye.id}`;
  let z = getCookie(ZIYARETCI_CEREZ);
  if (!z || !/^[a-f0-9]{24}$/.test(z)) {
    if (!olustur) return null;
    z = rastgeleHex(12);
    setCookie(ZIYARETCI_CEREZ, z, { httpOnly: true, sameSite: "lax", secure: true, path: "/", maxAge: 60 * 60 * 24 * 365 });
  }
  return `z:${z}`;
}

async function kararSonuclari(postId: string, karar: KararAni, ziyaretci: string | null): Promise<KararSonucu> {
  const r = await db()
    .prepare("SELECT ziyaretci, x, y, ms FROM karar_cevaplari WHERE post_id = ? ORDER BY created_at DESC LIMIT 3000")
    .bind(postId)
    .all<{ ziyaretci: string; x: number; y: number; ms: number }>();
  const benim = ziyaretci ? (r.results.find((x) => x.ziyaretci === ziyaretci) ?? null) : null;
  const ms = r.results.map((x) => x.ms);
  const yakin = karar.cevap
    ? r.results.filter((x) => Math.hypot(x.x - karar.cevap![0], x.y - karar.cevap![1]) <= 8).length
    : 0;
  return {
    noktalar: r.results.map((x) => [x.x, x.y]),
    sayi: r.results.length,
    ortalamaMs: ms.length ? Math.round(ms.reduce((a, b) => a + b, 0) / ms.length) : null,
    benim: benim ? { x: benim.x, y: benim.y, ms: benim.ms } : null,
    yazarYakinYuzde: karar.cevap && r.results.length ? Math.round((yakin / r.results.length) * 100) : null,
  };
}

export const kararCevapla = createServerFn({ method: "POST" })
  .validator(z.object({ postId: z.string().max(40), x: z.number().min(-5).max(110), y: z.number().min(-5).max(200), ms: z.number().int().min(0).max(60000) }))
  .handler(async ({ data }) => {
    const p = await db().prepare("SELECT karar, status FROM posts WHERE id = ?").bind(data.postId).first<{ karar: string | null; status: string }>();
    if (!p?.karar) throw new Error("Bu yazıda karar anı yok.");
    const karar = JSON.parse(p.karar) as KararAni;
    const ziyaretci = (await ziyaretciKimligi(true))!;
    await db()
      .prepare("INSERT OR IGNORE INTO karar_cevaplari (post_id, ziyaretci, x, y, ms) VALUES (?, ?, ?, ?, ?)")
      .bind(data.postId, ziyaretci, Math.round(data.x * 10) / 10, Math.round(data.y * 10) / 10, data.ms)
      .run();
    return kararSonuclari(data.postId, karar, ziyaretci);
  });

export const yaziGonder = createServerFn({ method: "POST" })
  .validator(
    z.object({
      title: z.string().trim().min(6, "Başlık en az 6 karakter olmalı.").max(110),
      topicId: z.string().max(40),
      body: z.string().trim().min(200, "Yazı en az 200 karakter olmalı.").max(30000),
      boardId: z.string().max(40).nullable(),
      oyuncuId: z.string().max(40).nullable().optional(),
      karar: z
        .object({
          soru: z.string().trim().min(5, "Karar anı sorusu çok kısa.").max(140),
          sure: z.union([z.literal(2), z.literal(3), z.literal(5)]),
          cevap: z.tuple([z.number().min(-5).max(110), z.number().min(-5).max(200)]).nullable(),
          aciklama: z.string().trim().max(400),
        })
        .nullable()
        .optional(),
      forma: z
        .object({
          takim: z.string().trim().min(2, "Formanın takımını yaz.").max(60),
          sezon: z.string().trim().max(20),
          tur: z.enum(FORMA_TURLERI),
          marka: z.string().trim().max(40),
          gorsel: z.string().regex(/^[a-f0-9]{8,40}$/).nullable(),
          puan: z.number().int().min(1).max(10).nullable(),
        })
        .nullable()
        .optional(),
    }),
  )
  .handler(async ({ data }) => {
    const uye = await uyeGerekli();
    const d = db();
    if (data.forma?.gorsel) {
      const g = await d.prepare("SELECT user_id FROM gorseller WHERE id = ?").bind(data.forma.gorsel).first<{ user_id: string }>();
      if (!g || g.user_id !== uye.id) throw new Error("Forma görseli bulunamadı; yeniden yükle.");
    }
    if (data.karar && !data.boardId) throw new Error("Karar anı için yazıya bir çizim eklemelisin.");
    if (data.oyuncuId) {
      const o = await d.prepare("SELECT 1 FROM oyuncular WHERE id = ?").bind(data.oyuncuId).first();
      if (!o) throw new Error("Seçilen oyuncu bulunamadı.");
    }
    const konu = await d.prepare("SELECT id, is_open FROM topics WHERE id = ?").bind(data.topicId).first<{ id: string; is_open: number }>();
    if (!konu || konu.is_open !== 1) throw new Error("Bu konu şu an yazıya kapalı.");
    if (data.boardId) {
      const b = await d.prepare("SELECT user_id FROM boards WHERE id = ?").bind(data.boardId).first<{ user_id: string }>();
      if (!b || b.user_id !== uye.id) throw new Error("Eklemek istediğin çizim bulunamadı.");
    }
    const yonetici = uye.role === "admin";
    const slug = `${slugYap(data.title) || "yazi"}-${rastgeleHex(3)}`;
    const status = yonetici ? "yayinda" : "beklemede";
    await d
      .prepare(
        `INSERT INTO posts (id, slug, user_id, topic_id, title, excerpt, body, board_id, status, oyuncu_id, karar, forma, published_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ${yonetici ? "datetime('now')" : "NULL"})`,
      )
      .bind(
        rastgeleHex(12), slug, uye.id, konu.id, data.title, ozetCikar(data.body), data.body, data.boardId, status,
        data.oyuncuId ?? null, data.karar ? JSON.stringify(data.karar) : null, data.forma ? JSON.stringify(data.forma) : null,
      )
      .run();
    return { slug, status };
  });

export const begen = createServerFn({ method: "POST" })
  .validator(z.object({ postId: z.string().max(40) }))
  .handler(async ({ data }) => {
    const uye = await uyeGerekli();
    const d = db();
    const var_ = await d.prepare("SELECT 1 FROM likes WHERE post_id = ? AND user_id = ?").bind(data.postId, uye.id).first();
    if (var_) await d.prepare("DELETE FROM likes WHERE post_id = ? AND user_id = ?").bind(data.postId, uye.id).run();
    else await d.prepare("INSERT INTO likes (post_id, user_id) VALUES (?, ?)").bind(data.postId, uye.id).run();
    const n = await d.prepare("SELECT COUNT(*) AS n FROM likes WHERE post_id = ?").bind(data.postId).first<{ n: number }>();
    return { begendim: !var_, sayi: n?.n ?? 0 };
  });

export const yorumYap = createServerFn({ method: "POST" })
  .validator(z.object({ postId: z.string().max(40), body: z.string().trim().min(2, "Yorum çok kısa.").max(2000) }))
  .handler(async ({ data }) => {
    const uye = await uyeGerekli();
    const yazi = await db().prepare("SELECT status FROM posts WHERE id = ?").bind(data.postId).first<{ status: string }>();
    if (!yazi || yazi.status !== "yayinda") throw new Error("Bu yazıya yorum yapılamıyor.");
    await db()
      .prepare("INSERT INTO comments (id, post_id, user_id, body) VALUES (?, ?, ?, ?)")
      .bind(rastgeleHex(12), data.postId, uye.id, data.body)
      .run();
    return { ok: true };
  });

export const yorumSil = createServerFn({ method: "POST" })
  .validator(z.object({ id: z.string().max(40) }))
  .handler(async ({ data }) => {
    const uye = await uyeGerekli();
    const y = await db().prepare("SELECT user_id FROM comments WHERE id = ?").bind(data.id).first<{ user_id: string }>();
    if (!y) return { ok: true };
    if (y.user_id !== uye.id && uye.role !== "admin") throw new Error("Bu yorumu silemezsin.");
    await db().prepare("DELETE FROM comments WHERE id = ?").bind(data.id).run();
    return { ok: true };
  });

export const konulariGetir = createServerFn({ method: "GET" }).handler(async () => {
  return { konular: await konular(true) };
});

export const yazmaVerisi = createServerFn({ method: "GET" }).handler(async () => {
  const uye = await aktifUye();
  const acik = await konular(true);
  if (!uye) return { girisli: false, konular: acik, tahtalar: [] as { id: string; title: string; kind: string }[], oyuncular: [] as { id: string; ad: string; takim: string }[] };
  const t = await db()
    .prepare("SELECT id, title, kind FROM boards WHERE user_id = ? ORDER BY updated_at DESC LIMIT 50")
    .bind(uye.id)
    .all<{ id: string; title: string; kind: string }>();
  const o = await db().prepare("SELECT id, ad, takim FROM oyuncular ORDER BY ad LIMIT 1500").all<{ id: string; ad: string; takim: string }>();
  return { girisli: true, konular: acik, tahtalar: t.results, oyuncular: o.results };
});

/* ---------- Tahtalar ---------- */

export const tahtaKaydet = createServerFn({ method: "POST" })
  .validator(
    z.object({
      id: z.string().max(40).nullable(),
      title: z.string().trim().min(2, "Çizime kısa bir isim ver.").max(80),
      data: z.unknown(),
      isPublic: z.boolean(),
      klasor: z.string().trim().max(40).optional(),
      notlar: z.string().trim().max(2000).optional(),
      sabit: z.boolean().optional(),
    }),
  )
  .handler(async ({ data }) => {
    const uye = await uyeGerekli();
    const klasor = data.klasor ?? "";
    const notlar = data.notlar ?? "";
    const sabit = data.sabit ? 1 : 0;
    const tahta = tahtaTemizle(data.data);
    if (!tahta) throw new Error("Çizim okunamadı.");
    const json = JSON.stringify(tahta);
    if (json.length > 250000) throw new Error("Çizim çok büyük; bölge boyamayı biraz azalt.");
    const d = db();
    if (data.id) {
      const var_ = await d.prepare("SELECT user_id FROM boards WHERE id = ?").bind(data.id).first<{ user_id: string }>();
      if (var_ && var_.user_id === uye.id) {
        await d
          .prepare(
            "UPDATE boards SET title = ?, data = ?, kind = ?, is_public = ?, klasor = ?, notlar = ?, sabit = ?, updated_at = datetime('now') WHERE id = ?",
          )
          .bind(data.title, json, tahta.tur, data.isPublic ? 1 : 0, klasor, notlar, sabit, data.id)
          .run();
        return { id: data.id };
      }
    }
    const id = rastgeleHex(10);
    await d
      .prepare("INSERT INTO boards (id, user_id, kind, title, data, is_public, klasor, notlar, sabit) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)")
      .bind(id, uye.id, tahta.tur, data.title, json, data.isPublic ? 1 : 0, klasor, notlar, sabit)
      .run();
    return { id };
  });

export const tahtaGetir = createServerFn({ method: "GET" })
  .validator(z.object({ id: z.string().max(40) }))
  .handler(async ({ data }) => {
    const uye = await aktifUye();
    const r = await db()
      .prepare(
        `SELECT b.id, b.title, b.kind, b.data, b.is_public, b.user_id, b.updated_at, b.klasor, b.notlar, b.sabit,
                u.name AS author, u.handle AS author_handle
         FROM boards b JOIN users u ON u.id = b.user_id WHERE b.id = ?`,
      )
      .bind(data.id)
      .first<{
        id: string; title: string; kind: string; data: string; is_public: number; user_id: string; updated_at: string;
        klasor: string; notlar: string; sabit: number; author: string; author_handle: string | null;
      }>();
    if (!r) return null;
    const benim = uye?.id === r.user_id;
    if (r.is_public !== 1 && !benim) return null;
    let tahta: Tahta | null = null;
    try {
      tahta = tahtaTemizle(JSON.parse(r.data));
    } catch {
      tahta = null;
    }
    if (!tahta) return null;
    return {
      id: r.id,
      title: r.title,
      author: r.author,
      authorHandle: r.author_handle,
      updated_at: r.updated_at,
      isPublic: r.is_public === 1,
      klasor: r.klasor,
      notlar: r.notlar,
      sabit: r.sabit === 1,
      benim,
      tahta,
    };
  });

export const profilVerisi = createServerFn({ method: "GET" }).handler(async () => {
  const uye = await aktifUye();
  if (!uye) return null;
  const yazilar = await db()
    .prepare(`${KART_SQL} WHERE p.user_id = ? ORDER BY p.created_at DESC LIMIT 100`)
    .bind(uye.id)
    .all<YaziKart>();
  const tahtalar = await db()
    .prepare("SELECT id, title, kind, is_public, updated_at, data, klasor, notlar, sabit FROM boards WHERE user_id = ? ORDER BY updated_at DESC LIMIT 200")
    .bind(uye.id)
    .all<TahtaOzet>();
  return { uye, yazilar: yazilar.results, tahtalar: tahtalar.results };
});

/* ---------- Profil ---------- */

export type TahtaOzet = {
  id: string;
  title: string;
  kind: string;
  is_public: number;
  updated_at: string;
  data: string;
  klasor: string;
  notlar: string;
  sabit: number;
};

export type ProfilBilgisi = {
  id: string;
  name: string;
  handle: string;
  role: string;
  bio: string;
  favori_takim: string;
  favori_dizilis: string;
  favori_oyuncu: string;
  renk: string;
  forma_no: string;
  kapak: string;
  konum: string;
  instagram: string;
  x_hesabi: string;
  youtube: string;
  kapak_gorsel: string;
  goruntulenme: number;
  created_at: string;
};

const PROFIL_ALANLARI =
  "id, name, handle, role, bio, favori_takim, favori_dizilis, favori_oyuncu, renk, forma_no, kapak, konum, instagram, x_hesabi, youtube, kapak_gorsel, goruntulenme, created_at";

export const profilGetir = createServerFn({ method: "GET" })
  .validator(z.object({ handle: z.string().max(40) }))
  .handler(async ({ data }) => {
    const uye = await aktifUye();
    const p = await db()
      .prepare(`SELECT ${PROFIL_ALANLARI} FROM users WHERE handle = ?`)
      .bind(data.handle.toLowerCase())
      .first<ProfilBilgisi>();
    if (!p) return null;
    const benim = uye?.id === p.id;
    if (!benim) {
      await db().prepare("UPDATE users SET goruntulenme = goruntulenme + 1 WHERE id = ?").bind(p.id).run();
      p.goruntulenme = 0;
    }
    const yazilar = await db()
      .prepare(`${KART_SQL} WHERE p.user_id = ? AND p.status = 'yayinda' ORDER BY p.published_at DESC LIMIT 60`)
      .bind(p.id)
      .all<YaziKart>();
    const tahtalar = await db()
      .prepare(
        `SELECT id, title, kind, is_public, updated_at, data, klasor, notlar, sabit FROM boards
         WHERE user_id = ? ${benim ? "" : "AND is_public = 1"} ORDER BY sabit DESC, updated_at DESC LIMIT 200`,
      )
      .bind(p.id)
      .all<TahtaOzet>();
    const begeni = await db()
      .prepare("SELECT COUNT(*) AS n FROM likes l JOIN posts p ON p.id = l.post_id WHERE p.user_id = ? AND p.status = 'yayinda'")
      .bind(p.id)
      .first<{ n: number }>();
    return { profil: p, benim, yazilar: yazilar.results, tahtalar: tahtalar.results, begeniToplam: begeni?.n ?? 0 };
  });

export const profilAyarlari = createServerFn({ method: "GET" }).handler(async () => {
  const uye = await aktifUye();
  if (!uye) return null;
  return await db().prepare(`SELECT ${PROFIL_ALANLARI} FROM users WHERE id = ?`).bind(uye.id).first<ProfilBilgisi>();
});

const sosyal = z
  .string()
  .trim()
  .transform((v) => v.replace(/^https?:\/\/[^/]+\//, "").replace(/^@/, "").replace(/[/?#].*$/, ""))
  .refine((v) => SOSYAL_KURALI.test(v), "Sosyal medya kullanıcı adında yalnızca harf, rakam, nokta, tire ve alt çizgi olabilir.");

export const profilKaydet = createServerFn({ method: "POST" })
  .validator(
    z.object({
      name: z.string().trim().min(2, "İsim en az 2 harf olmalı.").max(40),
      handle: z
        .string()
        .trim()
        .toLowerCase()
        .refine((v) => HANDLE_KURALI.test(v), "Kullanıcı adı 3-24 karakter olmalı; yalnızca küçük harf, rakam ve alt çizgi."),
      bio: z.string().trim().max(400),
      favori_takim: z.string().trim().max(40),
      favori_dizilis: z.string().trim().max(12),
      favori_oyuncu: z.string().trim().max(40),
      renk: z.string().refine((v) => FORMA_RENKLERI.some((r) => r.id === v)),
      forma_no: z.string().trim().regex(/^\d{0,2}$/, "Forma numarası en fazla 2 haneli olmalı."),
      kapak: z.string().refine((v) => v === "gorsel" || KAPAKLAR.some((k) => k.id === v)),
      kapak_gorsel: z.string().regex(/^([a-f0-9]{8,40})?$/),
      konum: z.string().trim().max(40),
      instagram: sosyal,
      x_hesabi: sosyal,
      youtube: sosyal,
    }),
  )
  .handler(async ({ data }) => {
    const uye = await uyeGerekli();
    const d = db();
    const sahip = await d.prepare("SELECT id FROM users WHERE handle = ?").bind(data.handle).first<{ id: string }>();
    if (sahip && sahip.id !== uye.id) throw new Error("Bu kullanıcı adı alınmış, başka bir tane dene.");
    if (data.kapak_gorsel) {
      const g = await d.prepare("SELECT user_id FROM gorseller WHERE id = ?").bind(data.kapak_gorsel).first<{ user_id: string }>();
      if (!g || g.user_id !== uye.id) throw new Error("Kapak görseli bulunamadı; yeniden yükle.");
    }
    const kapak = data.kapak === "gorsel" && !data.kapak_gorsel ? "kor" : data.kapak;
    await d
      .prepare(
        `UPDATE users SET name = ?, handle = ?, bio = ?, favori_takim = ?, favori_dizilis = ?, favori_oyuncu = ?,
         renk = ?, forma_no = ?, kapak = ?, konum = ?, instagram = ?, x_hesabi = ?, youtube = ?, kapak_gorsel = ? WHERE id = ?`,
      )
      .bind(
        data.name, data.handle, data.bio, data.favori_takim, data.favori_dizilis, data.favori_oyuncu,
        data.renk, data.forma_no, kapak, data.konum, data.instagram, data.x_hesabi, data.youtube, data.kapak_gorsel, uye.id,
      )
      .run();
    return { handle: data.handle };
  });

export const tahtaVitrin = createServerFn({ method: "POST" })
  .validator(z.object({ id: z.string().max(40), sabit: z.boolean() }))
  .handler(async ({ data }) => {
    const uye = await uyeGerekli();
    await db().prepare("UPDATE boards SET sabit = ? WHERE id = ? AND user_id = ?").bind(data.sabit ? 1 : 0, data.id, uye.id).run();
    return { ok: true };
  });

export const tahtaSil = createServerFn({ method: "POST" })
  .validator(z.object({ id: z.string().max(40) }))
  .handler(async ({ data }) => {
    const uye = await uyeGerekli();
    await db().prepare("UPDATE posts SET board_id = NULL WHERE board_id = ? AND user_id = ?").bind(data.id, uye.id).run();
    await db().prepare("DELETE FROM boards WHERE id = ? AND user_id = ?").bind(data.id, uye.id).run();
    return { ok: true };
  });

/* ---------- Sunum ---------- */

export const sunumVerisi = createServerFn({ method: "GET" })
  .validator(z.object({ handle: z.string().max(40), klasor: z.string().max(40).optional() }))
  .handler(async ({ data }) => {
    const uye = await aktifUye();
    const p = await db()
      .prepare("SELECT id, name, handle, renk, forma_no FROM users WHERE handle = ?")
      .bind(data.handle.toLowerCase())
      .first<{ id: string; name: string; handle: string; renk: string; forma_no: string }>();
    if (!p) return null;
    const benim = uye?.id === p.id;
    const kosul = [`user_id = ?`, benim ? "" : "is_public = 1", data.klasor !== undefined ? "klasor = ?" : ""].filter(Boolean).join(" AND ");
    const baglar: unknown[] = [p.id];
    if (data.klasor !== undefined) baglar.push(data.klasor);
    const r = await db()
      .prepare(`SELECT id, title, kind, data, notlar, klasor FROM boards WHERE ${kosul} ORDER BY sabit DESC, updated_at DESC LIMIT 60`)
      .bind(...baglar)
      .all<{ id: string; title: string; kind: string; data: string; notlar: string; klasor: string }>();
    const slaytlar = r.results.flatMap((b) => {
      try {
        const tahta = tahtaTemizle(JSON.parse(b.data));
        return tahta ? [{ id: b.id, title: b.title, notlar: b.notlar, klasor: b.klasor, tahta }] : [];
      } catch {
        return [];
      }
    });
    return { profil: p, klasor: data.klasor ?? null, slaytlar };
  });

/* ---------- Haftalık meydan okuması ---------- */

export type MeydanOzet = {
  id: string;
  baslik: string;
  aciklama: string;
  durum: "acik" | "kapali";
  bitis: string;
  created_at: string;
  cevap_sayisi: number;
};

export type MeydanCevap = {
  id: string;
  user_id: string;
  board_id: string;
  aciklama: string;
  created_at: string;
  author: string;
  author_handle: string | null;
  renk: string;
  forma_no: string;
  board_title: string;
  tahta: Tahta | null;
  oy: number;
};

const MEYDAN_SQL = `SELECT m.id, m.baslik, m.aciklama, m.durum, m.bitis, m.created_at,
  (SELECT COUNT(*) FROM meydan_cevaplari c WHERE c.meydan_id = m.id) AS cevap_sayisi FROM meydanlar m`;

export const meydanlariListele = createServerFn({ method: "GET" }).handler(async () => {
  const r = await db().prepare(`${MEYDAN_SQL} ORDER BY m.created_at DESC LIMIT 60`).all<MeydanOzet>();
  return r.results;
});

export const meydanGetir = createServerFn({ method: "GET" })
  .validator(z.object({ id: z.string().max(40) }))
  .handler(async ({ data }) => {
    const uye = await aktifUye();
    const d = db();
    const m = await d.prepare(`${MEYDAN_SQL} WHERE m.id = ?`).bind(data.id).first<MeydanOzet>();
    if (!m) return null;
    const ham = await d.prepare("SELECT tahta FROM meydanlar WHERE id = ?").bind(data.id).first<{ tahta: string }>();
    let tahta: Tahta | null = null;
    try {
      tahta = tahtaTemizle(JSON.parse(ham?.tahta ?? "null"));
    } catch {
      tahta = null;
    }
    const r = await d
      .prepare(
        `SELECT c.id, c.user_id, c.board_id, c.aciklama, c.created_at, u.name AS author, u.handle AS author_handle,
                u.renk, u.forma_no, b.title AS board_title, b.data AS board_data,
                (SELECT COUNT(*) FROM meydan_oylari o WHERE o.cevap_id = c.id) AS oy
         FROM meydan_cevaplari c JOIN users u ON u.id = c.user_id JOIN boards b ON b.id = c.board_id
         WHERE c.meydan_id = ? ORDER BY oy DESC, c.created_at ASC`,
      )
      .bind(data.id)
      .all<Omit<MeydanCevap, "tahta"> & { board_data: string }>();
    const cevaplar: MeydanCevap[] = r.results.map(({ board_data, ...c }) => {
      let t: Tahta | null = null;
      try {
        t = tahtaTemizle(JSON.parse(board_data));
      } catch {
        t = null;
      }
      return { ...c, tahta: t };
    });
    const oyum = uye
      ? await d.prepare("SELECT cevap_id FROM meydan_oylari WHERE meydan_id = ? AND user_id = ?").bind(data.id, uye.id).first<{ cevap_id: string }>()
      : null;
    const benimkiler = uye
      ? (
          await d
            .prepare("SELECT id, title FROM boards WHERE user_id = ? AND kind = 'taktik' ORDER BY updated_at DESC LIMIT 50")
            .bind(uye.id)
            .all<{ id: string; title: string }>()
        ).results
      : [];
    const acik = m.durum === "acik" && m.bitis >= new Date().toISOString().slice(0, 10);
    return {
      meydan: { ...m, acik },
      tahta,
      cevaplar,
      oyum: oyum?.cevap_id ?? null,
      benimCevabim: uye ? (cevaplar.find((c) => c.user_id === uye.id) ?? null) : null,
      benimkiler,
      girisli: !!uye,
      yonetici: uye?.role === "admin",
    };
  });

export const meydanOlustur = createServerFn({ method: "POST" })
  .validator(
    z.object({
      baslik: z.string().trim().min(4, "Başlık en az 4 karakter olmalı.").max(90),
      aciklama: z.string().trim().max(600),
      boardId: z.string().max(40),
      gun: z.number().int().min(1).max(30),
    }),
  )
  .handler(async ({ data }) => {
    const uye = await yoneticiGerekli();
    const b = await db().prepare("SELECT data, user_id FROM boards WHERE id = ?").bind(data.boardId).first<{ data: string; user_id: string }>();
    if (!b || b.user_id !== uye.id) throw new Error("Pozisyon için kendi kayıtlı çizimlerinden birini seç.");
    const tahta = tahtaTemizle(JSON.parse(b.data));
    if (!tahta) throw new Error("Çizim okunamadı.");
    const bitis = new Date(Date.now() + data.gun * 86400000).toISOString().slice(0, 10);
    const id = rastgeleHex(8);
    await db()
      .prepare("INSERT INTO meydanlar (id, baslik, aciklama, tahta, durum, bitis) VALUES (?, ?, ?, ?, 'acik', ?)")
      .bind(id, data.baslik, data.aciklama, JSON.stringify(tahta), bitis)
      .run();
    return { id };
  });

export const meydanKapat = createServerFn({ method: "POST" })
  .validator(z.object({ id: z.string().max(40), acik: z.boolean() }))
  .handler(async ({ data }) => {
    await yoneticiGerekli();
    await db().prepare("UPDATE meydanlar SET durum = ? WHERE id = ?").bind(data.acik ? "acik" : "kapali", data.id).run();
    return { ok: true };
  });

async function meydanAcikMi(id: string) {
  const m = await db().prepare("SELECT durum, bitis FROM meydanlar WHERE id = ?").bind(id).first<{ durum: string; bitis: string }>();
  if (!m) throw new Error("Meydan okuması bulunamadı.");
  if (m.durum !== "acik" || m.bitis < new Date().toISOString().slice(0, 10)) throw new Error("Bu meydan okuması kapandı.");
}

export const meydanCevapla = createServerFn({ method: "POST" })
  .validator(z.object({ meydanId: z.string().max(40), boardId: z.string().max(40), aciklama: z.string().trim().max(600) }))
  .handler(async ({ data }) => {
    const uye = await uyeGerekli();
    await meydanAcikMi(data.meydanId);
    const d = db();
    const b = await d.prepare("SELECT user_id FROM boards WHERE id = ?").bind(data.boardId).first<{ user_id: string }>();
    if (!b || b.user_id !== uye.id) throw new Error("Kendi çizimlerinden birini seçmelisin.");
    // Cevap herkese görüneceği için çizim herkese açık yapılır.
    await d.prepare("UPDATE boards SET is_public = 1 WHERE id = ?").bind(data.boardId).run();
    await d
      .prepare(
        `INSERT INTO meydan_cevaplari (id, meydan_id, user_id, board_id, aciklama) VALUES (?, ?, ?, ?, ?)
         ON CONFLICT(meydan_id, user_id) DO UPDATE SET board_id = excluded.board_id, aciklama = excluded.aciklama, created_at = datetime('now')`,
      )
      .bind(rastgeleHex(8), data.meydanId, uye.id, data.boardId, data.aciklama)
      .run();
    return { ok: true };
  });

export const meydanOyla = createServerFn({ method: "POST" })
  .validator(z.object({ meydanId: z.string().max(40), cevapId: z.string().max(40) }))
  .handler(async ({ data }) => {
    const uye = await uyeGerekli();
    await meydanAcikMi(data.meydanId);
    const d = db();
    const c = await d
      .prepare("SELECT user_id FROM meydan_cevaplari WHERE id = ? AND meydan_id = ?")
      .bind(data.cevapId, data.meydanId)
      .first<{ user_id: string }>();
    if (!c) throw new Error("Cevap bulunamadı.");
    if (c.user_id === uye.id) throw new Error("Kendi cevabına oy veremezsin.");
    await d
      .prepare(
        `INSERT INTO meydan_oylari (meydan_id, user_id, cevap_id) VALUES (?, ?, ?)
         ON CONFLICT(meydan_id, user_id) DO UPDATE SET cevap_id = excluded.cevap_id, created_at = datetime('now')`,
      )
      .bind(data.meydanId, uye.id, data.cevapId)
      .run();
    return { ok: true };
  });

/* ---------- Yönetim ---------- */

export const yonetimVerisi = createServerFn({ method: "GET" }).handler(async () => {
  const uye = await aktifUye();
  if (!uye || uye.role !== "admin") return null;
  const bekleyen = await db().prepare(`${KART_SQL} WHERE p.status = 'beklemede' ORDER BY p.created_at ASC LIMIT 100`).all<YaziKart>();
  const yayinda = await db().prepare(`${KART_SQL} WHERE p.status = 'yayinda' ORDER BY p.published_at DESC LIMIT 40`).all<YaziKart>();
  const uyeSayisi = await db().prepare("SELECT COUNT(*) AS n FROM users").first<{ n: number }>();
  const meydanlar = await db().prepare(`${MEYDAN_SQL} ORDER BY m.created_at DESC LIMIT 20`).all<MeydanOzet>();
  const cizimlerim = await db()
    .prepare("SELECT id, title FROM boards WHERE user_id = ? AND kind = 'taktik' ORDER BY updated_at DESC LIMIT 50")
    .bind(uye.id)
    .all<{ id: string; title: string }>();
  return {
    bekleyen: bekleyen.results,
    yayinda: yayinda.results,
    konular: await konular(false),
    uyeSayisi: uyeSayisi?.n ?? 0,
    meydanlar: meydanlar.results,
    cizimlerim: cizimlerim.results,
  };
});

export const yaziDurumu = createServerFn({ method: "POST" })
  .validator(z.object({ id: z.string().max(40), status: z.enum(["yayinda", "reddedildi", "beklemede"]) }))
  .handler(async ({ data }) => {
    await yoneticiGerekli();
    await db()
      .prepare(
        `UPDATE posts SET status = ?, published_at = CASE WHEN ? = 'yayinda' THEN COALESCE(published_at, datetime('now')) ELSE published_at END WHERE id = ?`,
      )
      .bind(data.status, data.status, data.id)
      .run();
    return { ok: true };
  });

export const yaziOneCikar = createServerFn({ method: "POST" })
  .validator(z.object({ id: z.string().max(40), featured: z.boolean() }))
  .handler(async ({ data }) => {
    await yoneticiGerekli();
    await db().prepare("UPDATE posts SET featured = ? WHERE id = ?").bind(data.featured ? 1 : 0, data.id).run();
    return { ok: true };
  });

export const konuKaydet = createServerFn({ method: "POST" })
  .validator(
    z.object({
      title: z.string().trim().min(3, "Konu başlığı en az 3 karakter olmalı.").max(90),
      description: z.string().trim().max(300),
      kind: z.enum(["kategori", "konu"]),
    }),
  )
  .handler(async ({ data }) => {
    await yoneticiGerekli();
    const slug = `${slugYap(data.title) || "konu"}-${rastgeleHex(2)}`;
    await db()
      .prepare("INSERT INTO topics (id, slug, title, description, kind, is_open, sort) VALUES (?, ?, ?, ?, ?, 1, 50)")
      .bind(rastgeleHex(8), slug, data.title, data.description, data.kind)
      .run();
    return { ok: true };
  });

export const konuAcKapa = createServerFn({ method: "POST" })
  .validator(z.object({ id: z.string().max(40), isOpen: z.boolean() }))
  .handler(async ({ data }) => {
    await yoneticiGerekli();
    await db().prepare("UPDATE topics SET is_open = ? WHERE id = ?").bind(data.isOpen ? 1 : 0, data.id).run();
    return { ok: true };
  });
