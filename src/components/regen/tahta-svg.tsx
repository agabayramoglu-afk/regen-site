// Karakalem saha ve Regen vurgu dili. Hem düzenleyici hem salt-okunur görünüm kullanır.
import type { PointerEvent as RPointerEvent, ReactNode, Ref } from "react";

import { EGRI_TURLERI, egriNoktalari, geometri, VARSAYILAN_EGRI, type Geometri, type Isaret, type Katmanlar, type Oyuncu, type Tahta } from "@/lib/regen/board";
import { alanHakimiyeti, ofsaytCizgisi, pasAcilari } from "@/lib/regen/analiz";

export const RENK = {
  turuncu: "#F94B02",
  turuncuKoyu: "#B83600",
  murekkep: "#111111",
  grafit: "#3B3B3B",
  tebesir: "#F6F3EA",
  kagit: "#F9F2D9",
  cim: "#4C9A36",
  cimKoyu: "#2E6E22",
  kaleci: "#1F9E8F",
  rakipKaleci: "#63B3ED",
};

type Props = {
  tahta: Tahta;
  svgRef?: Ref<SVGSVGElement>;
  secili?: string | null;
  taslak?: Isaret | null;
  className?: string;
  baslik?: string;
  onSahaDown?: (e: RPointerEvent<SVGSVGElement>) => void;
  onMove?: (e: RPointerEvent<SVGSVGElement>) => void;
  onUp?: (e: RPointerEvent<SVGSVGElement>) => void;
  onOyuncuDown?: (id: string, e: RPointerEvent<SVGGElement>) => void;
  onTopDown?: (e: RPointerEvent<SVGGElement>) => void;
  onIsaretDown?: (id: string, e: RPointerEvent<SVGGElement>) => void;
  imlec?: string;
  /** Taşı aracındayken okların eğriliğini ayarlayan tutamakları göster. */
  tutamaklar?: boolean;
  seciliIsaret?: string | null;
  onTutamakDown?: (id: string, e: RPointerEvent<SVGGElement>) => void;
  /** SVG'nin en üstüne çizilecek ek öğeler (koordinatlar SVG biriminde). */
  cocuklar?: (g: Geometri) => ReactNode;
  /** Kayıttaki katmanların yerine kullanılacak katmanlar (izleyicinin açıp kapattığı). */
  katmanlar?: Katmanlar;
  /** Arka plan görselinin adresini değiştirmek için (ör. dışa aktarmada gömülü veri). */
  gorselAdresi?: string;
};

type IsaretDown = (id: string, e: RPointerEvent<SVGGElement>) => void;

function okBasi(ux: number, uy: number, bx: number, by: number, renk: string, gen: number) {
  const ang = Math.atan2(by - uy, bx - ux);
  const L = 22;
  const a1 = ang + Math.PI - 0.5;
  const a2 = ang + Math.PI + 0.5;
  const d = `M ${bx + Math.cos(a1) * L} ${by + Math.sin(a1) * L} L ${bx} ${by} L ${bx + Math.cos(a2) * L} ${by + Math.sin(a2) * L}`;
  return <path d={d} fill="none" stroke={renk} strokeWidth={gen} strokeLinecap="round" strokeLinejoin="round" />;
}

function IsaretCiz({ m, g, onDown }: { m: Isaret; g: Geometri; onDown?: IsaretDown }) {
  const a = m.p[0];
  const b = m.p[m.p.length - 1] ?? a;
  const [ax, ay] = g.P(a[0], a[1]);
  const [bx, by] = g.P(b[0], b[1]);
  const ortak = {
    onPointerDown: onDown ? (e: RPointerEvent<SVGGElement>) => onDown(m.id, e) : undefined,
    style: onDown ? { cursor: "pointer" } : undefined,
  };

  if (m.tur === "pas" || m.tur === "kosu" || m.tur === "rakip") {
    const renk = m.tur === "rakip" ? (g.gorselli ? RENK.tebesir : RENK.murekkep) : RENK.turuncu;
    // Eğrilik ekran koordinatında hesaplanır; tüm görünümler dönme olduğu için yön korunur.
    const [cx, cy] = egriNoktalari([ax, ay], [bx, by], m.e ?? VARSAYILAN_EGRI).kontrol;
    const kesik = m.tur === "pas" ? undefined : "22 16";
    return (
      <g {...ortak}>
        <path d={`M ${ax} ${ay} Q ${cx} ${cy} ${bx} ${by}`} fill="none" stroke="transparent" strokeWidth={26} />
        <path d={`M ${ax} ${ay} Q ${cx} ${cy} ${bx} ${by}`} fill="none" stroke={renk} strokeWidth={6} strokeDasharray={kesik} strokeLinecap="round" />
        {okBasi(cx, cy, bx, by, renk, 6)}
      </g>
    );
  }
  if (m.tur === "surme") {
    const dx = bx - ax, dy = by - ay;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len, ny = dx / len;
    const adim = Math.max(8, Math.floor(len / 8));
    let d = `M ${ax} ${ay}`;
    for (let i = 1; i <= adim; i++) {
      const t = i / adim;
      const s = i === adim ? 0 : Math.sin(((t * len) / 30) * Math.PI * 2) * 7 * Math.min(1, (1 - t) * 6);
      d += ` L ${ax + dx * t + nx * s} ${ay + dy * t + ny * s}`;
    }
    return (
      <g {...ortak}>
        <path d={d} fill="none" stroke="transparent" strokeWidth={26} />
        <path d={d} fill="none" stroke={RENK.turuncu} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
        {okBasi(ax + dx * 0.9, ay + dy * 0.9, bx, by, RENK.turuncu, 5)}
      </g>
    );
  }
  if (m.tur === "cember" || m.tur === "rakip_cember") {
    const renk = m.tur === "cember" ? RENK.turuncu : g.gorselli ? RENK.tebesir : RENK.murekkep;
    return (
      <g {...ortak}>
        <ellipse cx={ax} cy={ay} rx={34} ry={36} fill="transparent" stroke={renk} strokeWidth={5} strokeDasharray="14 10" />
      </g>
    );
  }
  if (m.tur === "soru") {
    return (
      <g {...ortak}>
        <text x={ax} y={ay} textAnchor="middle" dominantBaseline="middle" fontFamily="Montserrat, sans-serif" fontWeight={900} fontSize={56} fill={RENK.tebesir} stroke={RENK.murekkep} strokeWidth={4} paintOrder="stroke">?</text>
      </g>
    );
  }
  if (m.tur === "etiket") {
    const t = m.metin ?? "Not";
    const w = t.length * 13 + 30;
    return (
      <g {...ortak}>
        <rect x={ax - w / 2} y={ay - 20} width={w} height={40} rx={8} fill={RENK.turuncu} />
        <text x={ax} y={ay + 1} textAnchor="middle" dominantBaseline="middle" fontFamily="Montserrat, sans-serif" fontWeight={800} fontSize={21} fill={RENK.tebesir}>{t}</text>
      </g>
    );
  }
  if (m.tur === "olcu") {
    const metre = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const mx = (ax + bx) / 2, my = (ay + by) / 2;
    const yazi = g.metrik ? `${metre.toFixed(1).replace(".", ",")} m` : "";
    const ang = Math.atan2(by - ay, bx - ax);
    const nx = Math.cos(ang + Math.PI / 2) * 12, ny = Math.sin(ang + Math.PI / 2) * 12;
    return (
      <g {...ortak}>
        <line x1={ax} y1={ay} x2={bx} y2={by} stroke="transparent" strokeWidth={24} />
        <line x1={ax} y1={ay} x2={bx} y2={by} stroke="#FFFFFF" strokeWidth={3} strokeDasharray="10 8" />
        <line x1={ax - nx} y1={ay - ny} x2={ax + nx} y2={ay + ny} stroke="#FFFFFF" strokeWidth={3} />
        <line x1={bx - nx} y1={by - ny} x2={bx + nx} y2={by + ny} stroke="#FFFFFF" strokeWidth={3} />
        {yazi ? (
          <g>
            <rect x={mx - 44} y={my - 18} width={88} height={34} rx={17} fill={RENK.murekkep} stroke="#FFFFFF" strokeWidth={2} />
            <text x={mx} y={my + 1} textAnchor="middle" dominantBaseline="middle" fontFamily="Montserrat, sans-serif" fontWeight={800} fontSize={18} fill="#FFFFFF">{yazi}</text>
          </g>
        ) : null}
      </g>
    );
  }
  if (m.tur === "boya") {
    const d = m.p
      .map((q, i) => {
        const [x, y] = g.P(q[0], q[1]);
        return `${i === 0 ? "M" : "L"} ${x} ${y}`;
      })
      .join(" ");
    return (
      <g {...ortak}>
        <path d={d} fill="none" stroke={RENK.turuncu} strokeOpacity={0.34} strokeWidth={70} strokeLinecap="round" strokeLinejoin="round" filter="url(#regen-bulanik)" />
      </g>
    );
  }
  // alan
  const x = Math.min(ax, bx), y = Math.min(ay, by);
  return (
    <g {...ortak}>
      <rect x={x} y={y} width={Math.abs(bx - ax)} height={Math.abs(by - ay)} rx={14} fill={RENK.turuncu} fillOpacity={0.22} stroke={RENK.turuncu} strokeWidth={4} strokeDasharray="16 10" />
    </g>
  );
}

function OyuncuPul({ o, g, secili, onDown }: { o: Oyuncu; g: Geometri; secili: boolean; onDown?: (id: string, e: RPointerEvent<SVGGElement>) => void }) {
  const dolgu =
    o.takim === "biz" ? RENK.turuncu : o.takim === "rakip" ? RENK.murekkep : o.takim === "kaleci" ? RENK.kaleci : RENK.rakipKaleci;
  const yazi = o.takim === "rakip" ? RENK.tebesir : RENK.murekkep;
  const [x, y] = g.P(o.x, o.y);
  return (
    <g
      onPointerDown={onDown ? (e) => onDown(o.id, e) : undefined}
      style={onDown ? { cursor: "grab", touchAction: "none" } : undefined}
    >
      <circle cx={x + 2} cy={y + 4} r={20} fill={RENK.cimKoyu} opacity={0.55} />
      {secili ? <circle cx={x} cy={y} r={30} fill="none" stroke={RENK.tebesir} strokeWidth={4} strokeDasharray="10 7" /> : null}
      <circle cx={x} cy={y} r={20} fill={dolgu} stroke={o.takim === "rakip" ? RENK.tebesir : RENK.grafit} strokeWidth={3} />
      <text x={x} y={y + 1} textAnchor="middle" dominantBaseline="middle" fontFamily="Montserrat, sans-serif" fontWeight={800} fontSize={17} fill={yazi}>{o.no}</text>
      {o.not ? (
        <g>
          <title>{`${o.ad || o.no}: ${o.not}`}</title>
          <circle cx={x + 17} cy={y - 17} r={9} fill={RENK.turuncu} stroke={RENK.tebesir} strokeWidth={2.5} />
          <text x={x + 17} y={y - 16} textAnchor="middle" dominantBaseline="middle" fontFamily="Montserrat, sans-serif" fontWeight={900} fontSize={12} fill="#FFFFFF">i</text>
        </g>
      ) : null}
      {o.ad ? (
        <text x={x} y={y + 44} textAnchor="middle" fontFamily="Kalam, cursive" fontWeight={700} fontSize={23} fill={RENK.murekkep} stroke={RENK.tebesir} strokeWidth={5} paintOrder="stroke">{o.ad}</text>
      ) : null}
    </g>
  );
}

export function SahaCizgileri() {
  const W = 1050, H = 680;
  const c = { fill: "none", stroke: RENK.tebesir, strokeWidth: 3.5, strokeLinecap: "round" as const };
  const ceza = (sol: boolean) => {
    const x0 = sol ? 0 : W;
    const s = sol ? 1 : -1;
    return (
      <g>
        <rect x={sol ? 0 : W - 165} y={138.4} width={165} height={403.2} {...c} />
        <rect x={sol ? 0 : W - 55} y={248.4} width={55} height={183.2} {...c} />
        <circle cx={x0 + s * 110} cy={340} r={4} fill={RENK.tebesir} />
        <path d={`M ${x0 + s * 165} ${340 - 73} A 91.5 91.5 0 0 ${sol ? 1 : 0} ${x0 + s * 165} ${340 + 73}`} {...c} />
        <rect x={sol ? -20 : W} y={303.4} width={20} height={73.2} {...c} />
      </g>
    );
  };
  return (
    <g filter="url(#regen-titrek)">
      <rect x={0} y={0} width={W} height={H} {...c} />
      <line x1={W / 2} y1={0} x2={W / 2} y2={H} {...c} />
      <circle cx={W / 2} cy={H / 2} r={91.5} {...c} />
      <circle cx={W / 2} cy={H / 2} r={4} fill={RENK.tebesir} />
      {ceza(true)}
      {ceza(false)}
    </g>
  );
}

/** Saha zemini: yatay çizilir, dikey görünümde döndürülür (yazı içermediği için güvenli). */
function SahaZemini({ g }: { g: Geometri }) {
  const ic = (
    <>
      <rect x={-40} y={-40} width={1130} height={760} fill={RENK.cim} />
      {Array.from({ length: 10 }, (_, i) => (
        <rect key={i} x={i * 105} y={0} width={105} height={680} fill={i % 2 ? RENK.cimKoyu : "transparent"} opacity={0.28} />
      ))}
      <rect x={-40} y={-40} width={1130} height={760} fill="url(#regen-tarama)" />
      <SahaCizgileri />
    </>
  );
  return g.dikey ? <g transform="translate(0,1050) rotate(-90)">{ic}</g> : <g>{ic}</g>;
}

function AlanKatmani({ tahta, g }: { tahta: Tahta; g: Geometri }) {
  const a = alanHakimiyeti(tahta);
  if (!a) return null;
  return (
    <g aria-hidden="true" data-katman="alan">
      {a.hucreler.map((h) => (
        <polygon
          key={h.id}
          points={h.poly.map(([x, y]) => g.P(x, y).join(",")).join(" ")}
          fill={h.biz ? "rgba(246,243,234,0.24)" : "rgba(5,4,4,0.32)"}
          stroke="rgba(246,243,234,0.4)"
          strokeWidth={1.5}
        />
      ))}
    </g>
  );
}

function PasKatmani({ tahta, g }: { tahta: Tahta; g: Geometri }) {
  const p = pasAcilari(tahta);
  if (!p) return null;
  const [ax, ay] = g.P(p.tasiyici.x, p.tasiyici.y);
  return (
    <g aria-hidden="true" data-katman="pas">
      {p.hatlar.map((h) => {
        const [bx, by] = g.P(h.hedef.x, h.hedef.y);
        return h.acik ? (
          <line key={h.hedef.id} x1={ax} y1={ay} x2={bx} y2={by} stroke={RENK.tebesir} strokeWidth={3} strokeOpacity={0.9} strokeLinecap="round" />
        ) : (
          <line key={h.hedef.id} x1={ax} y1={ay} x2={bx} y2={by} stroke={RENK.murekkep} strokeWidth={2.5} strokeOpacity={0.55} strokeDasharray="4 8" strokeLinecap="round" />
        );
      })}
    </g>
  );
}

function OfsaytKatmani({ tahta, g }: { tahta: Tahta; g: Geometri }) {
  const o = ofsaytCizgisi(tahta);
  if (!o) return null;
  const [x1, y1] = g.P(o.x, 0);
  const [x2, y2] = g.P(o.x, 68);
  const [lx, ly] = g.P(o.x, 2.2);
  return (
    <g aria-hidden="true" data-katman="ofsayt">
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={RENK.tebesir} strokeWidth={3} strokeDasharray="14 9" />
      <g transform={`translate(${lx},${ly})`}>
        <rect x={-58} y={-15} width={116} height={30} rx={15} fill={RENK.murekkep} opacity={0.85} />
        <text textAnchor="middle" dominantBaseline="central" fill={RENK.tebesir} fontSize={15} fontWeight={800} fontFamily="Montserrat, sans-serif">
          ofsayt çizgisi
        </text>
      </g>
      {tahta.oyuncular
        .filter((x) => o.ofsaytta.includes(x.id))
        .map((x) => {
          const [cx, cy] = g.P(x.x, x.y);
          return <circle key={x.id} cx={cx} cy={cy} r={25} fill="none" stroke={RENK.tebesir} strokeWidth={3} strokeDasharray="5 5" />;
        })}
    </g>
  );
}

export function TahtaSvg(p: Props) {
  const { tahta } = p;
  const g = geometri(tahta);
  const kat = g.metrik ? (p.katmanlar ?? tahta.katmanlar ?? {}) : {};
  const ak = tahta.arkaplan;
  return (
    <svg
      ref={p.svgRef}
      viewBox={g.viewBox}
      className={p.className}
      role="img"
      aria-label={p.baslik ?? (tahta.tur === "dizilis" ? `Diziliş ${tahta.dizilis}` : "Taktik çizim")}
      onPointerDown={p.onSahaDown}
      onPointerMove={p.onMove}
      onPointerUp={p.onUp}
      onPointerCancel={p.onUp}
      style={{ touchAction: p.onSahaDown ? "none" : undefined, cursor: p.imlec, display: "block", width: "100%", height: "auto", userSelect: "none" }}
    >
      <defs>
        <filter id="regen-titrek" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves={2} seed={7} />
          <feDisplacementMap in="SourceGraphic" scale={4} />
        </filter>
        <filter id="regen-bulanik" filterUnits="userSpaceOnUse" x="-500" y="-500" width="3000" height="3000">
          <feGaussianBlur stdDeviation="14" />
        </filter>
        <pattern id="regen-tarama" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(32)">
          <line x1="0" y1="0" x2="0" y2="9" stroke={RENK.cimKoyu} strokeWidth={2.2} opacity={0.35} />
        </pattern>
      </defs>
      {ak ? (
        <image href={p.gorselAdresi ?? `/gorsel/${ak.id}`} x={0} y={0} width={g.en * 10} height={g.boy * 10} preserveAspectRatio="none" />
      ) : (
        <SahaZemini g={g} />
      )}
      {kat.alan ? <AlanKatmani tahta={tahta} g={g} /> : null}
      {tahta.isaretler.filter((m) => m.tur === "boya").map((m) => (
        <IsaretCiz key={m.id} m={m} g={g} onDown={p.onIsaretDown} />
      ))}
      {tahta.isaretler.filter((m) => m.tur === "alan").map((m) => (
        <IsaretCiz key={m.id} m={m} g={g} onDown={p.onIsaretDown} />
      ))}
      {tahta.isaretler
        .filter((m) => m.tur !== "alan" && m.tur !== "boya" && m.tur !== "etiket" && m.tur !== "soru" && m.tur !== "olcu")
        .map((m) => (
          <IsaretCiz key={m.id} m={m} g={g} onDown={p.onIsaretDown} />
        ))}
      {kat.pas ? <PasKatmani tahta={tahta} g={g} /> : null}
      {kat.ofsayt ? <OfsaytKatmani tahta={tahta} g={g} /> : null}
      {tahta.oyuncular.map((o) => (
        <OyuncuPul key={o.id} o={o} g={g} secili={p.secili === o.id} onDown={p.onOyuncuDown} />
      ))}
      {tahta.top ? (
        <g onPointerDown={p.onTopDown} style={p.onTopDown ? { cursor: "grab" } : undefined}>
          <circle cx={g.P(tahta.top.x, tahta.top.y)[0]} cy={g.P(tahta.top.x, tahta.top.y)[1]} r={9} fill="#FFFFFF" stroke={RENK.murekkep} strokeWidth={2.5} />
          <circle cx={g.P(tahta.top.x, tahta.top.y)[0]} cy={g.P(tahta.top.x, tahta.top.y)[1]} r={3.5} fill={RENK.murekkep} />
        </g>
      ) : null}
      {tahta.isaretler.filter((m) => m.tur === "etiket" || m.tur === "soru" || m.tur === "olcu").map((m) => (
        <IsaretCiz key={m.id} m={m} g={g} onDown={p.onIsaretDown} />
      ))}
      {p.tutamaklar
        ? tahta.isaretler
            .filter((m) => EGRI_TURLERI.includes(m.tur) && m.p.length >= 2)
            .map((m) => {
              const [tx, ty] = egriNoktalari(m.p[0], m.p[m.p.length - 1], m.e ?? VARSAYILAN_EGRI).tutamak;
              const [x, y] = g.P(tx, ty);
              const secili = p.seciliIsaret === m.id;
              return (
                <g
                  key={`t-${m.id}`}
                  data-tutamak={m.id}
                  onPointerDown={p.onTutamakDown ? (e) => p.onTutamakDown?.(m.id, e) : undefined}
                  style={{ cursor: "grab" }}
                >
                  <title>Sürükleyerek eğriyi ayarla</title>
                  <circle cx={x} cy={y} r={26} fill="transparent" />
                  <circle cx={x} cy={y} r={secili ? 13 : 10} fill="#FFFFFF" stroke={RENK.turuncu} strokeWidth={secili ? 5 : 4} />
                </g>
              );
            })
        : null}
      {p.taslak ? (
        <g opacity={0.8}>
          <IsaretCiz m={p.taslak} g={g} />
        </g>
      ) : null}
      {p.cocuklar ? p.cocuklar(g) : null}
    </svg>
  );
}

/** Takım kompaktlığı: saha oyuncularının (kaleci hariç) boy, en ve kapladığı alan. */
export function kompaktlik(oyuncular: Oyuncu[], takim: "biz" | "rakip") {
  const n = oyuncular.filter((o) => o.takim === takim);
  if (n.length < 3) return null;
  const xs = n.map((o) => o.x), ys = n.map((o) => o.y);
  const noktalar = n.map((o) => [o.x, o.y] as [number, number]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const capraz = (o: [number, number], a: [number, number], b: [number, number]) =>
    (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const alt: [number, number][] = [];
  for (const q of noktalar) {
    while (alt.length >= 2 && capraz(alt[alt.length - 2], alt[alt.length - 1], q) <= 0) alt.pop();
    alt.push(q);
  }
  const ust: [number, number][] = [];
  for (const q of [...noktalar].reverse()) {
    while (ust.length >= 2 && capraz(ust[ust.length - 2], ust[ust.length - 1], q) <= 0) ust.pop();
    ust.push(q);
  }
  const zarf = [...alt.slice(0, -1), ...ust.slice(0, -1)];
  let alan = 0;
  for (let i = 0; i < zarf.length; i++) {
    const [x1, y1] = zarf[i];
    const [x2, y2] = zarf[(i + 1) % zarf.length];
    alan += x1 * y2 - x2 * y1;
  }
  return {
    boy: Math.max(...xs) - Math.min(...xs),
    en: Math.max(...ys) - Math.min(...ys),
    alan: Math.abs(alan) / 2,
  };
}
