// Football Manager tarzı oyuncu puanlama: özellikler (1-20), mevkiler, poligon eksenleri, roller.
// Hem sunucu hem tarayıcı tarafında kullanılır.

export type OzellikGrubu = "teknik" | "kaleci" | "zihinsel" | "fiziksel";
export type Ozellik = { id: string; ad: string; grup: OzellikGrubu };

const o = (grup: OzellikGrubu, liste: [string, string][]): Ozellik[] => liste.map(([id, ad]) => ({ id, ad, grup }));

export const TEKNIK = o("teknik", [
  ["bitiricilik", "Bitiricilik"],
  ["dribbling", "Dripling"],
  ["ilk_dokunus", "İlk dokunuş"],
  ["kafa", "Kafa vuruşu"],
  ["korner", "Korner"],
  ["markaj", "Markaj"],
  ["orta", "Orta"],
  ["pas", "Pas"],
  ["penalti", "Penaltı"],
  ["serbest_vurus", "Serbest vuruş"],
  ["teknik", "Teknik"],
  ["top_kapma", "Top kapma"],
  ["uzaktan_sut", "Uzaktan şut"],
  ["uzun_tac", "Uzun taç"],
]);

export const KALECI = o("kaleci", [
  ["hava_hakimiyeti", "Hava hakimiyeti"],
  ["alan_hakimiyeti", "Ceza sahası hakimiyeti"],
  ["iletisim", "İletişim"],
  ["elle_kontrol", "Elle kontrol"],
  ["ayakla_vurus", "Ayakla vuruş"],
  ["birebir", "Birebir"],
  ["pas", "Pas"],
  ["ilk_dokunus", "İlk dokunuş"],
  ["yumruk", "Yumrukla uzaklaştırma"],
  ["refleks", "Refleks"],
  ["kaleden_cikma", "Kaleden çıkma"],
  ["elle_oyun", "Elle oyun kurma"],
]);

export const ZIHINSEL = o("zihinsel", [
  ["agresiflik", "Agresiflik"],
  ["onsezi", "Önsezi"],
  ["cesaret", "Cesaret"],
  ["sogukkanlilik", "Soğukkanlılık"],
  ["konsantrasyon", "Konsantrasyon"],
  ["karar", "Karar alma"],
  ["kararlilik", "Kararlılık"],
  ["ozel_yetenek", "Özel yetenek"],
  ["liderlik", "Liderlik"],
  ["topsuz_alan", "Topsuz alan"],
  ["pozisyon_alma", "Pozisyon alma"],
  ["takim_oyunu", "Takım oyunu"],
  ["vizyon", "Vizyon"],
  ["caliskanlik", "Çalışkanlık"],
]);

export const FIZIKSEL = o("fiziksel", [
  ["hizlanma", "Hızlanma"],
  ["ceviklik", "Çeviklik"],
  ["denge", "Denge"],
  ["ziplama", "Zıplama"],
  ["zindelik", "Doğal zindelik"],
  ["hiz", "Hız"],
  ["dayaniklilik", "Dayanıklılık"],
  ["guc", "Güç"],
]);

export const GRUP_ADI: Record<OzellikGrubu, string> = { teknik: "Teknik", kaleci: "Kalecilik", zihinsel: "Zihinsel", fiziksel: "Fiziksel" };

export const MEVKILER = [
  { id: "KL", ad: "Kaleci" },
  { id: "STP", ad: "Stoper" },
  { id: "SĞB", ad: "Sağ bek" },
  { id: "SLB", ad: "Sol bek" },
  { id: "DOS", ad: "Defansif orta saha" },
  { id: "MOS", ad: "Merkez orta saha" },
  { id: "OOS", ad: "Ofansif orta saha" },
  { id: "SĞK", ad: "Sağ kanat" },
  { id: "SLK", ad: "Sol kanat" },
  { id: "SNT", ad: "Santrfor" },
] as const;
export type Mevki = (typeof MEVKILER)[number]["id"];
export const mevkiAdi = (id: string) => MEVKILER.find((m) => m.id === id)?.ad ?? id;

export const AYAKLAR = [
  { id: "sag", ad: "Sağ" },
  { id: "sol", ad: "Sol" },
  { id: "iki", ad: "İki ayaklı" },
] as const;

export const kaleciMi = (mevki: string) => mevki === "KL";

/** Mevkiye göre gösterilecek gruplar ve özellikler. */
export function sayfaDuzeni(mevki: string): { grup: OzellikGrubu; ozellikler: Ozellik[] }[] {
  return [
    kaleciMi(mevki) ? { grup: "kaleci", ozellikler: KALECI } : { grup: "teknik", ozellikler: TEKNIK },
    { grup: "zihinsel", ozellikler: ZIHINSEL },
    { grup: "fiziksel", ozellikler: FIZIKSEL },
  ];
}

export const tumOzellikIdleri = (mevki: string) => sayfaDuzeni(mevki).flatMap((g) => g.ozellikler.map((x) => x.id));

export type Puanlar = Record<string, number>;

/** 1-20 dışındaki ve mevkiye ait olmayan değerleri atar. */
export function puanTemizle(ham: unknown, mevki: string): Puanlar {
  const izinli = new Set(tumOzellikIdleri(mevki));
  const sonuc: Puanlar = {};
  if (!ham || typeof ham !== "object") return sonuc;
  for (const [k, v] of Object.entries(ham as Record<string, unknown>)) {
    const n = typeof v === "number" ? v : Number(v);
    if (izinli.has(k) && Number.isFinite(n) && n >= 1 && n <= 20) sonuc[k] = Math.round(n);
  }
  return sonuc;
}

export function ortalama(degerler: number[]) {
  const d = degerler.filter((x) => Number.isFinite(x));
  return d.length ? d.reduce((a, b) => a + b, 0) / d.length : null;
}

export const puanOrtalamasi = (p: Puanlar) => ortalama(Object.values(p));

/* ---------- Poligon (FM'deki özellik çokgeni) ---------- */

type Eksen = { ad: string; ozellikler: string[] };

const SAHA_EKSENLERI: Eksen[] = [
  { ad: "Savunma", ozellikler: ["markaj", "top_kapma", "pozisyon_alma"] },
  { ad: "Fizik", ozellikler: ["ceviklik", "denge", "dayaniklilik", "guc"] },
  { ad: "Hız", ozellikler: ["hiz", "hizlanma"] },
  { ad: "Zihinsel", ozellikler: ["onsezi", "karar", "konsantrasyon", "kararlilik", "takim_oyunu", "caliskanlik"] },
  { ad: "Hava", ozellikler: ["kafa", "ziplama"] },
  { ad: "Hücum", ozellikler: ["bitiricilik", "sogukkanlilik", "topsuz_alan"] },
  { ad: "Teknik", ozellikler: ["dribbling", "ilk_dokunus", "teknik"] },
  { ad: "Yaratıcılık", ozellikler: ["ozel_yetenek", "pas", "vizyon"] },
];

const KALECI_EKSENLERI: Eksen[] = [
  { ad: "Şut durdurma", ozellikler: ["refleks", "elle_kontrol", "birebir"] },
  { ad: "Hava", ozellikler: ["hava_hakimiyeti", "ziplama", "yumruk"] },
  { ad: "Alan hakimiyeti", ozellikler: ["alan_hakimiyeti", "iletisim", "kaleden_cikma"] },
  { ad: "Dağıtım", ozellikler: ["ayakla_vurus", "elle_oyun", "pas", "ilk_dokunus"] },
  { ad: "Zihinsel", ozellikler: ["onsezi", "karar", "konsantrasyon", "sogukkanlilik", "pozisyon_alma"] },
  { ad: "Fizik", ozellikler: ["ceviklik", "denge", "guc"] },
  { ad: "Hız", ozellikler: ["hiz", "hizlanma"] },
  { ad: "Karakter", ozellikler: ["liderlik", "kararlilik", "cesaret"] },
];

export function poligon(p: Puanlar, mevki: string) {
  const eksenler = kaleciMi(mevki) ? KALECI_EKSENLERI : SAHA_EKSENLERI;
  return eksenler.map((e) => ({ ad: e.ad, deger: ortalama(e.ozellikler.map((k) => p[k]).filter((x) => x !== undefined)) }));
}

/* ---------- Rol uygunluğu ---------- */

type Rol = { ad: string; mevkiler: Mevki[]; ana: string[]; yan: string[] };

const ROLLER: Rol[] = [
  { ad: "Süpürücü kaleci", mevkiler: ["KL"], ana: ["kaleden_cikma", "birebir", "refleks", "onsezi", "ayakla_vurus", "ilk_dokunus"], yan: ["pas", "sogukkanlilik", "hizlanma", "vizyon"] },
  { ad: "Klasik kaleci", mevkiler: ["KL"], ana: ["refleks", "elle_kontrol", "hava_hakimiyeti", "pozisyon_alma", "konsantrasyon"], yan: ["alan_hakimiyeti", "iletisim", "birebir", "ceviklik"] },
  { ad: "Top oynayan stoper", mevkiler: ["STP"], ana: ["pas", "sogukkanlilik", "markaj", "top_kapma", "pozisyon_alma", "kafa"], yan: ["vizyon", "teknik", "ilk_dokunus", "karar"] },
  { ad: "Kesici stoper", mevkiler: ["STP"], ana: ["markaj", "top_kapma", "kafa", "pozisyon_alma", "guc", "ziplama"], yan: ["agresiflik", "cesaret", "konsantrasyon", "onsezi"] },
  { ad: "Ters bek", mevkiler: ["SĞB", "SLB"], ana: ["pas", "karar", "pozisyon_alma", "takim_oyunu", "top_kapma"], yan: ["ilk_dokunus", "sogukkanlilik", "vizyon", "onsezi", "teknik"] },
  { ad: "Kanat bek", mevkiler: ["SĞB", "SLB"], ana: ["orta", "dribbling", "dayaniklilik", "caliskanlik", "hiz", "topsuz_alan"], yan: ["teknik", "hizlanma", "markaj", "takim_oyunu"] },
  { ad: "Ön libero", mevkiler: ["DOS"], ana: ["onsezi", "konsantrasyon", "pozisyon_alma", "takim_oyunu", "top_kapma"], yan: ["markaj", "karar", "pas", "sogukkanlilik"] },
  { ad: "Derin oyun kurucu", mevkiler: ["DOS", "MOS"], ana: ["pas", "vizyon", "teknik", "sogukkanlilik", "karar", "ilk_dokunus"], yan: ["onsezi", "takim_oyunu", "pozisyon_alma", "denge"] },
  { ad: "Box-to-box", mevkiler: ["MOS"], ana: ["dayaniklilik", "caliskanlik", "pas", "takim_oyunu", "top_kapma", "topsuz_alan"], yan: ["bitiricilik", "uzaktan_sut", "guc", "karar"] },
  { ad: "Mezzala", mevkiler: ["MOS"], ana: ["pas", "dribbling", "teknik", "topsuz_alan", "vizyon", "karar"], yan: ["uzaktan_sut", "hizlanma", "ozel_yetenek", "caliskanlik"] },
  { ad: "Gelişmiş oyun kurucu", mevkiler: ["OOS", "MOS"], ana: ["pas", "vizyon", "teknik", "ilk_dokunus", "karar", "ozel_yetenek"], yan: ["dribbling", "sogukkanlilik", "topsuz_alan", "onsezi"] },
  { ad: "Gölge forvet", mevkiler: ["OOS"], ana: ["topsuz_alan", "bitiricilik", "ilk_dokunus", "sogukkanlilik", "hizlanma", "onsezi"], yan: ["dribbling", "teknik", "caliskanlik", "karar"] },
  { ad: "İçe kat eden kanat", mevkiler: ["SĞK", "SLK"], ana: ["dribbling", "uzaktan_sut", "teknik", "ilk_dokunus", "hizlanma", "ozel_yetenek"], yan: ["bitiricilik", "topsuz_alan", "vizyon", "ceviklik"] },
  { ad: "Klasik kanat", mevkiler: ["SĞK", "SLK"], ana: ["orta", "dribbling", "hiz", "hizlanma", "teknik"], yan: ["ilk_dokunus", "ozel_yetenek", "topsuz_alan", "caliskanlik", "ceviklik"] },
  { ad: "Kanat forvet", mevkiler: ["SĞK", "SLK", "SNT"], ana: ["bitiricilik", "dribbling", "topsuz_alan", "hizlanma", "ilk_dokunus"], yan: ["sogukkanlilik", "teknik", "hiz", "onsezi"] },
  { ad: "Bitirici forvet", mevkiler: ["SNT"], ana: ["bitiricilik", "topsuz_alan", "sogukkanlilik", "onsezi", "hizlanma"], yan: ["ilk_dokunus", "kafa", "denge", "karar"] },
  { ad: "Hedef santrfor", mevkiler: ["SNT"], ana: ["kafa", "guc", "ziplama", "denge", "cesaret"], yan: ["bitiricilik", "ilk_dokunus", "takim_oyunu", "agresiflik"] },
  { ad: "Sahte dokuz", mevkiler: ["SNT", "OOS"], ana: ["pas", "vizyon", "teknik", "ilk_dokunus", "dribbling", "topsuz_alan"], yan: ["sogukkanlilik", "karar", "ozel_yetenek", "takim_oyunu"] },
  { ad: "Pres forveti", mevkiler: ["SNT"], ana: ["caliskanlik", "agresiflik", "dayaniklilik", "takim_oyunu", "onsezi"], yan: ["bitiricilik", "cesaret", "hizlanma", "topsuz_alan"] },
];

/** Rolün özellik ortalaması (ana özellikler iki kat ağırlıklı) ve 0-5 yıldız karşılığı. */
export function rolUygunlugu(p: Puanlar, mevki: string, adet = 3) {
  const kaleci = kaleciMi(mevki);
  return ROLLER.filter((r) => (kaleci ? r.mevkiler.includes("KL") : !r.mevkiler.includes("KL")))
    .map((r) => {
      let toplam = 0;
      let agirlik = 0;
      let bilinen = 0;
      for (const k of r.ana) if (p[k] !== undefined) (toplam += p[k] * 2), (agirlik += 2), bilinen++;
      for (const k of r.yan) if (p[k] !== undefined) (toplam += p[k]), (agirlik += 1), bilinen++;
      const deger = agirlik ? toplam / agirlik : 0;
      const tamlik = bilinen / (r.ana.length + r.yan.length);
      return { ad: r.ad, deger, yildiz: Math.round((deger / 4) * 2) / 2, mevkide: r.mevkiler.includes(mevki as Mevki), tamlik };
    })
    .filter((r) => r.tamlik >= 0.6)
    .sort((a, b) => b.deger - a.deger)
    .filter((r, _, liste) => {
      // Başka mevkideki rol, ancak oyuncunun kendi mevkisindeki en iyi rolünden belirgin şekilde iyiyse önerilir.
      const enIyi = liste.find((x) => x.mevkide)?.deger ?? 0;
      return r.mevkide || r.deger >= enIyi + 0.75;
    })
    .slice(0, adet);
}

/* ---------- İstatistikler ---------- */

export type IstatAlan = { id: string; ad: string; kaleci?: boolean; sahaci?: boolean; yuzde?: boolean; ondalik?: boolean; maks: number; doksan?: boolean };

export const ISTATLAR: IstatAlan[] = [
  { id: "mac", ad: "Maç", maks: 100 },
  { id: "dakika", ad: "Dakika", maks: 9000 },
  { id: "gol", ad: "Gol", maks: 100, sahaci: true, doksan: true },
  { id: "asist", ad: "Asist", maks: 100, doksan: true },
  { id: "xg", ad: "xG", maks: 100, ondalik: true, sahaci: true, doksan: true },
  { id: "kilit_pas", ad: "Kilit pas", maks: 500, doksan: true },
  { id: "pas_yuzde", ad: "Pas isabeti", maks: 100, yuzde: true },
  { id: "top_kapma", ad: "Top kapma", maks: 500, sahaci: true, doksan: true },
  { id: "ikili_yuzde", ad: "İkili mücadele", maks: 100, yuzde: true, sahaci: true },
  { id: "kurtaris_yuzde", ad: "Kurtarış", maks: 100, yuzde: true, kaleci: true },
  { id: "gol_yemedigi", ad: "Gol yemediği maç", maks: 100, kaleci: true },
  { id: "yenilen_gol", ad: "Yenilen gol", maks: 200, kaleci: true, doksan: true },
  { id: "sari", ad: "Sarı kart", maks: 50 },
  { id: "kirmizi", ad: "Kırmızı kart", maks: 20 },
  { id: "reyting", ad: "Ortalama reyting", maks: 10, ondalik: true },
];

export const istatAlanlari = (mevki: string) => ISTATLAR.filter((a) => (kaleciMi(mevki) ? !a.sahaci : !a.kaleci));

export function istatTemizle(ham: unknown, mevki: string): Record<string, number> {
  const sonuc: Record<string, number> = {};
  if (!ham || typeof ham !== "object") return sonuc;
  const h = ham as Record<string, unknown>;
  for (const a of istatAlanlari(mevki)) {
    const v = h[a.id];
    if (v === "" || v === null || v === undefined) continue;
    const n = Number(String(v).replace(",", "."));
    if (!Number.isFinite(n) || n < 0 || n > a.maks) continue;
    sonuc[a.id] = a.ondalik ? Math.round(n * 100) / 100 : Math.round(n);
  }
  return sonuc;
}

export function sayiYaz(n: number, ondalik = 1) {
  return n.toLocaleString("tr-TR", { maximumFractionDigits: ondalik, minimumFractionDigits: 0 });
}

/** FM'deki gibi değere göre renk sınıfı (Regen paletinde). */
export function puanSinifi(n: number | null | undefined) {
  if (n === null || n === undefined) return "text-white/30";
  if (n >= 16) return "text-turuncu font-black";
  if (n >= 11) return "text-turuncu-acik font-extrabold";
  if (n >= 6) return "text-yazi font-bold";
  return "text-soluk font-semibold";
}

export function puanRengi(n: number | null | undefined) {
  if (n === null || n === undefined) return "rgba(255,255,255,0.3)";
  if (n >= 16) return "#F94B02";
  if (n >= 11) return "#FF8A4C";
  if (n >= 6) return "#FFFFFF";
  return "#BDB2A8";
}

export function oyuncuSlug(ad: string, takim: string) {
  const harita: Record<string, string> = { ç: "c", ğ: "g", ı: "i", ö: "o", ş: "s", ü: "u", â: "a", î: "i", û: "u" };
  const temiz = `${ad} ${takim}`
    .toLocaleLowerCase("tr")
    .replace(/[çğıöşüâîû]/g, (h) => harita[h] ?? h)
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  return temiz || "oyuncu";
}

export function yas(dogumYili: number | null) {
  if (!dogumYili) return null;
  return new Date().getFullYear() - dogumYili;
}
