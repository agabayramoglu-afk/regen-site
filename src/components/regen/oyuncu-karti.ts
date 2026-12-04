// Oyuncu puan kartı: FM özellik sayfası, çokgen ve roller tek görselde (post 4:5 ya da story 9:16).
import { GRUP_ADI, puanRengi, sayfaDuzeni, sayiYaz, type Puanlar } from "@/lib/regen/oyuncu";
import { canvasIndir, koyuZemin, resimYukle, turuncuCizgi, yaziTipleriHazir, yuvarlakDortgen } from "./disa-aktar";

export type KartVerisi = {
  ad: string;
  alt: string;
  mevki: string;
  puanlar: Puanlar;
  eksenler: { ad: string; deger: number | null }[];
  roller: { ad: string; yildiz: number }[];
  genel: number | null;
  mevcut: number | null;
  potansiyel: number | null;
  kaynak: string;
  dosya: string;
};

const MONT = '"Montserrat", sans-serif';
const KALAM = '"Kalam", cursive';

function yildizCiz(ctx: CanvasRenderingContext2D, x: number, y: number, deger: number, boyut: number) {
  const yol = new Path2D("M12 2.5l2.9 6.1 6.6.8-4.9 4.5 1.3 6.6L12 17.2l-5.9 3.3 1.3-6.6-4.9-4.5 6.6-.8z");
  for (let i = 0; i < 5; i++) {
    const dolu = Math.max(0, Math.min(1, deger - i));
    ctx.save();
    ctx.translate(x + i * (boyut + 4), y);
    ctx.scale(boyut / 24, boyut / 24);
    ctx.fillStyle = "rgba(255,255,255,0.15)";
    ctx.fill(yol);
    if (dolu > 0) {
      ctx.beginPath();
      ctx.rect(0, 0, 24 * dolu, 24);
      ctx.clip();
      ctx.fillStyle = "#F94B02";
      ctx.fill(yol);
    }
    ctx.restore();
  }
}

function cokgen(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, eksenler: KartVerisi["eksenler"]) {
  const n = eksenler.length;
  const nokta = (i: number, v: number) => {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / n;
    const k = (Math.max(0, Math.min(20, v)) / 20) * r;
    return [cx + Math.cos(a) * k, cy + Math.sin(a) * k];
  };
  ctx.strokeStyle = "rgba(255,255,255,0.13)";
  ctx.lineWidth = 2;
  for (const s of [5, 10, 15, 20]) {
    ctx.beginPath();
    eksenler.forEach((_, i) => {
      const [x, y] = nokta(i, s);
      if (i) ctx.lineTo(x, y);
      else ctx.moveTo(x, y);
    });
    ctx.closePath();
    ctx.stroke();
  }
  ctx.beginPath();
  eksenler.forEach((e, i) => {
    const [x, y] = nokta(i, e.deger ?? 0);
    if (i) ctx.lineTo(x, y);
    else ctx.moveTo(x, y);
  });
  ctx.closePath();
  ctx.fillStyle = "rgba(249,75,2,0.42)";
  ctx.fill();
  ctx.strokeStyle = "#F94B02";
  ctx.lineWidth = 5;
  ctx.lineJoin = "round";
  ctx.stroke();
  ctx.fillStyle = "#BDB2A8";
  ctx.font = `700 22px ${MONT}`;
  ctx.textBaseline = "middle";
  eksenler.forEach((e, i) => {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / n;
    const x = cx + Math.cos(a) * (r + 22), y = cy + Math.sin(a) * (r + 22);
    ctx.textAlign = Math.abs(Math.cos(a)) < 0.2 ? "center" : Math.cos(a) > 0 ? "left" : "right";
    ctx.fillText(e.ad, x, y);
  });
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
}

export async function oyuncuKartiIndir(v: KartVerisi, bicim: "post" | "story") {
  await yaziTipleriHazir();
  const W = 1080, H = bicim === "post" ? 1350 : 1920;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  koyuZemin(ctx, W, H);
  const X = 70;
  let y = bicim === "post" ? 70 : 250;

  const logo = await resimYukle("/assets/regen/logo-beyaz.png");
  ctx.globalAlpha = 0.85;
  ctx.drawImage(logo, X, y, 150, (logo.height / logo.width) * 150);
  ctx.globalAlpha = 1;
  ctx.fillStyle = "#FF8A4C";
  ctx.font = `700 36px ${KALAM}`;
  ctx.textAlign = "right";
  ctx.fillText("scout raporu", W - X, y + 36);
  ctx.textAlign = "left";
  y += 110;

  // Başlık satırı
  ctx.fillStyle = "rgba(249,75,2,0.18)";
  yuvarlakDortgen(ctx, X, y, 104, 104, 22);
  ctx.fill();
  ctx.fillStyle = "#FF8A4C";
  ctx.font = `900 34px ${MONT}`;
  ctx.textAlign = "center";
  ctx.fillText(v.mevki, X + 52, y + 64);
  ctx.textAlign = "left";
  ctx.fillStyle = "#FFFFFF";
  let boyut = 64;
  do {
    ctx.font = `900 ${boyut}px ${MONT}`;
    boyut -= 2;
  } while (ctx.measureText(v.ad).width > 640 && boyut > 36);
  ctx.fillText(v.ad, X + 130, y + 56);
  ctx.fillStyle = "rgba(255,255,255,0.7)";
  ctx.font = `600 26px ${MONT}`;
  let alt = v.alt;
  while (ctx.measureText(alt).width > 560 && alt.length > 4) alt = `${alt.slice(0, -2).trimEnd()}…`;
  ctx.fillText(alt, X + 130, y + 98);
  if (v.genel !== null) {
    ctx.fillStyle = puanRengi(v.genel);
    ctx.font = `900 86px ${MONT}`;
    ctx.textAlign = "right";
    ctx.fillText(sayiYaz(v.genel), W - X, y + 76);
    ctx.fillStyle = "rgba(255,255,255,0.55)";
    ctx.font = `700 22px ${MONT}`;
    ctx.fillText("ortalama / 20", W - X, y + 108);
    ctx.textAlign = "left";
  }
  y += 150;

  // Özellikler: üç sütun
  const duzen = sayfaDuzeni(v.mevki);
  const sutunW = (W - 2 * X - 40) / 3;
  const satirH = bicim === "post" ? 33 : 38;
  let enAlt = y;
  duzen.forEach((g, si) => {
    const sx = X + si * (sutunW + 20);
    let sy = y;
    ctx.fillStyle = "rgba(255,255,255,0.55)";
    ctx.font = `800 20px ${MONT}`;
    ctx.fillText(GRUP_ADI[g.grup].toLocaleUpperCase("tr"), sx, sy);
    sy += 14;
    ctx.fillStyle = "rgba(255,255,255,0.15)";
    ctx.fillRect(sx, sy, sutunW, 2);
    sy += satirH - 4;
    for (const oz of g.ozellikler) {
      ctx.fillStyle = "rgba(255,255,255,0.85)";
      ctx.font = `600 21px ${MONT}`;
      ctx.fillText(oz.ad, sx, sy);
      const d = v.puanlar[oz.id];
      ctx.fillStyle = puanRengi(d);
      ctx.font = `${d !== undefined && d >= 11 ? 900 : 700} 24px ${MONT}`;
      ctx.textAlign = "right";
      ctx.fillText(d === undefined ? "–" : Number.isInteger(d) ? String(d) : sayiYaz(d), sx + sutunW, sy);
      ctx.textAlign = "left";
      sy += satirH;
    }
    enAlt = Math.max(enAlt, sy);
  });
  y = enAlt + 10;

  // Çokgen ve roller
  const altH = (bicim === "post" ? H - 90 : H - 400) - y;
  const r = Math.min(150, altH / 2 - 50);
  if (r > 70) {
    cokgen(ctx, X + 40 + r + 70, y + altH / 2, r, v.eksenler);
    const rx = X + 2 * r + 260;
    let ry = y + altH / 2 - 120;
    ctx.fillStyle = "#FF8A4C";
    ctx.font = `700 34px ${KALAM}`;
    ctx.fillText("en uygun roller", rx, ry);
    ry += 30;
    for (const rol of v.roller.slice(0, 3)) {
      ctx.fillStyle = "#FFFFFF";
      ctx.font = `800 26px ${MONT}`;
      ctx.fillText(rol.ad, rx, ry + 30);
      yildizCiz(ctx, rx, ry + 44, rol.yildiz, 22);
      ry += 86;
    }
    if (v.mevcut !== null || v.potansiyel !== null) {
      ctx.fillStyle = "rgba(255,255,255,0.6)";
      ctx.font = `700 20px ${MONT}`;
      if (v.mevcut !== null) {
        ctx.fillText("MEVCUT", rx, ry + 24);
        yildizCiz(ctx, rx + 120, ry + 4, v.mevcut, 24);
      }
      if (v.potansiyel !== null) {
        ctx.fillText("POTANSİYEL", rx, ry + 64);
        yildizCiz(ctx, rx + 150, ry + 44, v.potansiyel, 24);
      }
    }
  }

  const altY = bicim === "post" ? H - 50 : H - 330;
  turuncuCizgi(ctx, X, altY - 10, 100, 6);
  ctx.fillStyle = "rgba(255,255,255,0.7)";
  ctx.font = `600 22px ${MONT}`;
  ctx.fillText(v.kaynak, X + 120, altY);
  canvasIndir(canvas, v.dosya);
}
