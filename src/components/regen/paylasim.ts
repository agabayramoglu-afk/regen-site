// Yazıyı Instagram'a hazırlama: sayfalara bölme, her sayfayı canvas'a çizme, ZIP ve Reels videosu.
// Yalnızca tarayıcıda, olay işleyicilerinden ve efektlerden çağrılır.
import { zipSync } from "fflate";

import { govdeAyristir } from "@/lib/regen/metin";
import { koyuZemin, resimYukle, satirlaraBol, turuncuCizgi, yaziTipleriHazir, yuvarlakDortgen } from "./disa-aktar";

export type Bicim = "post" | "reels";
export type SlaytTur = "kapak" | "metin" | "alinti" | "cizim" | "son";

export type Slayt = {
  id: string;
  tur: SlaytTur;
  baslik: string;
  metin: string;
  /** Kullanıcının eklediği görselin tarayıcı içi adresi (sunucuya yüklenmez). */
  gorsel?: string;
};

export type YaziBilgisi = { baslik: string; konu: string; yazar: string; handle: string | null; govde: string; cizimVar: boolean };

export const OLCU: Record<Bicim, { w: number; h: number }> = {
  post: { w: 1080, h: 1350 },
  reels: { w: 1080, h: 1920 },
};

// Reels'te üstte hesap adı, altta açıklama ve sağda butonlar var: yazılar bu alanın içinde kalır.
const ALAN: Record<Bicim, { x: number; y: number; w: number; h: number }> = {
  post: { x: 90, y: 190, w: 900, h: 1000 },
  reels: { x: 80, y: 300, w: 860, h: 1160 },
};

const BUTCE: Record<Bicim, number> = { post: 360, reels: 300 };

let sayac = 0;
export const slaytId = () => `s${Date.now().toString(36)}${(sayac++).toString(36)}`;

function cumlelereBol(metin: string) {
  return metin.split(/(?<=[.!?…])\s+/).map((c) => c.trim()).filter(Boolean);
}

function parcala(metin: string, butce: number) {
  const parcalar: string[] = [];
  let simdiki = "";
  for (const cumle of cumlelereBol(metin)) {
    const parcalar2 = cumle.length > butce ? kelimeyleBol(cumle, butce) : [cumle];
    for (const c of parcalar2) {
      if (simdiki && (simdiki + " " + c).length > butce) {
        parcalar.push(simdiki);
        simdiki = c;
      } else simdiki = simdiki ? `${simdiki} ${c}` : c;
    }
  }
  if (simdiki) parcalar.push(simdiki);
  return parcalar;
}

function kelimeyleBol(cumle: string, butce: number) {
  const sonuc: string[] = [];
  let s = "";
  for (const k of cumle.split(/\s+/)) {
    if (s && (s + " " + k).length > butce) {
      sonuc.push(s);
      s = k;
    } else s = s ? `${s} ${k}` : k;
  }
  if (s) sonuc.push(s);
  return sonuc;
}

/** Yazı gövdesini seçilen biçime göre sayfalara böler. */
export function slaytlariOlustur(y: YaziBilgisi, bicim: Bicim): Slayt[] {
  const butce = BUTCE[bicim];
  const sonuc: Slayt[] = [{ id: slaytId(), tur: "kapak", baslik: y.baslik, metin: "" }];
  let bekleyenBaslik = "";
  let cizimEklendi = false;
  for (const p of govdeAyristir(y.govde)) {
    if (p.tur === "h2") {
      bekleyenBaslik = p.metin;
      continue;
    }
    if (p.tur === "alinti") {
      sonuc.push({ id: slaytId(), tur: "alinti", baslik: "", metin: p.metin });
      continue;
    }
    const butceBu = bekleyenBaslik ? butce - 60 : butce;
    parcala(p.metin, butceBu).forEach((m, i) => {
      sonuc.push({ id: slaytId(), tur: "metin", baslik: i === 0 ? bekleyenBaslik : "", metin: m });
    });
    bekleyenBaslik = "";
    if (y.cizimVar && !cizimEklendi) {
      sonuc.push({ id: slaytId(), tur: "cizim", baslik: "", metin: "" });
      cizimEklendi = true;
    }
  }
  if (y.cizimVar && !cizimEklendi) sonuc.push({ id: slaytId(), tur: "cizim", baslik: "", metin: "" });
  // Kısa son parçaları bir öncekiyle birleştir: tek cümlelik sayfa kalmasın.
  for (let i = sonuc.length - 1; i > 1; i--) {
    const a = sonuc[i - 1], b = sonuc[i];
    if (a.tur === "metin" && b.tur === "metin" && !b.baslik && b.metin.length < butce * 0.3 && (a.metin + b.metin).length <= butce * 1.15) {
      a.metin = `${a.metin} ${b.metin}`;
      sonuc.splice(i, 1);
    }
  }
  sonuc.push({ id: slaytId(), tur: "son", baslik: "Yazının tamamı Regen'de", metin: "Psikolojik ve taktik analizler için takip et" });
  return sonuc;
}

/* ---------- Çizim ---------- */

type CizimGirdi = {
  bicim: Bicim;
  sira: number;
  toplam: number;
  yazi: YaziBilgisi;
  gorsel: HTMLImageElement | null;
  cizim: HTMLImageElement | null;
  logo: HTMLImageElement;
};

function kapla(ctx: CanvasRenderingContext2D, img: HTMLImageElement, x: number, y: number, w: number, h: number, r: number) {
  const olcek = Math.max(w / img.width, h / img.height);
  const iw = img.width * olcek, ih = img.height * olcek;
  ctx.save();
  yuvarlakDortgen(ctx, x, y, w, h, r);
  ctx.clip();
  ctx.drawImage(img, x + (w - iw) / 2, y + (h - ih) / 2, iw, ih);
  ctx.restore();
}

function sigdir(ctx: CanvasRenderingContext2D, img: HTMLImageElement, x: number, y: number, w: number, h: number, r: number) {
  const olcek = Math.min(w / img.width, h / img.height);
  const iw = img.width * olcek, ih = img.height * olcek;
  const ix = x + (w - iw) / 2, iy = y + (h - ih) / 2;
  ctx.save();
  yuvarlakDortgen(ctx, ix, iy, iw, ih, r);
  ctx.clip();
  ctx.drawImage(img, ix, iy, iw, ih);
  ctx.restore();
  ctx.strokeStyle = "rgba(255,255,255,0.14)";
  ctx.lineWidth = 2;
  yuvarlakDortgen(ctx, ix, iy, iw, ih, r);
  ctx.stroke();
  return { iy, ih };
}

/** Metni verilen kutuya sığacak en büyük boyutla yazar; kullanılan yüksekliği döndürür. */
function metinYaz(
  ctx: CanvasRenderingContext2D,
  metin: string,
  kutu: { x: number; y: number; w: number; h: number },
  secenek: { agirlik: number; aile: string; maks: number; min: number; satir: number; renk: string; ortala?: boolean },
) {
  let boyut = secenek.maks;
  let satirlar: string[] = [];
  for (; boyut >= secenek.min; boyut -= 2) {
    ctx.font = `${secenek.agirlik} ${boyut}px ${secenek.aile}`;
    satirlar = metin.split("\n").flatMap((p) => satirlaraBol(ctx, p, kutu.w));
    if (satirlar.length * boyut * secenek.satir <= kutu.h) break;
  }
  boyut = Math.max(boyut, secenek.min);
  ctx.font = `${secenek.agirlik} ${boyut}px ${secenek.aile}`;
  ctx.fillStyle = secenek.renk;
  ctx.textAlign = secenek.ortala ? "center" : "left";
  const lh = boyut * secenek.satir;
  const toplamH = satirlar.length * lh;
  const y0 = secenek.ortala ? kutu.y + Math.max(0, (kutu.h - toplamH) / 2) : kutu.y;
  satirlar.forEach((s, i) => {
    if (y0 + (i + 1) * lh > kutu.y + kutu.h + lh * 0.5) return;
    ctx.fillText(s, secenek.ortala ? kutu.x + kutu.w / 2 : kutu.x, y0 + i * lh + boyut);
  });
  ctx.textAlign = "left";
  return toplamH;
}

const MONT = '"Montserrat", sans-serif';
const KALAM = '"Kalam", cursive';

export function slaytCiz(ctx: CanvasRenderingContext2D, s: Slayt, g: CizimGirdi) {
  const { w: W, h: H } = OLCU[g.bicim];
  const A = ALAN[g.bicim];
  const reels = g.bicim === "reels";
  ctx.clearRect(0, 0, W, H);
  koyuZemin(ctx, W, H);

  const ust = reels ? 200 : 90;
  const altCizgi = reels ? H - 380 : H - 110;

  // Kapak: görsel varsa tam ekran arka plan
  if (s.tur === "kapak" && g.gorsel) {
    kapla(ctx, g.gorsel, 0, 0, W, H, 0);
    const gr = ctx.createLinearGradient(0, H * 0.25, 0, H);
    gr.addColorStop(0, "rgba(11,10,9,0)");
    gr.addColorStop(0.6, "rgba(11,10,9,0.82)");
    gr.addColorStop(1, "rgba(11,10,9,0.96)");
    ctx.fillStyle = gr;
    ctx.fillRect(0, 0, W, H);
  }

  // Üst şerit: logo ve sayfa numarası
  const lw = reels ? 170 : 150;
  ctx.globalAlpha = 0.85;
  ctx.drawImage(g.logo, A.x, ust, lw, (g.logo.height / g.logo.width) * lw);
  ctx.globalAlpha = 1;
  if (s.tur !== "kapak") {
    ctx.fillStyle = "rgba(255,255,255,0.55)";
    ctx.font = `700 28px ${MONT}`;
    ctx.textAlign = "right";
    ctx.fillText(`${g.sira + 1}/${g.toplam}`, A.x + A.w, ust + 38);
    ctx.textAlign = "left";
  }

  if (s.tur === "kapak") {
    const altY = reels ? A.y + A.h : H - 170;
    ctx.fillStyle = "#FF8A4C";
    ctx.font = `700 ${reels ? 48 : 44}px ${KALAM}`;
    const baslikKutusu = { x: A.x, y: 0, w: A.w, h: reels ? 640 : 560 };
    // Başlığı alta yasla: önce yüksekliği ölç
    ctx.font = `900 96px ${MONT}`;
    let boyut = reels ? 104 : 96;
    let satirlar: string[] = [];
    for (; boyut >= 54; boyut -= 4) {
      ctx.font = `900 ${boyut}px ${MONT}`;
      satirlar = satirlaraBol(ctx, s.baslik || g.yazi.baslik, A.w);
      if (satirlar.length * boyut * 1.08 <= baslikKutusu.h) break;
    }
    const lh = boyut * 1.08;
    const yazarY = altY;
    const baslikAlt = yazarY - 70;
    const baslikUst = baslikAlt - satirlar.length * lh;
    ctx.fillStyle = "#FF8A4C";
    ctx.font = `700 ${reels ? 48 : 44}px ${KALAM}`;
    ctx.fillText(g.yazi.konu.toLocaleLowerCase("tr"), A.x, baslikUst - 30);
    ctx.fillStyle = "#FFFFFF";
    ctx.font = `900 ${boyut}px ${MONT}`;
    satirlar.forEach((l, i) => ctx.fillText(l, A.x, baslikUst + i * lh + boyut * 0.9));
    turuncuCizgi(ctx, A.x, baslikAlt + 10, 160, 8);
    ctx.fillStyle = "rgba(255,255,255,0.85)";
    ctx.font = `600 ${reels ? 34 : 32}px ${MONT}`;
    ctx.fillText(g.yazi.handle ? `${g.yazi.yazar} · @${g.yazi.handle}` : g.yazi.yazar, A.x, yazarY);
    if (!reels) {
      ctx.fillStyle = "rgba(255,255,255,0.6)";
      ctx.font = `700 30px ${MONT}`;
      ctx.textAlign = "right";
      ctx.fillText("kaydır →", A.x + A.w, yazarY);
      ctx.textAlign = "left";
    }
    return;
  }

  if (s.tur === "son") {
    const ortaY = reels ? A.y + A.h * 0.42 : H * 0.42;
    ctx.drawImage(g.logo, (W - 420) / 2, ortaY - 260, 420, (g.logo.height / g.logo.width) * 420);
    metinYaz(ctx, s.baslik, { x: A.x, y: ortaY, w: A.w, h: 140 }, { agirlik: 900, aile: MONT, maks: 64, min: 40, satir: 1.1, renk: "#FFFFFF", ortala: true });
    turuncuCizgi(ctx, (W - 180) / 2, ortaY + 170, 180, 8);
    metinYaz(ctx, s.metin, { x: A.x, y: ortaY + 210, w: A.w, h: 120 }, { agirlik: 600, aile: MONT, maks: 38, min: 28, satir: 1.3, renk: "rgba(255,255,255,0.85)", ortala: true });
    if (g.yazi.handle) {
      ctx.fillStyle = "#FF8A4C";
      ctx.font = `700 40px ${KALAM}`;
      ctx.textAlign = "center";
      ctx.fillText(`yazan: @${g.yazi.handle}`, W / 2, ortaY + 380);
      ctx.textAlign = "left";
    }
    return;
  }

  let y = A.y;
  let kalan = A.h;

  if (s.tur === "cizim" && g.cizim) {
    const metinVar = !!s.metin.trim();
    const kutuH = metinVar ? kalan * 0.6 : kalan * 0.85;
    const { iy, ih } = sigdir(ctx, g.cizim, A.x, y, A.w, kutuH, 28);
    y = iy + ih + 40;
    kalan = A.y + A.h - y;
    ctx.fillStyle = "#FF8A4C";
    ctx.font = `700 40px ${KALAM}`;
    ctx.fillText(s.baslik || "taktik çizim", A.x, y + 30);
    y += 70;
    kalan -= 70;
  } else if (g.gorsel) {
    const metinVar = !!(s.metin.trim() || s.baslik.trim());
    const kutuH = metinVar ? kalan * 0.48 : kalan;
    const { iy, ih } = sigdir(ctx, g.gorsel, A.x, y, A.w, kutuH, 28);
    y = iy + ih + 50;
    kalan = A.y + A.h - y;
  }

  if (s.tur === "alinti") {
    ctx.fillStyle = "rgba(249,75,2,0.9)";
    ctx.font = `900 220px ${MONT}`;
    ctx.fillText("“", A.x - 10, y + 170);
    metinYaz(ctx, s.metin, { x: A.x, y: y + 150, w: A.w, h: kalan - 200 }, { agirlik: 700, aile: KALAM, maks: reels ? 76 : 70, min: 40, satir: 1.25, renk: "#FF8A4C" });
    return;
  }

  if (s.tur === "metin" || s.tur === "cizim") {
    if (s.tur === "metin" && s.baslik.trim()) {
      const h = metinYaz(ctx, s.baslik, { x: A.x, y, w: A.w, h: 200 }, { agirlik: 900, aile: MONT, maks: reels ? 64 : 58, min: 40, satir: 1.1, renk: "#FFFFFF" });
      turuncuCizgi(ctx, A.x, y + h + 18, 120, 7);
      y += h + 60;
      kalan -= h + 60;
    }
    if (s.metin.trim()) {
      metinYaz(ctx, s.metin, { x: A.x, y, w: A.w, h: kalan }, {
        agirlik: 600,
        aile: MONT,
        maks: reels ? 58 : 52,
        min: 28,
        satir: 1.48,
        renk: "rgba(255,255,255,0.92)",
      });
    }
  }

  // Alt: kısa marka imzası
  if (!reels) {
    ctx.fillStyle = "rgba(255,255,255,0.45)";
    ctx.font = `600 24px ${MONT}`;
    ctx.fillText(g.yazi.handle ? `@${g.yazi.handle} · regen` : "regen", A.x, altCizgi + 40);
  }
}

/* ---------- Toplu çizim, indirme ---------- */

export type HazirGorseller = { logo: HTMLImageElement; cizim: HTMLImageElement | null; gorseller: Map<string, HTMLImageElement> };

export async function gorselleriHazirla(slaytlar: Slayt[], cizim: HTMLImageElement | null, eski?: HazirGorseller): Promise<HazirGorseller> {
  await yaziTipleriHazir();
  const logo = eski?.logo ?? (await resimYukle("/assets/regen/logo-beyaz.png"));
  const gorseller = new Map<string, HTMLImageElement>();
  for (const s of slaytlar) {
    if (!s.gorsel || gorseller.has(s.gorsel)) continue;
    const var_ = eski?.gorseller.get(s.gorsel);
    gorseller.set(s.gorsel, var_ ?? (await resimYukle(s.gorsel)));
  }
  return { logo, cizim, gorseller };
}

export function slaytCanvas(s: Slayt, i: number, slaytlar: Slayt[], bicim: Bicim, yazi: YaziBilgisi, hg: HazirGorseller) {
  const { w, h } = OLCU[bicim];
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");
  if (ctx) {
    slaytCiz(ctx, s, {
      bicim,
      sira: i,
      toplam: slaytlar.length,
      yazi,
      gorsel: s.gorsel ? (hg.gorseller.get(s.gorsel) ?? null) : null,
      cizim: hg.cizim,
      logo: hg.logo,
    });
  }
  return c;
}

function blob(c: HTMLCanvasElement, tur = "image/png", kalite?: number): Promise<Blob> {
  return new Promise((coz, red) => c.toBlob((b) => (b ? coz(b) : red(new Error("Görsel hazırlanamadı."))), tur, kalite));
}

function dosyaIndir(b: Blob, ad: string) {
  const url = URL.createObjectURL(b);
  const a = document.createElement("a");
  a.href = url;
  a.download = ad;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}

export async function tekIndir(c: HTMLCanvasElement, ad: string) {
  dosyaIndir(await blob(c), ad);
}

export async function zipIndir(canvaslar: HTMLCanvasElement[], onEk: string) {
  const dosyalar: Record<string, [Uint8Array, { level: 0 }]> = {};
  for (let i = 0; i < canvaslar.length; i++) {
    const b = await blob(canvaslar[i]);
    dosyalar[`${onEk}-${String(i + 1).padStart(2, "0")}.png`] = [new Uint8Array(await b.arrayBuffer()), { level: 0 }];
  }
  const zip = zipSync(dosyalar);
  dosyaIndir(new Blob([zip.buffer as ArrayBuffer], { type: "application/zip" }), `${onEk}.zip`);
}

export function videoDestekli() {
  return typeof MediaRecorder !== "undefined" && typeof HTMLCanvasElement.prototype.captureStream === "function";
}

/** Sayfaları sırayla gösteren, hafif yakınlaşmalı ve yumuşak geçişli dikey video kaydeder. */
export async function reelsVideosu(canvaslar: HTMLCanvasElement[], ad: string, ilerleme: (oran: number) => void, sure = 3.2) {
  const { w: W, h: H } = OLCU.reels;
  const sahne = document.createElement("canvas");
  sahne.width = W;
  sahne.height = H;
  const ctx = sahne.getContext("2d");
  if (!ctx) throw new Error("Video hazırlanamadı.");
  const tipler = ["video/mp4;codecs=avc1.42E01E", "video/mp4", "video/webm;codecs=vp9", "video/webm"];
  const tip = tipler.find((t) => MediaRecorder.isTypeSupported(t)) ?? "video/webm";
  const uzanti = tip.startsWith("video/mp4") ? "mp4" : "webm";
  const akis = sahne.captureStream(30);
  const kaydedici = new MediaRecorder(akis, { mimeType: tip, videoBitsPerSecond: 8_000_000 });
  const parcalar: Blob[] = [];
  kaydedici.ondataavailable = (e) => e.data.size && parcalar.push(e.data);
  const bitti = new Promise<void>((coz) => (kaydedici.onstop = () => coz()));

  const gecis = 0.35;
  const toplam = canvaslar.length * sure;
  const ciz = (t: number) => {
    const i = Math.min(canvaslar.length - 1, Math.floor(t / sure));
    const yerel = t - i * sure;
    const kare = (c: HTMLCanvasElement, yt: number, alfa: number) => {
      const z = 1 + 0.05 * Math.min(1, yt / sure);
      ctx.globalAlpha = alfa;
      ctx.drawImage(c, (W - W * z) / 2, (H - H * z) / 2, W * z, H * z);
    };
    ctx.globalAlpha = 1;
    ctx.fillStyle = "#0B0A09";
    ctx.fillRect(0, 0, W, H);
    kare(canvaslar[i], yerel, 1);
    if (i > 0 && yerel < gecis) kare(canvaslar[i - 1], yerel + sure, 1 - yerel / gecis);
    ctx.globalAlpha = 1;
  };

  ciz(0);
  kaydedici.start(500);
  const bas = performance.now();
  await new Promise<void>((coz) => {
    const adim = () => {
      const t = (performance.now() - bas) / 1000;
      if (t >= toplam) {
        ciz(toplam - 0.001);
        coz();
        return;
      }
      ciz(t);
      ilerleme(t / toplam);
      requestAnimationFrame(adim);
    };
    requestAnimationFrame(adim);
  });
  await new Promise((r) => setTimeout(r, 250));
  kaydedici.stop();
  await bitti;
  ilerleme(1);
  dosyaIndir(new Blob(parcalar, { type: tip.split(";")[0] }), `${ad}.${uzanti}`);
  return uzanti;
}
