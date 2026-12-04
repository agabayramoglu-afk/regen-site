import { useEffect, useRef, useState } from "react";
import type { PointerEvent as RPointerEvent } from "react";

import { kararCevapla, type KararAni as KararTipi, type KararSonucu } from "@/lib/regen/api.functions";
import { geometri, type Tahta } from "@/lib/regen/board";
import { RENK, TahtaSvg } from "./tahta-svg";

type Asama = "hazir" | "izle" | "karar" | "gonderiliyor" | "sonuc";

const sn = (ms: number) => `${(ms / 1000).toFixed(1).replace(".", ",")} sn`;

/**
 * Baskı altında karar: pozisyon birkaç saniye gösterilir, sonra oyuncular kaybolur
 * (spor psikolojisindeki "zamansal gizleme" yöntemi). Okur topu nereye oynayacağına dokunur.
 */
export function KararAniKutusu({ postId, tahta, karar, ilkSonuc }: { postId: string; tahta: Tahta; karar: KararTipi; ilkSonuc: KararSonucu | null }) {
  const [asama, setAsama] = useState<Asama>(ilkSonuc ? "sonuc" : "hazir");
  const [sonuc, setSonuc] = useState<KararSonucu | null>(ilkSonuc);
  const [kalan, setKalan] = useState<number>(karar.sure);
  const [hata, setHata] = useState<string | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const basladi = useRef(0);
  const geo = geometri(tahta);

  useEffect(() => {
    if (asama !== "izle") return;
    const bas = performance.now();
    const t = setInterval(() => {
      const gecen = (performance.now() - bas) / 1000;
      if (gecen >= karar.sure) {
        clearInterval(t);
        basladi.current = performance.now();
        setAsama("karar");
      } else setKalan(Math.ceil(karar.sure - gecen));
    }, 100);
    return () => clearInterval(t);
  }, [asama, karar.sure]);

  const tikla = async (e: RPointerEvent<SVGSVGElement>) => {
    if (asama !== "karar" || !svgRef.current) return;
    const ms = Math.round(performance.now() - basladi.current);
    const pt = svgRef.current.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const m = svgRef.current.getScreenCTM();
    if (!m) return;
    const p = pt.matrixTransform(m.inverse());
    const [x, y] = geo.ters(p.x, p.y);
    setAsama("gonderiliyor");
    try {
      setSonuc(await kararCevapla({ data: { postId, x, y, ms } }));
      setAsama("sonuc");
    } catch (err) {
      setHata(err instanceof Error ? err.message : "Cevap kaydedilemedi.");
      setAsama("karar");
    }
  };

  const gizli: Tahta = { ...tahta, oyuncular: [], isaretler: [], katmanlar: undefined, kareler: undefined };
  // İzlerken oklar ve analiz katmanları gizli: cevabı ele vermesinler. Sonuçta hepsi açılır.
  const gosterilen =
    asama === "sonuc"
      ? { ...tahta, kareler: undefined }
      : asama === "izle"
        ? { ...tahta, isaretler: [], katmanlar: undefined, kareler: undefined }
        : gizli;

  return (
    <section aria-labelledby="karar-baslik" className="regen-cam overflow-hidden rounded-3xl">
      <div className="flex flex-wrap items-end justify-between gap-3 p-5 md:p-6">
        <div className="min-w-0">
          <p className="font-el text-xl font-bold text-turuncu-acik">karar anı · baskı altında</p>
          <h2 id="karar-baslik" className="text-2xl font-black md:text-3xl">{karar.soru}</h2>
        </div>
        {asama === "izle" ? (
          <span aria-live="assertive" className="flex h-14 w-14 items-center justify-center rounded-full bg-turuncu text-2xl font-black tabular-nums">
            {kalan}
          </span>
        ) : null}
      </div>

      <div className="relative">
        <TahtaSvg
          tahta={gosterilen}
          svgRef={svgRef}
          baslik={asama === "karar" ? "Oyuncular gizlendi. Topu oynayacağın yere dokun." : "Karar anı pozisyonu"}
          onSahaDown={asama === "karar" ? tikla : undefined}
          imlec={asama === "karar" ? "crosshair" : undefined}
          cocuklar={(g) =>
            asama === "sonuc" && sonuc ? (
              <g aria-hidden="true">
                <g filter="url(#regen-bulanik)">
                  {sonuc.noktalar.map(([x, y], i) => {
                    const [px, py] = g.P(x, y);
                    return <circle key={i} cx={px} cy={py} r={30} fill={RENK.turuncu} opacity={0.35} />;
                  })}
                </g>
                {sonuc.noktalar.slice(0, 400).map(([x, y], i) => {
                  const [px, py] = g.P(x, y);
                  return <circle key={i} cx={px} cy={py} r={4} fill={RENK.tebesir} opacity={0.75} />;
                })}
                {karar.cevap
                  ? (() => {
                      const [px, py] = g.P(karar.cevap[0], karar.cevap[1]);
                      return (
                        <g>
                          <circle cx={px} cy={py} r={22} fill="none" stroke={RENK.turuncu} strokeWidth={6} />
                          <rect x={px - 34} y={py - 58} width={68} height={28} rx={14} fill={RENK.turuncu} />
                          <text x={px} y={py - 44} textAnchor="middle" dominantBaseline="central" fill="#fff" fontSize={15} fontWeight={800} fontFamily="Montserrat, sans-serif">
                            yazar
                          </text>
                        </g>
                      );
                    })()
                  : null}
                {sonuc.benim
                  ? (() => {
                      const [px, py] = g.P(sonuc.benim.x, sonuc.benim.y);
                      return (
                        <g>
                          <circle cx={px} cy={py} r={15} fill={RENK.tebesir} stroke={RENK.murekkep} strokeWidth={4} />
                          <text x={px} y={py + 36} textAnchor="middle" fill={RENK.tebesir} stroke={RENK.murekkep} strokeWidth={4} paintOrder="stroke" fontSize={16} fontWeight={800} fontFamily="Montserrat, sans-serif">
                            sen
                          </text>
                        </g>
                      );
                    })()
                  : null}
              </g>
            ) : null
          }
        />
        {asama === "hazir" ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-zemin/85 p-6 text-center backdrop-blur-sm">
            <p className="max-w-md leading-relaxed text-white/90">
              Pozisyonu <strong>{karar.sure} saniye</strong> göreceksin. Sonra oyuncular kaybolacak; topu nereye oynayacağına dokun. Hızın da ölçülecek.
            </p>
            <button type="button" onClick={() => setAsama("izle")} className="regen-parlak min-h-12 rounded-full px-7 font-extrabold">
              Hazırım, başlat
            </button>
          </div>
        ) : null}
        {asama === "karar" ? (
          <p role="status" className="pointer-events-none absolute inset-x-0 top-4 mx-auto w-fit rounded-full bg-zemin/90 px-4 py-2 text-sm font-extrabold">
            Topu nereye oynarsın? Sahaya dokun.
          </p>
        ) : null}
      </div>

      {asama === "sonuc" && sonuc ? (
        <div className="grid gap-4 p-5 md:grid-cols-3 md:p-6">
          <div className="rounded-2xl bg-white/5 p-4">
            <p className="text-xs font-bold text-soluk">Karar süren</p>
            <p className="text-2xl font-black">{sonuc.benim ? sn(sonuc.benim.ms) : "-"}</p>
            {sonuc.ortalamaMs ? <p className="text-xs text-soluk">Okur ortalaması {sn(sonuc.ortalamaMs)}</p> : null}
          </div>
          <div className="rounded-2xl bg-white/5 p-4">
            <p className="text-xs font-bold text-soluk">Yazarla aynı bölge</p>
            <p className="text-2xl font-black">{sonuc.yazarYakinYuzde === null ? "-" : `%${sonuc.yazarYakinYuzde}`}</p>
            <p className="text-xs text-soluk">{sonuc.sayi} okur cevapladı</p>
          </div>
          <div className="rounded-2xl bg-white/5 p-4 text-sm leading-relaxed text-white/85">
            {karar.aciklama ? (
              <>
                <p className="mb-1 text-xs font-bold text-turuncu-acik">Yazarın kararı</p>
                {karar.aciklama}
              </>
            ) : (
              "Turuncu bulut okurların, beyaz halka senin seçimin."
            )}
          </div>
        </div>
      ) : null}
      {hata ? <p role="alert" className="px-6 pb-5 font-bold text-turuncu-acik">{hata}</p> : null}
    </section>
  );
}
