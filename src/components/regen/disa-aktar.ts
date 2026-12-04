// Tarayıcı tarafı yardımcılar: çizimi görsel olarak indirme (yatay ve 9:16), görsel küçültme ve yükleme.
// Yalnızca olay işleyicilerinden çağrılır; modül düzeyinde tarayıcı nesnesi kullanmaz.

async function veriAdresi(url: string): Promise<string> {
  const yanit = await fetch(url);
  const blob = await yanit.blob();
  return await new Promise((coz, red) => {
    const r = new FileReader();
    r.onload = () => coz(String(r.result));
    r.onerror = () => red(r.error);
    r.readAsDataURL(blob);
  });
}

function resimYukle(src: string): Promise<HTMLImageElement> {
  return new Promise((coz, red) => {
    const img = new Image();
    img.onload = () => coz(img);
    img.onerror = () => red(new Error("Görsel yüklenemedi."));
    img.src = src;
  });
}

/** SVG'yi (içindeki arka plan görseliyle birlikte) bir <img> olarak hazırlar. */
export async function svgResmi(svg: SVGSVGElement, genislik: number) {
  const kopya = svg.cloneNode(true) as SVGSVGElement;
  const vb = (svg.getAttribute("viewBox") ?? "0 0 1130 760").split(/\s+/).map(Number);
  const oran = vb[3] / vb[2];
  const yukseklik = Math.round(genislik * oran);
  kopya.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  kopya.setAttribute("width", String(genislik));
  kopya.setAttribute("height", String(yukseklik));
  kopya.removeAttribute("style");
  for (const el of Array.from(kopya.querySelectorAll("[data-tutamak]"))) el.remove();
  // SVG görsel olarak açıldığında dış adresleri yüklemez: arka planı gömülü veriye çevir.
  for (const el of Array.from(kopya.querySelectorAll("image"))) {
    const href = el.getAttribute("href");
    if (href && !href.startsWith("data:")) el.setAttribute("href", await veriAdresi(href));
  }
  const veri = new XMLSerializer().serializeToString(kopya);
  const url = URL.createObjectURL(new Blob([veri], { type: "image/svg+xml;charset=utf-8" }));
  try {
    const img = await resimYukle(url);
    return { img, genislik, yukseklik };
  } finally {
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  }
}

function indir(canvas: HTMLCanvasElement, dosyaAdi: string) {
  const a = document.createElement("a");
  a.download = dosyaAdi;
  a.href = canvas.toDataURL("image/png");
  a.click();
}

export function dosyaAdi(on: string, baslik: string) {
  const temiz = (baslik || "cizim")
    .toLocaleLowerCase("tr")
    .replace(/[^a-z0-9çğıöşü]+/gi, "-")
    .replace(/^-+|-+$/g, "");
  return `regen-${on}-${temiz || "cizim"}.png`;
}

export async function yatayIndir(svg: SVGSVGElement, ad: string) {
  const { img, genislik, yukseklik } = await svgResmi(svg, 2260);
  const canvas = document.createElement("canvas");
  canvas.width = genislik;
  canvas.height = yukseklik;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.fillStyle = "#0B0A09";
  ctx.fillRect(0, 0, genislik, yukseklik);
  ctx.drawImage(img, 0, 0, genislik, yukseklik);
  indir(canvas, ad);
}

export function satirlaraBol(ctx: CanvasRenderingContext2D, metin: string, maks: number) {
  const kelimeler = metin.split(/\s+/).filter(Boolean);
  const satirlar: string[] = [];
  let satir = "";
  for (const k of kelimeler) {
    const dene = satir ? `${satir} ${k}` : k;
    if (ctx.measureText(dene).width > maks && satir) {
      satirlar.push(satir);
      satir = k;
    } else satir = dene;
  }
  if (satir) satirlar.push(satir);
  return satirlar;
}

function yuvarlakDortgen(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function koyuZemin(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.fillStyle = "#0B0A09";
  ctx.fillRect(0, 0, w, h);
  const g1 = ctx.createRadialGradient(w * 0.9, 0, 0, w * 0.9, 0, w * 0.9);
  g1.addColorStop(0, "rgba(249,75,2,0.38)");
  g1.addColorStop(1, "rgba(249,75,2,0)");
  ctx.fillStyle = g1;
  ctx.fillRect(0, 0, w, h);
  const g2 = ctx.createRadialGradient(0, h, 0, 0, h, w);
  g2.addColorStop(0, "rgba(122,28,3,0.45)");
  g2.addColorStop(1, "rgba(122,28,3,0)");
  ctx.fillStyle = g2;
  ctx.fillRect(0, 0, w, h);
}

export function turuncuCizgi(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, kalinlik = 8) {
  const g = ctx.createLinearGradient(x, 0, x + w, 0);
  g.addColorStop(0, "#FFB27F");
  g.addColorStop(0.5, "#F94B02");
  g.addColorStop(1, "#7A1C03");
  ctx.fillStyle = g;
  yuvarlakDortgen(ctx, x, y, w, kalinlik, kalinlik / 2);
  ctx.fill();
}

export async function yaziTipleriHazir() {
  try {
    await Promise.all([
      document.fonts.load('900 72px "Montserrat"'),
      document.fonts.load('600 34px "Montserrat"'),
      document.fonts.load('700 44px "Kalam"'),
    ]);
  } catch {
    /* yedek yazı tipiyle devam */
  }
}

/** Instagram Reels/Story için 1080x1920 görsel. */
export async function dikeyIndir(svg: SVGSVGElement, secenek: { baslik: string; ust: string; ad: string }) {
  await yaziTipleriHazir();
  const W = 1080, H = 1920;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  koyuZemin(ctx, W, H);

  const logo = await resimYukle("/assets/regen/logo-beyaz.png");
  const lw = 250;
  ctx.drawImage(logo, 80, 130, lw, (logo.height / logo.width) * lw);

  ctx.fillStyle = "#FF8A4C";
  ctx.font = '700 44px "Kalam", cursive';
  ctx.fillText(secenek.ust, 80, 350);

  ctx.fillStyle = "#FFFFFF";
  ctx.font = '900 76px "Montserrat", sans-serif';
  const satirlar = satirlaraBol(ctx, secenek.baslik || "Taktik çizim", 920).slice(0, 3);
  let y = 440;
  for (const s of satirlar) {
    ctx.fillText(s, 80, y);
    y += 86;
  }

  const { img, genislik, yukseklik } = await svgResmi(svg, 2000);
  const maksG = 960, maksY = 1840 - (y + 30) - 180;
  const olcek = Math.min(maksG / genislik, maksY / yukseklik);
  const gw = genislik * olcek, gh = yukseklik * olcek;
  const gx = (W - gw) / 2, gy = y + 30;
  ctx.save();
  yuvarlakDortgen(ctx, gx, gy, gw, gh, 36);
  ctx.clip();
  ctx.drawImage(img, gx, gy, gw, gh);
  ctx.restore();
  ctx.strokeStyle = "rgba(255,255,255,0.12)";
  ctx.lineWidth = 2;
  yuvarlakDortgen(ctx, gx, gy, gw, gh, 36);
  ctx.stroke();

  turuncuCizgi(ctx, 80, H - 200, 140);
  ctx.fillStyle = "rgba(255,255,255,0.85)";
  ctx.font = '600 34px "Montserrat", sans-serif';
  ctx.fillText("Psikolojik ve taktik analizler için takip et", 80, H - 130);
  indir(canvas, secenek.ad);
}

/** Yüklemeden önce görseli en fazla 1600 px'e küçültüp JPEG'e çevirir. */
export async function gorselKucult(dosya: File, maks = 1600) {
  const url = URL.createObjectURL(dosya);
  try {
    const img = await resimYukle(url);
    const olcek = Math.min(1, maks / Math.max(img.width, img.height));
    const en = Math.max(1, Math.round(img.width * olcek));
    const boy = Math.max(1, Math.round(img.height * olcek));
    const canvas = document.createElement("canvas");
    canvas.width = en;
    canvas.height = boy;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Görsel işlenemedi.");
    ctx.drawImage(img, 0, 0, en, boy);
    const blob: Blob = await new Promise((coz, red) =>
      canvas.toBlob((b) => (b ? coz(b) : red(new Error("Görsel işlenemedi."))), "image/jpeg", 0.84),
    );
    return { blob, en, boy };
  } finally {
    URL.revokeObjectURL(url);
  }
}

export async function gorselYukle(dosya: File, tur: "cizim" | "kapak" | "forma") {
  if (!dosya.type.startsWith("image/")) throw new Error("Lütfen bir görsel dosyası seç.");
  const { blob, en, boy } = await gorselKucult(dosya, tur === "kapak" ? 2000 : 1600);
  const form = new FormData();
  form.append("file", new File([blob], "gorsel.jpg", { type: "image/jpeg" }));
  form.append("tur", tur);
  form.append("en", String(en));
  form.append("boy", String(boy));
  const yanit = await fetch("/api/gorsel", { method: "POST", body: form });
  const veri = (await yanit.json().catch(() => null)) as { ok?: boolean; id?: string; en?: number; boy?: number; hata?: string } | null;
  if (!yanit.ok || !veri?.id) throw new Error(veri?.hata ?? "Görsel yüklenemedi.");
  return { id: veri.id, en: veri.en ?? en, boy: veri.boy ?? boy };
}

/** Bir Path2D'yi verilen kutuya ölçekleyip çizer (forma gibi basit şekiller için). */
export function yolCiz(ctx: CanvasRenderingContext2D, d: string, x: number, y: number, olcek: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(olcek, olcek);
  const p = new Path2D(d);
  ctx.fill(p);
  ctx.restore();
}

export { indir as canvasIndir, resimYukle, yuvarlakDortgen };

const FORMA_YOLU = "M33 18 L43 13 Q50 19 57 13 L67 18 L84 30 L77 44 L69 40 L69 84 L31 84 L31 40 L23 44 L16 30 Z";

export type AnalistKartVerisi = {
  isim: string;
  handle: string;
  formaDolgu: string;
  formaYazi: string;
  formaMetni: string;
  konum: string;
  favoriler: { ad: string; deger: string }[];
  istatistik: { ad: string; deger: number }[];
  sahaBasligi: string;
};

/** Profil için paylaşılabilir 1080x1350 "analist kartı". */
export async function analistKartiIndir(v: AnalistKartVerisi, svg: SVGSVGElement | null) {
  await yaziTipleriHazir();
  const W = 1080, H = 1350;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  koyuZemin(ctx, W, H);

  ctx.strokeStyle = "rgba(255,255,255,0.14)";
  ctx.lineWidth = 2;
  yuvarlakDortgen(ctx, 40, 40, W - 80, H - 80, 48);
  ctx.stroke();

  const logo = await resimYukle("/assets/regen/logo-beyaz.png");
  ctx.globalAlpha = 0.9;
  ctx.drawImage(logo, 90, 90, 190, (logo.height / logo.width) * 190);
  ctx.globalAlpha = 1;
  ctx.fillStyle = "#FF8A4C";
  ctx.font = '700 40px "Kalam", cursive';
  ctx.textAlign = "right";
  ctx.fillText("analist kartı", W - 90, 130);
  ctx.textAlign = "left";

  // Forma
  ctx.fillStyle = "#15120F";
  ctx.beginPath();
  ctx.arc(190, 330, 100, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.16)";
  ctx.stroke();
  ctx.fillStyle = v.formaDolgu;
  yolCiz(ctx, FORMA_YOLU, 90, 230, 2);
  ctx.fillStyle = v.formaYazi;
  ctx.font = `900 ${v.formaMetni.length > 2 ? 36 : 52}px "Montserrat", sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(v.formaMetni, 190, 354);
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";

  ctx.fillStyle = "#FFFFFF";
  ctx.font = '900 64px "Montserrat", sans-serif';
  const ad = satirlaraBol(ctx, v.isim, 660)[0] ?? v.isim;
  ctx.fillText(ad, 330, 320);
  ctx.fillStyle = "rgba(255,255,255,0.7)";
  ctx.font = '600 32px "Montserrat", sans-serif';
  ctx.fillText(`@${v.handle}${v.konum ? `  ·  ${v.konum}` : ""}`, 330, 372);

  // Saha
  let y = 470;
  if (svg) {
    const { img, genislik, yukseklik } = await svgResmi(svg, 1800);
    const gw = W - 180;
    const gh = Math.min(470, (yukseklik / genislik) * gw);
    const gwGercek = (genislik / yukseklik) * gh;
    const gx = (W - gwGercek) / 2;
    ctx.save();
    yuvarlakDortgen(ctx, gx, y, gwGercek, gh, 28);
    ctx.clip();
    ctx.drawImage(img, gx, y, gwGercek, gh);
    ctx.restore();
    ctx.fillStyle = "rgba(255,255,255,0.8)";
    ctx.font = '700 34px "Kalam", cursive';
    ctx.fillText(v.sahaBasligi, 90, y + gh + 52);
    y += gh + 90;
  }

  // Favoriler
  const fav = v.favoriler.slice(0, 3);
  if (fav.length) {
    const kutuW = (W - 180 - (fav.length - 1) * 20) / fav.length;
    fav.forEach((f, i) => {
      const x = 90 + i * (kutuW + 20);
      ctx.fillStyle = "rgba(255,255,255,0.06)";
      yuvarlakDortgen(ctx, x, y, kutuW, 110, 22);
      ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.6)";
      ctx.font = '600 24px "Montserrat", sans-serif';
      ctx.fillText(f.ad, x + 24, y + 42);
      ctx.fillStyle = "#FFFFFF";
      ctx.font = '800 32px "Montserrat", sans-serif';
      ctx.fillText(satirlaraBol(ctx, f.deger, kutuW - 48)[0] ?? f.deger, x + 24, y + 86);
    });
    y += 140;
  }

  // İstatistik
  const ist = v.istatistik;
  const sw = (W - 180) / ist.length;
  ist.forEach((s, i) => {
    const x = 90 + i * sw;
    ctx.fillStyle = "#FFFFFF";
    ctx.font = '900 72px "Montserrat", sans-serif';
    ctx.fillText(String(s.deger), x, Math.min(y + 80, H - 170));
    ctx.fillStyle = "rgba(255,255,255,0.6)";
    ctx.font = '600 26px "Montserrat", sans-serif';
    ctx.fillText(s.ad, x, Math.min(y + 118, H - 132));
  });

  turuncuCizgi(ctx, 90, H - 110, 120, 6);
  ctx.fillStyle = "rgba(255,255,255,0.75)";
  ctx.font = '600 26px "Montserrat", sans-serif';
  ctx.fillText(`regen · /uye/${v.handle}`, 230, H - 100);
  indir(canvas, `regen-analist-karti-${v.handle}.png`);
}
