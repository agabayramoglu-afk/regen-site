import { MEVKI_ADI, type Mevki, type YedekOyuncu } from "@/lib/regen/board";

const SIRA: Mevki[] = ["KL", "DF", "OS", "FV"];

/**
 * Yedek kulübesi. onSec verilirse yedekler düğmedir: sahada seçili oyuncu ile yer değiştirir.
 * Verilmezse yalnızca okunur liste olarak görünür.
 */
export function YedekKulubesi({
  yedekler,
  taraf,
  onSec,
  baslik = "Yedekler",
  ipucu,
}: {
  yedekler: YedekOyuncu[];
  taraf: "biz" | "rakip";
  onSec?: (sira: number) => void;
  baslik?: string;
  ipucu?: string;
}) {
  if (!yedekler.length) return null;
  const gruplar = SIRA.map((m) => ({ m, liste: yedekler.map((y, i) => ({ y, i })).filter((x) => x.y.m === m) })).filter((g) => g.liste.length);
  const rozet = taraf === "biz" ? "bg-turuncu text-white" : "bg-white text-zemin";
  return (
    <div className="mt-3" data-yedek-kulubesi={taraf}>
      <p className="text-sm font-bold">
        {baslik} <span className="font-semibold text-soluk">({yedekler.length})</span>
      </p>
      {ipucu ? <p className="mt-0.5 text-xs text-soluk">{ipucu}</p> : null}
      <div className="mt-2 flex flex-col gap-2">
        {gruplar.map((g) => (
          <div key={g.m} className="flex flex-wrap items-center gap-1.5">
            <span className="w-full text-[11px] font-bold uppercase tracking-wide text-soluk">{MEVKI_ADI[g.m]}</span>
            {g.liste.map(({ y, i }) => {
              const icerik = (
                <>
                  <span className={`grid h-6 min-w-6 place-items-center rounded-full px-1 text-[11px] font-black ${rozet}`}>{y.no || "–"}</span>
                  <span className="truncate">{y.ad}</span>
                </>
              );
              return onSec ? (
                <button
                  key={i}
                  type="button"
                  onClick={() => onSec(i)}
                  aria-label={`${y.ad} oyuna girsin`}
                  className="inline-flex min-h-11 max-w-full items-center gap-1.5 rounded-full border border-white/15 bg-yuzey2 py-1 pl-1.5 pr-3 text-sm font-semibold hover:border-turuncu"
                >
                  {icerik}
                </button>
              ) : (
                <span key={i} className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-white/10 bg-yuzey2 py-1 pl-1.5 pr-3 text-sm font-semibold">
                  {icerik}
                </span>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
