// Tahta için otomatik analiz katmanları. Koordinatlar metre (x 0..105, "biz" sağa hücum eder).
import { Delaunay } from "d3-delaunay";

import { SAHA_BOY, SAHA_EN, type Oyuncu, type Tahta } from "./board";

const bizden = (o: Oyuncu) => o.takim === "biz" || o.takim === "kaleci";
const rakipten = (o: Oyuncu) => o.takim === "rakip" || o.takim === "rakip_kaleci";

/** Ofsayt çizgisi: sondan ikinci rakip, top ve orta saha çizgisinin en ileridekisi. */
export function ofsaytCizgisi(t: Pick<Tahta, "oyuncular" | "top">) {
  const rakipX = t.oyuncular.filter(rakipten).map((o) => o.x).sort((a, b) => b - a);
  if (rakipX.length < 2) return null;
  const x = Math.max(rakipX[1], t.top?.x ?? 0, SAHA_EN / 2);
  const ofsaytta = t.oyuncular.filter((o) => o.takim === "biz" && o.x > x + 0.3).map((o) => o.id);
  return { x, ofsaytta };
}

function segmenteUzaklik(px: number, py: number, ax: number, ay: number, bx: number, by: number) {
  const dx = bx - ax, dy = by - ay;
  const l2 = dx * dx + dy * dy || 1;
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / l2));
  return { d: Math.hypot(px - (ax + t * dx), py - (ay + t * dy)), t };
}

/**
 * Pas açıları: topa en yakın oyuncumuzdan diğer oyuncularımıza çizgiler.
 * Bir rakip pas çizgisine, mesafeyle büyüyen bir koridor içinde yakınsa açı kapalı sayılır.
 */
export function pasAcilari(t: Pick<Tahta, "oyuncular" | "top">) {
  if (!t.top) return null;
  const top = t.top;
  const bizimkiler = t.oyuncular.filter(bizden);
  const tasiyici = bizimkiler
    .map((o) => ({ o, d: Math.hypot(o.x - top.x, o.y - top.y) }))
    .sort((a, b) => a.d - b.d)[0];
  if (!tasiyici || tasiyici.d > 4) return null;
  const a = tasiyici.o;
  const rakipler = t.oyuncular.filter(rakipten);
  const hatlar = bizimkiler
    .filter((o) => o.id !== a.id)
    .map((o) => {
      const uzunluk = Math.hypot(o.x - a.x, o.y - a.y);
      const acik = !rakipler.some((r) => {
        const { d, t: k } = segmenteUzaklik(r.x, r.y, a.x, a.y, o.x, o.y);
        // Rakip pasın başında ya da sonunda değil, yolunda olmalı; koridor uzak paslarda genişler.
        return k > 0.04 && k < 0.97 && d < 1.2 + uzunluk * k * 0.05;
      });
      return { hedef: o, uzunluk, acik };
    })
    .filter((h) => h.uzunluk <= 50);
  return { tasiyici: a, hatlar, acikSayisi: hatlar.filter((h) => h.acik).length };
}

function alan(poly: [number, number][]) {
  let s = 0;
  for (let i = 0; i < poly.length; i++) {
    const [x1, y1] = poly[i];
    const [x2, y2] = poly[(i + 1) % poly.length];
    s += x1 * y2 - x2 * y1;
  }
  return Math.abs(s) / 2;
}

/** Alan hakimiyeti: her noktayı en yakın oyuncuya veren Voronoi bölgeleri. */
export function alanHakimiyeti(t: Pick<Tahta, "oyuncular">) {
  const o = t.oyuncular;
  if (o.length < 3 || !o.some(bizden) || !o.some(rakipten)) return null;
  // Aynı noktadaki oyuncular Voronoi'yi bozmasın diye çok küçük kaydırma.
  const noktalar = o.map((x, i) => [x.x + (i % 7) * 1e-4, x.y + (i % 5) * 1e-4] as [number, number]);
  const v = Delaunay.from(noktalar).voronoi([0, 0, SAHA_EN, SAHA_BOY]);
  let biz = 0;
  const hucreler = o.flatMap((oyuncu, i) => {
    const p = v.cellPolygon(i) as [number, number][] | null;
    if (!p) return [];
    const a = alan(p);
    if (bizden(oyuncu)) biz += a;
    return [{ id: oyuncu.id, biz: bizden(oyuncu), poly: p }];
  });
  return { hucreler, bizYuzde: Math.round((biz / (SAHA_EN * SAHA_BOY)) * 100) };
}
