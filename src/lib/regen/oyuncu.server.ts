// Oyuncu verisini hesaplayan sunucu yardımcıları (birden çok server function kullanır).
import { db } from "./auth.server";
import { kaleciMi, ortalama, puanTemizle, tumOzellikIdleri, type Puanlar } from "./oyuncu";

export type OyuncuMini = {
  id: string;
  slug: string;
  ad: string;
  takim: string;
  mevki: string;
  topluluk: Puanlar;
  genel: number | null;
  raporSayisi: number;
};

/** Bir ya da birden çok oyuncunun topluluk ortalamalarını hesaplar. */
export async function oyuncuOzetleri(where: string, baglar: unknown[]): Promise<OyuncuMini[]> {
  const r = await db()
    .prepare(
      `SELECT o.id, o.slug, o.ad, o.takim, o.mevki, r.puanlar, r.genel FROM oyuncular o
       JOIN oyuncu_raporlari r ON r.oyuncu_id = o.id WHERE ${where} LIMIT 4000`,
    )
    .bind(...baglar)
    .all<{ id: string; slug: string; ad: string; takim: string; mevki: string; puanlar: string; genel: number | null }>();
  const gruplar = new Map<string, { o: Omit<OyuncuMini, "topluluk" | "genel" | "raporSayisi">; puanlar: Puanlar[]; genel: number[] }>();
  for (const x of r.results) {
    const g = gruplar.get(x.id) ?? { o: { id: x.id, slug: x.slug, ad: x.ad, takim: x.takim, mevki: x.mevki }, puanlar: [], genel: [] };
    try {
      g.puanlar.push(puanTemizle(JSON.parse(x.puanlar), x.mevki));
    } catch {
      /* bozuk kayıt */
    }
    if (x.genel !== null) g.genel.push(x.genel);
    gruplar.set(x.id, g);
  }
  return [...gruplar.values()].map((g) => {
    const topluluk: Puanlar = {};
    for (const k of tumOzellikIdleri(g.o.mevki)) {
      const d = g.puanlar.map((p) => p[k]).filter((v): v is number => v !== undefined);
      if (d.length) topluluk[k] = Math.round((ortalama(d) ?? 0) * 10) / 10;
    }
    return { ...g.o, topluluk, genel: ortalama(g.genel), raporSayisi: g.puanlar.length };
  });
}

/** Özellik profiline en çok benzeyen oyuncular (ortak özellikler üzerinden, ortalamadan sapmaların kosinüs benzerliği). */
export async function benzerleriBul(id: string, adet = 4) {
  const tumu = await oyuncuOzetleri("1 = 1", []);
  const hedef = tumu.find((x) => x.id === id);
  if (!hedef) return [];
  const aday = tumu.filter((x) => x.id !== id && kaleciMi(x.mevki) === kaleciMi(hedef.mevki));
  const profil = (p: Puanlar, anahtarlar: string[]) => {
    const ort = ortalama(anahtarlar.map((k) => p[k])) ?? 10;
    return anahtarlar.map((k) => p[k] - ort);
  };
  return aday
    .map((x) => {
      const ortak = Object.keys(hedef.topluluk).filter((k) => x.topluluk[k] !== undefined);
      if (ortak.length < 10) return null;
      const a = profil(hedef.topluluk, ortak);
      const b = profil(x.topluluk, ortak);
      const nokta = a.reduce((s, v, i) => s + v * b[i], 0);
      const boy = Math.hypot(...a) * Math.hypot(...b);
      const sekil = boy ? nokta / boy : 0;
      // Profil şekli (güçlü/zayıf yönler) ve genel seviye birlikte değerlendirilir.
      const seviyeFarki = Math.abs((hedef.genel ?? 10) - (x.genel ?? 10)) / 10;
      const skor = Math.max(0, sekil) * (1 - Math.min(0.5, seviyeFarki));
      return { oyuncu: x, benzerlik: Math.round(skor * 100) };
    })
    .filter((x): x is { oyuncu: OyuncuMini; benzerlik: number } => x !== null && x.benzerlik >= 40)
    .sort((a, b) => b.benzerlik - a.benzerlik)
    .slice(0, adet);
}
