import { useEffect, useState } from "react";

import type { LigSablonu, TakimSablonu } from "@/lib/regen/takimlar";

/** Altı ligden takım seçtirir; veriler ilk ihtiyaçta ayrı parça olarak yüklenir. */
export function TakimSecici({ etiket, taraf, onSec }: { etiket: string; taraf: "biz" | "rakip"; onSec: (t: TakimSablonu) => void }) {
  const [ligler, setLigler] = useState<LigSablonu[] | null>(null);
  const [lig, setLig] = useState("super-lig");
  const [takim, setTakim] = useState("");

  useEffect(() => {
    let iptal = false;
    import("@/lib/regen/takimlar").then((m) => !iptal && setLigler(m.LIGLER)).catch(() => undefined);
    return () => {
      iptal = true;
    };
  }, []);

  const secili = ligler?.find((l) => l.id === lig);
  const alan = "h-11 min-w-0 rounded-lg border border-white/15 bg-yuzey2 px-2 text-sm font-semibold";
  return (
    <div className="mb-3 flex flex-col gap-1.5">
      <span className="text-sm font-bold">{etiket}</span>
      <div className="grid grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] gap-2">
        <label className="sr-only" htmlFor={`lig-${taraf}`}>Lig</label>
        <select id={`lig-${taraf}`} value={lig} onChange={(e) => { setLig(e.target.value); setTakim(""); }} className={alan} disabled={!ligler}>
          {(ligler ?? []).map((l) => (
            <option key={l.id} value={l.id}>{l.ad}</option>
          ))}
          {!ligler ? <option>Yükleniyor</option> : null}
        </select>
        <label className="sr-only" htmlFor={`takim-${taraf}`}>Takım</label>
        <select
          id={`takim-${taraf}`}
          value={takim}
          disabled={!secili}
          onChange={(e) => {
            setTakim(e.target.value);
            const t = secili?.takimlar.find((x) => x.ad === e.target.value);
            if (t) onSec(t);
          }}
          className={alan}
        >
          <option value="">Takım seç</option>
          {(secili?.takimlar ?? []).map((t) => (
            <option key={t.ad} value={t.ad}>{t.ad}</option>
          ))}
        </select>
      </div>
      {secili ? <span className="text-[11px] text-soluk">Muhtemel 11 · {secili.kaynak}. Yedekler kulüp kadrolarından. İsimleri oyuncuya dokunup değiştirebilirsin.</span> : null}
    </div>
  );
}
