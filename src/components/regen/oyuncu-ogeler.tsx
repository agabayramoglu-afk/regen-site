import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";

import {
  GRUP_ADI,
  istatAlanlari,
  mevkiAdi,
  poligon,
  puanSinifi,
  rolUygunlugu,
  sayfaDuzeni,
  sayiYaz,
  type Puanlar,
} from "@/lib/regen/oyuncu";

/** FM'deki özellik çokgeni. İkinci değer seti (örn. senin puanların) kesikli çizilir. */
export function Poligon({
  eksenler,
  ikinci,
  boyut = 320,
  etiket = "Özellik çokgeni",
}: {
  eksenler: { ad: string; deger: number | null }[];
  ikinci?: { ad: string; deger: number | null }[];
  boyut?: number;
  etiket?: string;
}) {
  const n = eksenler.length;
  const m = 150, r = 105;
  const nokta = (i: number, v: number) => {
    const aci = -Math.PI / 2 + (i * 2 * Math.PI) / n;
    const k = (Math.max(0, Math.min(20, v)) / 20) * r;
    return [m + Math.cos(aci) * k, m + Math.sin(aci) * k] as const;
  };
  const yol = (liste: { deger: number | null }[]) => liste.map((e, i) => nokta(i, e.deger ?? 0).join(",")).join(" ");
  const ozet = eksenler.map((e) => `${e.ad} ${e.deger === null ? "puanlanmadı" : sayiYaz(e.deger)}`).join(", ");
  return (
    <svg viewBox="-48 0 396 300" width={boyut} height={Math.round((boyut * 300) / 396)} role="img" aria-label={`${etiket}: ${ozet}`} className="h-auto max-w-full">
      {[5, 10, 15, 20].map((s) => (
        <polygon
          key={s}
          points={eksenler.map((_, i) => nokta(i, s).join(",")).join(" ")}
          fill={s === 20 ? "rgba(255,255,255,0.03)" : "none"}
          stroke="rgba(255,255,255,0.12)"
          strokeWidth={1}
        />
      ))}
      {eksenler.map((_, i) => {
        const [x, y] = nokta(i, 20);
        return <line key={i} x1={m} y1={m} x2={x} y2={y} stroke="rgba(255,255,255,0.1)" />;
      })}
      <polygon points={yol(eksenler)} fill="rgba(249,75,2,0.38)" stroke="#F94B02" strokeWidth={2.5} strokeLinejoin="round" />
      {ikinci ? <polygon points={yol(ikinci)} fill="none" stroke="#FFFFFF" strokeWidth={2} strokeDasharray="5 4" strokeLinejoin="round" /> : null}
      {eksenler.map((e, i) => {
        const aci = -Math.PI / 2 + (i * 2 * Math.PI) / n;
        const x = m + Math.cos(aci) * (r + 26);
        const y = m + Math.sin(aci) * (r + 26);
        const hiza = Math.abs(Math.cos(aci)) < 0.2 ? "middle" : Math.cos(aci) > 0 ? "start" : "end";
        return (
          <text key={e.ad} x={x} y={y} textAnchor={hiza} dominantBaseline="middle" fill="#BDB2A8" fontSize={11} fontWeight={700} fontFamily="Montserrat, sans-serif">
            {e.ad}
          </text>
        );
      })}
    </svg>
  );
}

export function Yildizlar({ deger, boyut = 18, etiket }: { deger: number | null; boyut?: number; etiket: string }) {
  const v = deger ?? 0;
  return (
    <span role="img" aria-label={`${etiket}: ${deger === null ? "verilmedi" : `5 üzerinden ${sayiYaz(v)}`}`} className="inline-flex gap-0.5">
      {[0, 1, 2, 3, 4].map((i) => {
        const dolu = Math.max(0, Math.min(1, v - i));
        return (
          <svg key={i} width={boyut} height={boyut} viewBox="0 0 24 24" aria-hidden="true">
            <defs>
              <linearGradient id={`yz-${i}-${Math.round(dolu * 100)}`}>
                <stop offset={`${dolu * 100}%`} stopColor="#F94B02" />
                <stop offset={`${dolu * 100}%`} stopColor="rgba(255,255,255,0.15)" />
              </linearGradient>
            </defs>
            <path
              d="M12 2.5l2.9 6.1 6.6.8-4.9 4.5 1.3 6.6L12 17.2l-5.9 3.3 1.3-6.6-4.9-4.5 6.6-.8z"
              fill={`url(#yz-${i}-${Math.round(dolu * 100)})`}
            />
          </svg>
        );
      })}
    </span>
  );
}

/** FM özellik sayfası: üç sütun, değer renkleri FM ölçeğinde. */
export function OzellikSayfasi({
  mevki,
  puanlar,
  ikinci,
  ikinciAdi,
  sayilar,
}: {
  mevki: string;
  puanlar: Puanlar;
  ikinci?: Puanlar;
  ikinciAdi?: string;
  sayilar?: Record<string, number>;
}) {
  const ondalik = (v: number | undefined) => (v === undefined ? "–" : Number.isInteger(v) ? String(v) : sayiYaz(v));
  return (
    <div className="grid gap-6 md:grid-cols-3">
      {sayfaDuzeni(mevki).map((g) => (
        <section key={g.grup} aria-label={GRUP_ADI[g.grup]}>
          <h3 className="mb-2 flex items-baseline justify-between border-b border-white/15 pb-2 text-sm font-black uppercase tracking-wider text-soluk">
            {GRUP_ADI[g.grup]}
            {ikinci ? <span className="text-[11px] font-bold normal-case tracking-normal">topluluk · {ikinciAdi ?? "sen"}</span> : null}
          </h3>
          <dl className="flex flex-col">
            {g.ozellikler.map((oz) => (
              <div key={oz.id} className="flex items-center justify-between gap-3 border-b border-white/5 py-1.5">
                <dt className="text-sm text-white/85">{oz.ad}</dt>
                <dd className="flex items-baseline gap-3 tabular-nums">
                  <span className={`min-w-8 text-right text-base ${puanSinifi(puanlar[oz.id])}`} title={sayilar?.[oz.id] ? `${sayilar[oz.id]} puan` : undefined}>
                    {ondalik(puanlar[oz.id])}
                  </span>
                  {ikinci ? <span className={`min-w-6 text-right text-sm ${puanSinifi(ikinci[oz.id])}`}>{ondalik(ikinci[oz.id])}</span> : null}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      ))}
    </div>
  );
}

export function RolListesi({ roller }: { roller: { ad: string; yildiz: number; mevkide: boolean }[] }) {
  if (!roller.length) return <p className="text-sm text-soluk">Rol önerisi için daha fazla özellik puanlanmalı.</p>;
  return (
    <ol className="flex flex-col gap-2">
      {roller.map((r) => (
        <li key={r.ad} className="flex items-center justify-between gap-3 rounded-xl bg-white/5 px-3 py-2">
          <span className="font-bold">
            {r.ad}
            {r.mevkide ? null : <span className="ml-2 text-xs font-semibold text-soluk">farklı mevki</span>}
          </span>
          <Yildizlar deger={r.yildiz} boyut={15} etiket={`${r.ad} uygunluğu`} />
        </li>
      ))}
    </ol>
  );
}

export function IstatTablosu({ mevki, istat }: { mevki: string; istat: Record<string, number> }) {
  const alanlar = istatAlanlari(mevki).filter((a) => istat[a.id] !== undefined);
  if (!alanlar.length) return null;
  const dakika = istat.dakika;
  const satirlar: ReactNode[] = alanlar.map((a) => {
    const v = istat[a.id];
    const doksan = a.doksan && dakika && dakika >= 90 ? (v / dakika) * 90 : null;
    return (
      <div key={a.id} className="flex flex-col rounded-xl bg-white/5 px-3 py-2">
        <dt className="text-xs font-bold text-soluk">{a.ad}</dt>
        <dd className="text-lg font-black tabular-nums">
          {a.yuzde ? `%${sayiYaz(v)}` : sayiYaz(v, a.ondalik ? 2 : 0)}
          {doksan !== null ? <span className="ml-2 text-xs font-bold text-turuncu-acik">{sayiYaz(doksan, 2)} / 90 dk</span> : null}
        </dd>
      </div>
    );
  });
  return <dl className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">{satirlar}</dl>;
}

/** Yazıda bahsedilen oyuncunun küçük puan kartı. */
export function OyuncuMiniKart({
  o,
}: {
  o: { slug: string; ad: string; takim: string; mevki: string; topluluk: Puanlar; genel: number | null; raporSayisi: number };
}) {
  const eksen = poligon(o.topluluk, o.mevki);
  const roller = rolUygunlugu(o.topluluk, o.mevki, 2);
  return (
    <aside aria-label={`${o.ad} oyuncu kartı`} className="regen-cam grid items-center gap-5 rounded-3xl p-5 sm:grid-cols-[auto_minmax(0,1fr)]">
      {o.raporSayisi ? <Poligon eksenler={eksen} boyut={190} etiket={`${o.ad} özellik çokgeni`} /> : null}
      <div className="flex min-w-0 flex-col gap-2">
        <p className="font-el text-lg font-bold text-turuncu-acik">bu yazının oyuncusu</p>
        <p className="text-2xl font-black leading-tight">{o.ad}</p>
        <p className="text-sm text-soluk">{[o.takim, mevkiAdi(o.mevki)].filter(Boolean).join(" · ")}</p>
        {o.raporSayisi ? (
          <p className="text-sm">
            <span className={`text-2xl tabular-nums ${puanSinifi(o.genel)}`}>{o.genel === null ? "–" : sayiYaz(o.genel)}</span>
            <span className="text-soluk"> / 20 · {o.raporSayisi} üyenin ortalaması</span>
          </p>
        ) : (
          <p className="text-sm text-soluk">Henüz puanlanmadı.</p>
        )}
        {roller.length ? <p className="text-sm text-white/85">En uygun rol: <strong>{roller.map((r) => r.ad).join(", ")}</strong></p> : null}
        <div className="mt-1 flex flex-wrap gap-2">
          <Link to="/oyuncu/$slug" params={{ slug: o.slug }} className="inline-flex min-h-11 items-center rounded-full bg-white px-5 text-sm font-extrabold text-zemin">
            Oyuncu sayfası
          </Link>
          <Link to="/puanla/$slug" params={{ slug: o.slug }} className="inline-flex min-h-11 items-center rounded-full border-2 border-white/25 px-5 text-sm font-extrabold hover:border-white/60">
            Sen de puanla
          </Link>
        </div>
      </div>
    </aside>
  );
}
