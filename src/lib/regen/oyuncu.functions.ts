import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { aktifUye, db, rastgeleHex, uyeGerekli } from "./auth.server";
import { benzerleriBul } from "./oyuncu.server";
import {
  AYAKLAR,
  istatTemizle,
  MEVKILER,
  ortalama,
  oyuncuSlug,
  puanOrtalamasi,
  puanTemizle,
  tumOzellikIdleri,
  type Puanlar,
} from "./oyuncu";

export type OyuncuOzet = {
  id: string;
  slug: string;
  ad: string;
  takim: string;
  mevki: string;
  dogum_yili: number | null;
  rapor_sayisi: number;
  genel: number | null;
  mevcut: number | null;
  potansiyel: number | null;
  son: string | null;
};

export type OyuncuBilgi = {
  id: string;
  slug: string;
  ad: string;
  takim: string;
  mevki: string;
  ayak: string;
  dogum_yili: number | null;
  uyruk: string;
  created_by: string;
  created_at: string;
};

export type Rapor = {
  id: string;
  user_id: string;
  author: string;
  author_handle: string | null;
  renk: string;
  forma_no: string;
  puanlar: Puanlar;
  istatistik: Record<string, number>;
  sezon: string;
  mevcut: number | null;
  potansiyel: number | null;
  genel: number | null;
  guclu: string;
  zayif: string;
  rapor: string;
  updated_at: string;
};

const OZET_SQL = `SELECT o.id, o.slug, o.ad, o.takim, o.mevki, o.dogum_yili,
  COUNT(r.id) AS rapor_sayisi, AVG(r.genel) AS genel, AVG(r.mevcut) AS mevcut, AVG(r.potansiyel) AS potansiyel,
  MAX(r.updated_at) AS son
  FROM oyuncular o LEFT JOIN oyuncu_raporlari r ON r.oyuncu_id = o.id`;

export const oyunculariListele = createServerFn({ method: "GET" })
  .validator(z.object({ q: z.string().max(60).optional(), mevki: z.string().max(4).optional() }))
  .handler(async ({ data }) => {
    const kosullar: string[] = [];
    const baglar: unknown[] = [];
    const q = data.q?.trim();
    if (q) {
      kosullar.push("(o.ad LIKE ? OR o.takim LIKE ?)");
      baglar.push(`%${q}%`, `%${q}%`);
    }
    if (data.mevki && MEVKILER.some((m) => m.id === data.mevki)) {
      kosullar.push("o.mevki = ?");
      baglar.push(data.mevki);
    }
    const where = kosullar.length ? `WHERE ${kosullar.join(" AND ")}` : "";
    const d = db();
    const liste = await d
      .prepare(`${OZET_SQL} ${where} GROUP BY o.id ORDER BY rapor_sayisi DESC, son DESC, o.created_at DESC LIMIT 60`)
      .bind(...baglar)
      .all<OyuncuOzet>();
    const zirve = q
      ? []
      : (
          await d
            .prepare(`${OZET_SQL} GROUP BY o.id HAVING COUNT(r.id) > 0 ORDER BY genel DESC LIMIT 5`)
            .all<OyuncuOzet>()
        ).results;
    const son = q
      ? []
      : (
          await d
            .prepare(
              `SELECT r.id, r.genel, r.updated_at, o.slug, o.ad, o.takim, o.mevki, u.name AS author, u.handle AS author_handle
               FROM oyuncu_raporlari r JOIN oyuncular o ON o.id = r.oyuncu_id JOIN users u ON u.id = r.user_id
               ORDER BY r.updated_at DESC LIMIT 8`,
            )
            .all<{ id: string; genel: number | null; updated_at: string; slug: string; ad: string; takim: string; mevki: string; author: string; author_handle: string | null }>()
        ).results;
    const uye = await aktifUye();
    return { oyuncular: liste.results, zirve, son, girisli: !!uye };
  });

const oyuncuGirdisi = z.object({
  ad: z.string().trim().min(2, "Oyuncu adı en az 2 karakter olmalı.").max(60),
  takim: z.string().trim().max(60),
  mevki: z.string().refine((v) => MEVKILER.some((m) => m.id === v), "Mevki seç."),
  ayak: z.string().refine((v) => AYAKLAR.some((a) => a.id === v)),
  dogum_yili: z.number().int().min(1950).max(new Date().getFullYear() - 12).nullable(),
  uyruk: z.string().trim().max(40),
});

export const oyuncuOlustur = createServerFn({ method: "POST" })
  .validator(oyuncuGirdisi)
  .handler(async ({ data }) => {
    const uye = await uyeGerekli();
    const d = db();
    if (uye.role !== "admin") {
      const n = await d
        .prepare("SELECT COUNT(*) AS n FROM oyuncular WHERE created_by = ? AND created_at > datetime('now', '-1 day')")
        .bind(uye.id)
        .first<{ n: number }>();
      if ((n?.n ?? 0) >= 20) throw new Error("Bugün yeterince oyuncu ekledin; yarın devam edebilirsin.");
    }
    const temel = oyuncuSlug(data.ad, data.takim);
    const ayni = await d
      .prepare("SELECT slug FROM oyuncular WHERE lower(ad) = lower(?) AND lower(takim) = lower(?)")
      .bind(data.ad, data.takim)
      .first<{ slug: string }>();
    if (ayni) return { slug: ayni.slug, vardi: true };
    let slug = temel;
    for (let i = 2; await d.prepare("SELECT 1 FROM oyuncular WHERE slug = ?").bind(slug).first(); i++) slug = `${temel}-${i}`;
    await d
      .prepare("INSERT INTO oyuncular (id, slug, ad, takim, mevki, ayak, dogum_yili, uyruk, created_by) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)")
      .bind(rastgeleHex(8), slug, data.ad, data.takim, data.mevki, data.ayak, data.dogum_yili, data.uyruk, uye.id)
      .run();
    return { slug, vardi: false };
  });

export const oyuncuGuncelle = createServerFn({ method: "POST" })
  .validator(oyuncuGirdisi.extend({ id: z.string().max(40) }))
  .handler(async ({ data }) => {
    const uye = await uyeGerekli();
    const d = db();
    const o = await d.prepare("SELECT created_by FROM oyuncular WHERE id = ?").bind(data.id).first<{ created_by: string }>();
    if (!o) throw new Error("Oyuncu bulunamadı.");
    if (o.created_by !== uye.id && uye.role !== "admin") throw new Error("Bu oyuncunun bilgilerini yalnızca ekleyen üye ya da Regen düzenleyebilir.");
    await d
      .prepare("UPDATE oyuncular SET ad = ?, takim = ?, mevki = ?, ayak = ?, dogum_yili = ?, uyruk = ? WHERE id = ?")
      .bind(data.ad, data.takim, data.mevki, data.ayak, data.dogum_yili, data.uyruk, data.id)
      .run();
    return { ok: true };
  });

export const oyuncuSil = createServerFn({ method: "POST" })
  .validator(z.object({ id: z.string().max(40) }))
  .handler(async ({ data }) => {
    const uye = await uyeGerekli();
    if (uye.role !== "admin") throw new Error("Oyuncuyu yalnızca Regen silebilir.");
    await db().batch([
      db().prepare("DELETE FROM oyuncu_raporlari WHERE oyuncu_id = ?").bind(data.id),
      db().prepare("DELETE FROM oyuncular WHERE id = ?").bind(data.id),
    ]);
    return { ok: true };
  });

function jsonOku<T>(s: string, varsayilan: T): T {
  try {
    return JSON.parse(s) as T;
  } catch {
    return varsayilan;
  }
}

export const oyuncuGetir = createServerFn({ method: "GET" })
  .validator(z.object({ slug: z.string().max(80) }))
  .handler(async ({ data }) => {
    const uye = await aktifUye();
    const d = db();
    const o = await d
      .prepare("SELECT id, slug, ad, takim, mevki, ayak, dogum_yili, uyruk, created_by, created_at FROM oyuncular WHERE slug = ?")
      .bind(data.slug)
      .first<OyuncuBilgi>();
    if (!o) return null;
    const r = await d
      .prepare(
        `SELECT r.id, r.user_id, r.puanlar, r.istatistik, r.sezon, r.mevcut, r.potansiyel, r.genel, r.guclu, r.zayif, r.rapor, r.updated_at,
                u.name AS author, u.handle AS author_handle, u.renk, u.forma_no
         FROM oyuncu_raporlari r JOIN users u ON u.id = r.user_id WHERE r.oyuncu_id = ? ORDER BY r.updated_at DESC LIMIT 300`,
      )
      .bind(o.id)
      .all<Omit<Rapor, "puanlar" | "istatistik"> & { puanlar: string; istatistik: string }>();
    const raporlar: Rapor[] = r.results.map((x) => ({
      ...x,
      puanlar: puanTemizle(jsonOku(x.puanlar, {}), o.mevki),
      istatistik: istatTemizle(jsonOku(x.istatistik, {}), o.mevki),
    }));
    // Topluluk ortalaması: her özellik, o özelliği puanlayan raporların ortalaması.
    const topluluk: Puanlar = {};
    const sayilar: Record<string, number> = {};
    for (const k of tumOzellikIdleri(o.mevki)) {
      const degerler = raporlar.map((x) => x.puanlar[k]).filter((v): v is number => v !== undefined);
      if (degerler.length) {
        topluluk[k] = Math.round((ortalama(degerler) ?? 0) * 10) / 10;
        sayilar[k] = degerler.length;
      }
    }
    const yazilar = await d
      .prepare(
        `SELECT p.slug, p.title, p.excerpt, u.name AS author FROM posts p JOIN users u ON u.id = p.user_id
         WHERE p.oyuncu_id = ? AND p.status = 'yayinda' ORDER BY p.published_at DESC LIMIT 12`,
      )
      .bind(o.id)
      .all<{ slug: string; title: string; excerpt: string; author: string }>();
    const benzerler = raporlar.length ? await benzerleriBul(o.id) : [];
    return {
      oyuncu: o,
      yazilar: yazilar.results,
      benzerler: benzerler.map((b) => ({ slug: b.oyuncu.slug, ad: b.oyuncu.ad, takim: b.oyuncu.takim, mevki: b.oyuncu.mevki, genel: b.oyuncu.genel, benzerlik: b.benzerlik })),
      raporlar,
      topluluk,
      sayilar,
      genel: ortalama(raporlar.map((x) => x.genel).filter((v): v is number => v !== null)),
      mevcut: ortalama(raporlar.map((x) => x.mevcut).filter((v): v is number => v !== null)),
      potansiyel: ortalama(raporlar.map((x) => x.potansiyel).filter((v): v is number => v !== null)),
      benimRaporum: uye ? (raporlar.find((x) => x.user_id === uye.id) ?? null) : null,
      girisli: !!uye,
      duzenleyebilir: !!uye && (uye.id === o.created_by || uye.role === "admin"),
      yonetici: uye?.role === "admin",
      uyeId: uye?.id ?? null,
    };
  });

const yildiz = z.number().min(0.5).max(5).multipleOf(0.5).nullable();

export const raporKaydet = createServerFn({ method: "POST" })
  .validator(
    z.object({
      oyuncuId: z.string().max(40),
      puanlar: z.record(z.string(), z.number()),
      istatistik: z.record(z.string(), z.union([z.number(), z.string()])),
      sezon: z.string().trim().max(20),
      mevcut: yildiz,
      potansiyel: yildiz,
      guclu: z.string().trim().max(300),
      zayif: z.string().trim().max(300),
      rapor: z.string().trim().max(3000),
    }),
  )
  .handler(async ({ data }) => {
    const uye = await uyeGerekli();
    const d = db();
    const o = await d.prepare("SELECT id, mevki FROM oyuncular WHERE id = ?").bind(data.oyuncuId).first<{ id: string; mevki: string }>();
    if (!o) throw new Error("Oyuncu bulunamadı.");
    const puanlar = puanTemizle(data.puanlar, o.mevki);
    if (Object.keys(puanlar).length < 8) throw new Error("En az 8 özelliği puanla; bilmediklerini boş bırakabilirsin.");
    const istat = istatTemizle(data.istatistik, o.mevki);
    const genel = puanOrtalamasi(puanlar);
    if (data.potansiyel !== null && data.mevcut !== null && data.potansiyel < data.mevcut) {
      throw new Error("Potansiyel, mevcut yetenekten düşük olamaz.");
    }
    await d
      .prepare(
        `INSERT INTO oyuncu_raporlari (id, oyuncu_id, user_id, puanlar, istatistik, sezon, mevcut, potansiyel, genel, guclu, zayif, rapor)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(oyuncu_id, user_id) DO UPDATE SET puanlar = excluded.puanlar, istatistik = excluded.istatistik,
           sezon = excluded.sezon, mevcut = excluded.mevcut, potansiyel = excluded.potansiyel, genel = excluded.genel,
           guclu = excluded.guclu, zayif = excluded.zayif, rapor = excluded.rapor, updated_at = datetime('now')`,
      )
      .bind(
        rastgeleHex(8),
        o.id,
        uye.id,
        JSON.stringify(puanlar),
        JSON.stringify(istat),
        data.sezon,
        data.mevcut,
        data.potansiyel,
        genel === null ? null : Math.round(genel * 100) / 100,
        data.guclu,
        data.zayif,
        data.rapor,
      )
      .run();
    return { ok: true };
  });

export const raporSil = createServerFn({ method: "POST" })
  .validator(z.object({ id: z.string().max(40) }))
  .handler(async ({ data }) => {
    const uye = await uyeGerekli();
    const r = await db().prepare("SELECT user_id FROM oyuncu_raporlari WHERE id = ?").bind(data.id).first<{ user_id: string }>();
    if (!r) return { ok: true };
    if (r.user_id !== uye.id && uye.role !== "admin") throw new Error("Bu raporu silemezsin.");
    await db().prepare("DELETE FROM oyuncu_raporlari WHERE id = ?").bind(data.id).run();
    return { ok: true };
  });

/** Profil sayfası için bir üyenin scout raporları. */
export const uyeRaporlari = createServerFn({ method: "GET" })
  .validator(z.object({ userId: z.string().max(40) }))
  .handler(async ({ data }) => {
    const r = await db()
      .prepare(
        `SELECT r.id, r.genel, r.mevcut, r.potansiyel, r.updated_at, o.slug, o.ad, o.takim, o.mevki
         FROM oyuncu_raporlari r JOIN oyuncular o ON o.id = r.oyuncu_id WHERE r.user_id = ? ORDER BY r.updated_at DESC LIMIT 60`,
      )
      .bind(data.userId)
      .all<{ id: string; genel: number | null; mevcut: number | null; potansiyel: number | null; updated_at: string; slug: string; ad: string; takim: string; mevki: string }>();
    return r.results;
  });
