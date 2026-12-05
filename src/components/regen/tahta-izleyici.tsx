import { useState } from "react";

import { geometri, type Katmanlar, type Tahta } from "@/lib/regen/board";
import { useKareOynatici } from "./kare-oynatici";
import { TahtaSvg } from "./tahta-svg";
import { YedekKulubesi } from "./yedek-kulubesi";

const KATMAN_ADLARI: [keyof Katmanlar, string][] = [
  ["ofsayt", "Ofsayt çizgisi"],
  ["pas", "Pas açıları"],
  ["alan", "Alan hakimiyeti"],
];

/** Kayıtlı çizimi izleme: hareketli kareleri oynatma ve analiz katmanlarını açıp kapatma. */
export function TahtaIzleyici({ tahta, baslik }: { tahta: Tahta; baslik: string }) {
  const oynatici = useKareOynatici(tahta);
  const [katmanlar, setKatmanlar] = useState<Katmanlar>(tahta.katmanlar ?? {});
  const metrik = geometri(tahta).metrik && tahta.oyuncular.length > 2;
  const kareSayisi = 1 + (tahta.kareler?.length ?? 0);
  return (
    <div>
      <div className="overflow-hidden rounded-3xl shadow-xl ring-1 ring-white/10">
        <TahtaSvg tahta={oynatici.gorunen ?? tahta} baslik={baslik} katmanlar={katmanlar} />
      </div>
      {kareSayisi > 1 || metrik ? (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          {kareSayisi > 1 ? (
            <>
              <button
                type="button"
                onClick={oynatici.oynuyor ? oynatici.durdur : oynatici.oynat}
                className="regen-parlak min-h-11 rounded-full px-5 text-sm font-extrabold"
              >
                {oynatici.oynuyor ? "Durdur" : `Hareketi oynat (${kareSayisi} kare)`}
              </button>
              <span className="mr-3 h-1.5 w-28 overflow-hidden rounded-full bg-white/15" aria-hidden="true">
                <span className="block h-full bg-turuncu" style={{ width: `${Math.round(oynatici.ilerleme * 100)}%` }} />
              </span>
            </>
          ) : null}
          {metrik
            ? KATMAN_ADLARI.map(([k, ad]) => (
                <button
                  key={k}
                  type="button"
                  aria-pressed={!!katmanlar[k]}
                  onClick={() => setKatmanlar((x) => ({ ...x, [k]: !x[k] }))}
                  className={`min-h-11 rounded-full border-2 px-4 text-sm font-extrabold ${katmanlar[k] ? "border-white bg-white text-zemin" : "border-white/20 hover:border-white/60"}`}
                >
                  {ad}
                </button>
              ))
            : null}
        </div>
      ) : null}
      {tahta.yedekler?.biz?.length || tahta.yedekler?.rakip?.length ? (
        <details className="regen-cam mt-3 rounded-2xl px-4 py-3">
          <summary className="cursor-pointer text-sm font-extrabold">Yedek kulübesi</summary>
          <div className="grid gap-x-6 sm:grid-cols-2">
            {tahta.yedekler?.biz?.length ? <YedekKulubesi yedekler={tahta.yedekler.biz} taraf="biz" baslik={tahta.yedekler?.rakip?.length ? "Bizim yedekler" : "Yedekler"} /> : null}
            {tahta.yedekler?.rakip?.length ? <YedekKulubesi yedekler={tahta.yedekler.rakip} taraf="rakip" baslik="Rakip yedekler" /> : null}
          </div>
        </details>
      ) : null}
    </div>
  );
}
