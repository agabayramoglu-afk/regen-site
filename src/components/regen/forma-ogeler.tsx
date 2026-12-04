import { useState } from "react";
import { Link } from "@tanstack/react-router";

import { formaPuanla, type FormaBilgisi } from "@/lib/regen/api.functions";

export const FORMA_TUR_ADI: Record<FormaBilgisi["tur"], string> = {
  ic: "İç saha",
  deplasman: "Deplasman",
  ucuncu: "Üçüncü forma",
  kaleci: "Kaleci",
  ozel: "Özel seri",
};

export function formaCoz(json: string | null | undefined): FormaBilgisi | null {
  if (!json) return null;
  try {
    const f = JSON.parse(json) as FormaBilgisi;
    return f && typeof f.takim === "string" ? f : null;
  } catch {
    return null;
  }
}

const puanYaz = (n: number) => n.toLocaleString("tr-TR", { maximumFractionDigits: 1 });

export function FormaPuanRozeti({ ort, sayi }: { ort: number | null; sayi: number }) {
  if (ort === null || !sayi) return null;
  return (
    <span className="regen-parlak inline-flex items-baseline gap-1 rounded-full px-3 py-1 text-sm font-black">
      {puanYaz(ort)}
      <span className="text-xs font-bold text-white/80">/10 · {sayi}</span>
    </span>
  );
}

type PuanBilgisi = { ortalama: number | null; sayi: number; dagilim: number[]; benim: number | null };

/** Yazının başındaki forma kartı: görsel, bilgiler, okur puanları ve puan verme. */
export function FormaKutusu({
  postId,
  forma,
  ilk,
  girisli,
  benim,
}: {
  postId: string;
  forma: FormaBilgisi;
  ilk: PuanBilgisi;
  girisli: boolean;
  benim: boolean;
}) {
  const [p, setP] = useState(ilk);
  const [hata, setHata] = useState<string | null>(null);
  const [bekle, setBekle] = useState(false);
  const enCok = Math.max(1, ...p.dagilim);

  const ver = async (puan: number | null) => {
    setHata(null);
    setBekle(true);
    try {
      setP(await formaPuanla({ data: { postId, puan } }));
    } catch (err) {
      setHata(err instanceof Error ? err.message : "Puan kaydedilemedi.");
    } finally {
      setBekle(false);
    }
  };

  const bilgi = [forma.sezon, FORMA_TUR_ADI[forma.tur], forma.marka].filter(Boolean).join(" · ");
  return (
    <section aria-labelledby="forma-baslik" className="regen-cam grid overflow-hidden rounded-3xl md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div className="flex items-center justify-center bg-gece p-6 md:min-h-[420px]">
        {forma.gorsel ? (
          <img
            src={`/gorsel/${forma.gorsel}`}
            alt={`${forma.takim} ${forma.sezon} ${FORMA_TUR_ADI[forma.tur].toLocaleLowerCase("tr")} forması`}
            className="max-h-[480px] w-auto max-w-full rounded-2xl object-contain"
          />
        ) : (
          <span className="font-el text-3xl font-bold text-white/60">görsel eklenmedi</span>
        )}
      </div>
      <div className="flex flex-col gap-5 p-6 md:p-8">
        <div>
          <p className="font-el text-xl font-bold text-turuncu-acik">forma</p>
          <h2 id="forma-baslik" className="text-3xl font-black leading-tight">{forma.takim}</h2>
          {bilgi ? <p className="mt-1 text-soluk">{bilgi}</p> : null}
        </div>

        <div className="flex flex-wrap items-end gap-6">
          <div>
            <p className="text-xs font-bold text-soluk">Okur puanı</p>
            <p className="text-5xl font-black tabular-nums">
              {p.ortalama === null ? "–" : puanYaz(p.ortalama)}
              <span className="text-xl text-soluk"> /10</span>
            </p>
            <p className="text-xs text-soluk">{p.sayi ? `${p.sayi} kişi puanladı` : "Henüz puan yok"}</p>
          </div>
          {forma.puan !== null ? (
            <div>
              <p className="text-xs font-bold text-soluk">Yazarın puanı</p>
              <p className="text-3xl font-black tabular-nums text-turuncu-acik">{forma.puan}<span className="text-base text-soluk"> /10</span></p>
            </div>
          ) : null}
        </div>

        {p.sayi ? (
          <div aria-label="Puan dağılımı" role="img" className="flex h-16 items-end gap-1">
            {p.dagilim.map((n, i) => (
              <div key={i} className="flex flex-1 flex-col items-center gap-1" title={`${i + 1} puan: ${n} kişi`}>
                <div className={`w-full rounded-t ${p.benim === i + 1 ? "bg-white" : "bg-turuncu"}`} style={{ height: `${Math.max(3, (n / enCok) * 44)}px`, opacity: n ? 1 : 0.25 }} />
                <span className="text-[10px] font-bold text-soluk">{i + 1}</span>
              </div>
            ))}
          </div>
        ) : null}

        {benim ? (
          <p className="text-sm text-soluk">Okurlar bu formaya 10 üzerinden puan verebilir. Kendi puanını yazarken verdin.</p>
        ) : girisli ? (
          <div>
            <p id="forma-puan-etiket" className="mb-2 text-sm font-bold">
              {p.benim ? `Puanın: ${p.benim}. Değiştirmek için başka bir sayıya dokun.` : "Sen kaç verirsin? (isteğe bağlı)"}
            </p>
            <div role="radiogroup" aria-labelledby="forma-puan-etiket" className="grid grid-cols-10 gap-1">
              {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
                <button
                  key={n}
                  type="button"
                  role="radio"
                  aria-checked={p.benim === n}
                  disabled={bekle}
                  onClick={() => ver(n)}
                  className={`h-11 rounded-lg text-sm font-black tabular-nums disabled:opacity-60 ${
                    p.benim === n ? "bg-white text-zemin" : p.benim && n < p.benim ? "bg-turuncu/60" : "border border-white/20 hover:border-white/60"
                  }`}
                >
                  {n}
                </button>
              ))}
            </div>
            {p.benim ? (
              <button type="button" onClick={() => ver(null)} disabled={bekle} className="mt-2 text-xs font-bold text-soluk hover:text-white">
                Puanımı kaldır
              </button>
            ) : null}
          </div>
        ) : (
          <p className="text-sm text-soluk">
            Puan vermek için <Link to="/giris" className="font-bold text-turuncu-acik underline underline-offset-4">giriş yap</Link>. Puan vermek zorunlu değil; yorumlarda da konuşabilirsin.
          </p>
        )}
        {hata ? <p role="alert" className="text-sm font-bold text-turuncu-acik">{hata}</p> : null}
      </div>
    </section>
  );
}
