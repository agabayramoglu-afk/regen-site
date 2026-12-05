// Tahta (diziliş ve taktik çizim) veri modeli. İstemci ve sunucu ortak kullanır.
// Koordinatlar metre: x 0..105 (soldan sağa, "biz" sağa hücum eder), y 0..68.

export type Takim = "biz" | "rakip" | "kaleci" | "rakip_kaleci";

export type Oyuncu = {
  id: string;
  x: number;
  y: number;
  no: string;
  ad: string;
  takim: Takim;
  /** Oyuncuya iliştirilen kısa taktik not (ör. "içe kat ediyor"). */
  not?: string;
};

export type IsaretTur =
  | "pas"
  | "kosu"
  | "surme"
  | "rakip"
  | "cember"
  | "rakip_cember"
  | "soru"
  | "etiket"
  | "alan"
  | "olcu"
  | "boya";

export type Isaret = {
  id: string;
  tur: IsaretTur;
  p: [number, number][];
  metin?: string;
  /** Okun eğriliği: kirişe dik sapma / uzunluk. Eksi değer ters yöne kıvırır, 0 düz. */
  e?: number;
};

export const EGRI_TURLERI: IsaretTur[] = ["pas", "kosu", "rakip"];
export const VARSAYILAN_EGRI = 0.12;

/** Eğri okun kontrol noktası ve eğrinin tam ortasındaki tutamak noktası (aynı koordinat sisteminde). */
export function egriNoktalari(a: [number, number], b: [number, number], e: number) {
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len, ny = dx / len;
  const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
  return {
    kontrol: [mx + nx * len * e, my + ny * len * e] as [number, number],
    tutamak: [mx + (nx * len * e) / 2, my + (ny * len * e) / 2] as [number, number],
  };
}

/** Tutamak verilen noktaya çekildiğinde oluşacak eğrilik (eğri o noktadan geçer). */
export function egriHesapla(a: [number, number], b: [number, number], nokta: [number, number]) {
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len, ny = dx / len;
  const sapma = (nokta[0] - (a[0] + b[0]) / 2) * nx + (nokta[1] - (a[1] + b[1]) / 2) * ny;
  const e = (2 * sapma) / len;
  if (Math.abs(e) < 0.03) return 0;
  return Math.round(Math.max(-1.2, Math.min(1.2, e)) * 1000) / 1000;
}

export type TahtaTur = "dizilis" | "taktik";

export type Gorunum = "tam" | "yarim" | "dikey";

/** Maç görüntüsü üzerine çizimde arka plan görseli. */
export type Arkaplan = { id: string; en: number; boy: number };

export type Tahta = {
  v: 1;
  tur: TahtaTur;
  dizilis: string;
  rakipDizilis: string | null;
  oyuncular: Oyuncu[];
  top: { x: number; y: number } | null;
  isaretler: Isaret[];
  gorunum?: Gorunum;
  arkaplan?: Arkaplan | null;
  /** Otomatik analiz katmanları: ofsayt çizgisi, pas açıları, alan hakimiyeti. */
  katmanlar?: Katmanlar;
  /** Hareketli taktik: ilk kare tahtanın kendisi, buradakiler sonraki kareler. */
  kareler?: Kare[];
  /** Takım şablonundan gelen yedek kulübesi (ilk 11 dışındaki kadro). */
  yedekler?: { biz?: YedekOyuncu[]; rakip?: YedekOyuncu[] };
};

export type Mevki = "KL" | "DF" | "OS" | "FV";
export type YedekOyuncu = { no: string; ad: string; m: Mevki };
export const MEVKI_ADI: Record<Mevki, string> = { KL: "Kaleci", DF: "Defans", OS: "Orta saha", FV: "Forvet" };
const MEVKILER: Mevki[] = ["KL", "DF", "OS", "FV"];
export const MAKS_YEDEK = 30;

/** Oyuncunun hangi tarafa ait olduğu (kaleciler dahil). */
export const oyuncuTarafi = (o: Oyuncu): "biz" | "rakip" => (o.takim === "rakip" || o.takim === "rakip_kaleci" ? "rakip" : "biz");

export type Katmanlar = { ofsayt?: boolean; pas?: boolean; alan?: boolean };
export type Kare = { oyuncular: Oyuncu[]; top: { x: number; y: number } | null; isaretler: Isaret[] };
export const MAKS_KARE = 12;

/**
 * Tahtanın çizim geometrisi. Oyuncu ve işaret koordinatları her zaman "saha birimi"dir
 * (metre; görüntü modunda görüntünün genişliği 105 birimdir). P saha biriminden SVG'ye,
 * ters SVG'den saha birimine çevirir.
 */
export type Geometri = {
  viewBox: string;
  en: number;
  boy: number;
  dikey: boolean;
  gorselli: boolean;
  metrik: boolean;
  P: (x: number, y: number) => [number, number];
  ters: (px: number, py: number) => [number, number];
};

export function geometri(t: Pick<Tahta, "gorunum" | "arkaplan">): Geometri {
  if (t.arkaplan) {
    const boy = Math.round((t.arkaplan.boy / t.arkaplan.en) * SAHA_EN * 100) / 100;
    return {
      viewBox: `0 0 ${SAHA_EN * 10} ${boy * 10}`,
      en: SAHA_EN,
      boy,
      dikey: false,
      gorselli: true,
      metrik: false,
      P: (x, y) => [x * 10, y * 10],
      ters: (px, py) => [px / 10, py / 10],
    };
  }
  if (t.gorunum === "dikey") {
    return {
      viewBox: "-40 -40 760 1130",
      en: SAHA_EN,
      boy: SAHA_BOY,
      dikey: true,
      gorselli: false,
      metrik: true,
      P: (x, y) => [y * 10, (SAHA_EN - x) * 10],
      ters: (px, py) => [SAHA_EN - py / 10, px / 10],
    };
  }
  return {
    viewBox: t.gorunum === "yarim" ? "485 -40 605 760" : "-40 -40 1130 760",
    en: SAHA_EN,
    boy: SAHA_BOY,
    dikey: false,
    gorselli: false,
    metrik: true,
    P: (x, y) => [x * 10, y * 10],
    ters: (px, py) => [px / 10, py / 10],
  };
}

export const SAHA_EN = 105;
export const SAHA_BOY = 68;

type Konum = [number, number, string];

// "Biz" sağa hücum eder; y=0 sahanın üst kenarı (sol kanat).
export const DIZILISLER: Record<string, Konum[]> = {
  "4-3-3": [
    [5, 34, "1"],
    [22, 10, "3"], [20, 26, "5"], [20, 42, "4"], [22, 58, "2"],
    [42, 20, "8"], [36, 34, "6"], [42, 48, "10"],
    [64, 12, "11"], [68, 34, "9"], [64, 56, "7"],
  ],
  "4-2-3-1": [
    [5, 34, "1"],
    [22, 10, "3"], [20, 26, "5"], [20, 42, "4"], [22, 58, "2"],
    [37, 26, "6"], [37, 42, "8"],
    [54, 12, "11"], [55, 34, "10"], [54, 56, "7"],
    [71, 34, "9"],
  ],
  "4-4-2": [
    [5, 34, "1"],
    [22, 10, "3"], [20, 26, "5"], [20, 42, "4"], [22, 58, "2"],
    [44, 10, "11"], [40, 26, "6"], [40, 42, "8"], [44, 58, "7"],
    [64, 26, "10"], [66, 42, "9"],
  ],
  "4-1-4-1": [
    [5, 34, "1"],
    [22, 10, "3"], [20, 26, "5"], [20, 42, "4"], [22, 58, "2"],
    [34, 34, "6"],
    [50, 10, "11"], [48, 26, "8"], [48, 42, "10"], [50, 58, "7"],
    [70, 34, "9"],
  ],
  "3-5-2": [
    [5, 34, "1"],
    [20, 18, "5"], [18, 34, "4"], [20, 50, "3"],
    [44, 6, "11"], [38, 24, "6"], [36, 34, "8"], [38, 44, "10"], [44, 62, "2"],
    [64, 26, "9"], [66, 42, "7"],
  ],
  "3-4-3": [
    [5, 34, "1"],
    [20, 18, "5"], [18, 34, "4"], [20, 50, "3"],
    [42, 8, "11"], [38, 26, "6"], [38, 42, "8"], [42, 60, "2"],
    [62, 14, "10"], [67, 34, "9"], [62, 54, "7"],
  ],
  "5-3-2": [
    [5, 34, "1"],
    [26, 6, "3"], [19, 20, "5"], [17, 34, "4"], [19, 48, "6"], [26, 62, "2"],
    [42, 20, "8"], [38, 34, "10"], [42, 48, "7"],
    [62, 26, "9"], [64, 42, "11"],
  ],
  "3-4-2-1": [
    [5, 34, "1"],
    [20, 18, "5"], [18, 34, "4"], [20, 50, "6"],
    [42, 8, "3"], [38, 26, "8"], [38, 42, "14"], [42, 60, "2"],
    [57, 24, "10"], [57, 44, "7"],
    [70, 34, "9"],
  ],
  "3-4-1-2": [
    [5, 34, "1"],
    [20, 18, "5"], [18, 34, "4"], [20, 50, "6"],
    [42, 8, "3"], [38, 26, "8"], [38, 42, "14"], [42, 60, "2"],
    [55, 34, "10"],
    [67, 25, "11"], [67, 43, "9"],
  ],
  "3-1-4-2": [
    [5, 34, "1"],
    [20, 18, "5"], [18, 34, "4"], [20, 50, "3"],
    [32, 34, "6"],
    [46, 8, "11"], [44, 26, "8"], [44, 42, "10"], [46, 60, "2"],
    [66, 26, "9"], [66, 42, "7"],
  ],
  "4-5-1": [
    [5, 34, "1"],
    [22, 10, "3"], [20, 26, "5"], [20, 42, "4"], [22, 58, "2"],
    [46, 10, "11"], [41, 23, "8"], [36, 34, "6"], [41, 45, "10"], [46, 58, "7"],
    [68, 34, "9"],
  ],
  "5-4-1": [
    [5, 34, "1"],
    [25, 6, "3"], [19, 20, "5"], [17, 34, "4"], [19, 48, "6"], [25, 62, "2"],
    [44, 12, "11"], [40, 27, "8"], [40, 41, "10"], [44, 56, "7"],
    [66, 34, "9"],
  ],
};

export const DIZILIS_ADLARI = Object.keys(DIZILISLER);

export function yeniId(): string {
  const a = new Uint8Array(6);
  crypto.getRandomValues(a);
  return Array.from(a, (b) => b.toString(16).padStart(2, "0")).join("");
}

export function takimKur(dizilis: string, taraf: "biz" | "rakip"): Oyuncu[] {
  const konumlar = DIZILISLER[dizilis] ?? DIZILISLER["4-3-3"];
  return konumlar.map(([x, y, no], i) => {
    const kaleci = i === 0;
    if (taraf === "biz") {
      return { id: `b${i}`, x, y, no, ad: "", takim: kaleci ? "kaleci" : "biz" };
    }
    return {
      id: `r${i}`,
      x: SAHA_EN - x,
      y: SAHA_BOY - y,
      no,
      ad: "",
      takim: kaleci ? "rakip_kaleci" : "rakip",
    };
  });
}

export function bosTahta(tur: TahtaTur): Tahta {
  if (tur === "dizilis") {
    return {
      v: 1,
      tur,
      dizilis: "4-3-3",
      rakipDizilis: null,
      oyuncular: takimKur("4-3-3", "biz"),
      top: null,
      isaretler: [],
    };
  }
  return {
    v: 1,
    tur,
    dizilis: "4-3-3",
    rakipDizilis: "4-4-2",
    oyuncular: [...takimKur("4-3-3", "biz"), ...takimKur("4-4-2", "rakip")],
    top: { x: 37, y: 34 },
    isaretler: [],
  };
}

// Mevcut isim ve numaraları koruyarak bir takımı yeni dizilişe taşır.
export function dizilisDegistir(t: Tahta, dizilis: string, taraf: "biz" | "rakip"): Tahta {
  const yeni = takimKur(dizilis, taraf);
  const eski = t.oyuncular.filter((o) =>
    taraf === "biz" ? o.takim === "biz" || o.takim === "kaleci" : o.takim === "rakip" || o.takim === "rakip_kaleci",
  );
  const birlesik = yeni.map((o, i) => ({ ...o, ad: eski[i]?.ad ?? "", no: eski[i]?.no || o.no, ...(eski[i]?.not ? { not: eski[i].not } : {}) }));
  const digerleri = t.oyuncular.filter((o) => !eski.includes(o));
  return {
    ...t,
    dizilis: taraf === "biz" ? dizilis : t.dizilis,
    rakipDizilis: taraf === "rakip" ? dizilis : t.rakipDizilis,
    oyuncular: taraf === "biz" ? [...birlesik, ...digerleri] : [...digerleri, ...birlesik],
  };
}

/** Hazır takım şablonunu (diziliş + oyuncu adları) bir tarafa uygular; diğer taraf korunur. */
export function sablonUygula(
  t: Tahta,
  sablon: { dizilis: string; oyuncular: string[]; numaralar?: string[]; yedekler?: [string, string, string][] },
  taraf: "biz" | "rakip",
): Tahta {
  const dizilis = DIZILISLER[sablon.dizilis] ? sablon.dizilis : "4-2-3-1";
  // Şablonda iki takım da kendi yarı sahasına dizilir (maç önü kadro grafiği gibi); isimler üst üste binmez.
  const yarim = (x: number) => 2 + x * 0.64;
  const yeni = takimKur(dizilis, taraf).map((o, i) => ({
    ...o,
    x: Math.round((taraf === "biz" ? yarim(o.x) : SAHA_EN - yarim(SAHA_EN - o.x)) * 10) / 10,
    ad: (sablon.oyuncular[i] ?? "").slice(0, 24),
    no: (sablon.numaralar?.[i] || o.no).slice(0, 3),
  }));
  const kulube: YedekOyuncu[] = (sablon.yedekler ?? []).slice(0, MAKS_YEDEK).map(([no, ad, m]) => ({
    no: no.slice(0, 3),
    ad: ad.slice(0, 24),
    m: MEVKILER.includes(m as Mevki) ? (m as Mevki) : "OS",
  }));
  const yedekler = { ...(t.yedekler ?? {}), [taraf]: kulube };
  if (!kulube.length) delete yedekler[taraf];
  const digerleri = t.oyuncular.filter((o) =>
    taraf === "biz" ? o.takim === "rakip" || o.takim === "rakip_kaleci" : o.takim === "biz" || o.takim === "kaleci",
  );
  return {
    ...t,
    dizilis: taraf === "biz" ? dizilis : t.dizilis,
    rakipDizilis: taraf === "rakip" ? dizilis : t.rakipDizilis,
    oyuncular: taraf === "biz" ? [...yeni, ...digerleri] : [...digerleri, ...yeni],
    yedekler: Object.keys(yedekler).length ? yedekler : undefined,
  };
}

/**
 * Oyuncu değişikliği: sahadaki oyuncu ile kulübedeki yedek yer değiştirir.
 * Oyuncu tüm karelerde aynı kimlikle güncellenir; çıkan oyuncu kulübeye, yedeğin yerine girer.
 */
export function oyuncuDegistir(t: Tahta, oyuncuId: string, yedekSira: number): Tahta {
  const oyuncu = t.oyuncular.find((o) => o.id === oyuncuId) ?? t.kareler?.flatMap((k) => k.oyuncular).find((o) => o.id === oyuncuId);
  if (!oyuncu) return t;
  const taraf = oyuncuTarafi(oyuncu);
  const kulube = t.yedekler?.[taraf];
  const giren = kulube?.[yedekSira];
  if (!kulube || !giren) return t;
  const kaleci = oyuncu.takim === "kaleci" || oyuncu.takim === "rakip_kaleci";
  const cikan: YedekOyuncu = { no: oyuncu.no, ad: oyuncu.ad, m: kaleci ? "KL" : giren.m === "KL" ? "OS" : giren.m };
  // Not çıkan oyuncuya aitti; giren oyuncuya taşınmaz.
  const temiz = (o: Oyuncu): Oyuncu => {
    if (o.id !== oyuncuId) return o;
    const { not: _not, ...kalan } = o;
    return { ...kalan, ad: giren.ad, no: giren.no || o.no };
  };
  return {
    ...t,
    oyuncular: t.oyuncular.map(temiz),
    ...(t.kareler ? { kareler: t.kareler.map((k) => ({ ...k, oyuncular: k.oyuncular.map(temiz) })) } : {}),
    yedekler: { ...t.yedekler, [taraf]: kulube.map((y, i) => (i === yedekSira ? cikan : y)) },
  };
}

function yedekTemizle(v: unknown): YedekOyuncu[] {
  if (!Array.isArray(v)) return [];
  return v.slice(0, MAKS_YEDEK).flatMap((y) => {
    const r = (y ?? {}) as Record<string, unknown>;
    const ad = typeof r.ad === "string" ? r.ad.slice(0, 24) : "";
    if (!ad.trim()) return [];
    return [{ no: typeof r.no === "string" ? r.no.slice(0, 3) : "", ad, m: MEVKILER.includes(r.m as Mevki) ? (r.m as Mevki) : "OS" }];
  });
}

const TURLER: IsaretTur[] = ["pas", "kosu", "surme", "rakip", "cember", "rakip_cember", "soru", "etiket", "alan", "olcu", "boya"];
const GORUNUMLER: Gorunum[] = ["tam", "yarim", "dikey"];
const TAKIMLAR: Takim[] = ["biz", "rakip", "kaleci", "rakip_kaleci"];

const sayi = (v: unknown, min: number, max: number) =>
  typeof v === "number" && Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : min;
const metin = (v: unknown, n: number) => (typeof v === "string" ? v.slice(0, n) : "");

// Dışarıdan gelen veriyi güvenli bir Tahta'ya dönüştürür (sunucuda kayıttan önce).
function kareTemizle(g: Record<string, unknown>, ymax: number): Kare {
  const oyuncular = Array.isArray(g.oyuncular) ? g.oyuncular.slice(0, 30) : [];
  const isaretler = Array.isArray(g.isaretler) ? g.isaretler.slice(0, 80) : [];
  const top = g.top && typeof g.top === "object" ? (g.top as Record<string, unknown>) : null;
  return {
    oyuncular: oyuncular.map((o, i) => {
      const r = (o ?? {}) as Record<string, unknown>;
      const takim = TAKIMLAR.includes(r.takim as Takim) ? (r.takim as Takim) : "biz";
      return {
        id: metin(r.id, 20) || `o${i}`,
        x: sayi(r.x, 0, SAHA_EN),
        y: sayi(r.y, 0, ymax),
        no: metin(r.no, 3),
        ad: metin(r.ad, 24),
        takim,
        ...(metin(r.not, 140) ? { not: metin(r.not, 140) } : {}),
      };
    }),
    top: top ? { x: sayi(top.x, 0, SAHA_EN), y: sayi(top.y, 0, ymax) } : null,
    isaretler: isaretler
      .map((m, i) => {
        const r = (m ?? {}) as Record<string, unknown>;
        if (!TURLER.includes(r.tur as IsaretTur)) return null;
        const p = Array.isArray(r.p) ? r.p.slice(0, r.tur === "boya" ? 400 : 2) : [];
        const noktalar = p.map((q) => {
          const a = Array.isArray(q) ? q : [0, 0];
          return [Math.round(sayi(a[0], -5, SAHA_EN + 5) * 10) / 10, Math.round(sayi(a[1], -5, ymax + 5) * 10) / 10] as [number, number];
        });
        if (noktalar.length === 0) return null;
        const isaret: Isaret = { id: metin(r.id, 20) || `m${i}`, tur: r.tur as IsaretTur, p: noktalar };
        if (r.tur === "etiket") isaret.metin = metin(r.metin, 28) || "Not";
        if (EGRI_TURLERI.includes(r.tur as IsaretTur) && typeof r.e === "number" && Number.isFinite(r.e)) {
          isaret.e = Math.round(Math.max(-1.2, Math.min(1.2, r.e)) * 1000) / 1000;
        }
        return isaret;
      })
      .filter((m): m is Isaret => m !== null),
  };
}

export function tahtaTemizle(girdi: unknown): Tahta | null {
  if (!girdi || typeof girdi !== "object") return null;
  const g = girdi as Record<string, unknown>;
  const tur: TahtaTur = g.tur === "taktik" ? "taktik" : "dizilis";
  const ak = g.arkaplan && typeof g.arkaplan === "object" ? (g.arkaplan as Record<string, unknown>) : null;
  const arkaplan =
    ak && typeof ak.id === "string" && /^[a-f0-9]{8,40}$/.test(ak.id)
      ? { id: ak.id, en: sayi(ak.en, 1, 10000), boy: sayi(ak.boy, 1, 10000) }
      : null;
  const ymax = arkaplan ? (arkaplan.boy / arkaplan.en) * SAHA_EN : SAHA_BOY;
  const k = (g.katmanlar && typeof g.katmanlar === "object" ? g.katmanlar : {}) as Record<string, unknown>;
  const katmanlar: Katmanlar = {};
  if (k.ofsayt === true) katmanlar.ofsayt = true;
  if (k.pas === true) katmanlar.pas = true;
  if (k.alan === true) katmanlar.alan = true;
  const kareler = Array.isArray(g.kareler)
    ? g.kareler.slice(0, MAKS_KARE - 1).filter((x): x is Record<string, unknown> => !!x && typeof x === "object").map((x) => kareTemizle(x, ymax))
    : [];
  const yg = (g.yedekler && typeof g.yedekler === "object" ? g.yedekler : {}) as Record<string, unknown>;
  const yBiz = yedekTemizle(yg.biz);
  const yRakip = yedekTemizle(yg.rakip);
  const yedekler = yBiz.length || yRakip.length ? { ...(yBiz.length ? { biz: yBiz } : {}), ...(yRakip.length ? { rakip: yRakip } : {}) } : null;
  return {
    v: 1,
    tur,
    dizilis: metin(g.dizilis, 12) || "4-3-3",
    rakipDizilis: typeof g.rakipDizilis === "string" ? metin(g.rakipDizilis, 12) : null,
    gorunum: GORUNUMLER.includes(g.gorunum as Gorunum) ? (g.gorunum as Gorunum) : "tam",
    arkaplan,
    ...kareTemizle(g, ymax),
    ...(Object.keys(katmanlar).length ? { katmanlar } : {}),
    ...(kareler.length ? { kareler } : {}),
    ...(yedekler ? { yedekler } : {}),
  };
}

/* ---------- Hareketli taktik (kareler) ---------- */

export function tumKareler(t: Tahta): Kare[] {
  return [{ oyuncular: t.oyuncular, top: t.top, isaretler: t.isaretler }, ...(t.kareler ?? [])];
}

/** Düzenlenen karenin tahta olarak görünümü (0 = ilk kare). */
export function kareGoster(t: Tahta, k: number): Tahta {
  const kare = k > 0 ? t.kareler?.[k - 1] : undefined;
  return kare ? { ...t, ...kare } : t;
}

/** Görünümde yapılan değişikliği ilgili kareye yazar; diğer kareler korunur. */
export function kareYaz(t: Tahta, k: number, v: Tahta): Tahta {
  if (k <= 0 || !t.kareler?.[k - 1]) return v;
  return {
    ...v,
    oyuncular: t.oyuncular,
    top: t.top,
    isaretler: t.isaretler,
    kareler: t.kareler.map((x, i) => (i === k - 1 ? { oyuncular: v.oyuncular, top: v.top, isaretler: v.isaretler } : x)),
  };
}

export const KARE_BEKLE = 0.7;
export const KARE_GECIS = 1.2;

export function animasyonSuresi(t: Tahta) {
  const n = tumKareler(t).length;
  return n <= 1 ? 0 : (n - 1) * (KARE_BEKLE + KARE_GECIS) + KARE_BEKLE;
}

const yumusat = (x: number) => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2);

/** Verilen andaki ara görüntü: oyuncular ve top bir sonraki kareye doğru kayar. */
export function araKare(t: Tahta, zaman: number): { tahta: Tahta; kare: number } {
  const k = tumKareler(t);
  const adim = KARE_BEKLE + KARE_GECIS;
  const i = Math.min(k.length - 1, Math.floor(zaman / adim));
  const yerel = zaman - i * adim;
  const a = k[i];
  const b = k[i + 1];
  if (!b || yerel <= KARE_BEKLE) return { tahta: { ...t, ...a, kareler: undefined }, kare: i };
  const r = yumusat(Math.min(1, (yerel - KARE_BEKLE) / KARE_GECIS));
  const sonraki = new Map(b.oyuncular.map((o) => [o.id, o]));
  const oyuncular = a.oyuncular.map((o) => {
    const h = sonraki.get(o.id);
    return h ? { ...o, x: o.x + (h.x - o.x) * r, y: o.y + (h.y - o.y) * r } : o;
  });
  const top = a.top && b.top ? { x: a.top.x + (b.top.x - a.top.x) * r, y: a.top.y + (b.top.y - a.top.y) * r } : r < 0.5 ? a.top : b.top;
  return { tahta: { ...t, oyuncular, top, isaretler: a.isaretler, kareler: undefined }, kare: i };
}
