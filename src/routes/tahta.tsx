import { createFileRoute, Link, useRouteContext } from "@tanstack/react-router";

import { meydanCevapla, meydanGetir, tahtaGetir, tahtaKaydet } from "@/lib/regen/api.functions";
import { SayfaBasligi } from "@/components/regen/site";
import { TahtaEditor } from "@/components/regen/tahta-editor";

export const Route = createFileRoute("/tahta")({
  validateSearch: (s: Record<string, unknown>): { duzenle?: string; meydan?: string } => ({
    duzenle: typeof s.duzenle === "string" && s.duzenle ? s.duzenle : undefined,
    meydan: typeof s.meydan === "string" && s.meydan ? s.meydan : undefined,
  }),
  loaderDeps: ({ search }) => ({ duzenle: search.duzenle, meydan: search.meydan }),
  loader: async ({ deps }) => {
    let meydan = null;
    if (deps.meydan) {
      const m = await meydanGetir({ data: { id: deps.meydan } });
      if (m && m.tahta) meydan = { id: m.meydan.id, baslik: m.meydan.baslik, aciklama: m.meydan.aciklama, acik: m.meydan.acik, tahta: m.tahta };
    }
    if (!deps.duzenle) return { kayit: null, meydan };
    const r = await tahtaGetir({ data: { id: deps.duzenle } });
    return { kayit: r && r.benim ? r : null, meydan };
  },
  head: () => ({
    meta: [{ title: "Taktik tahta | Regen" }, { name: "description", content: "Pas, koşu, pres ve boş alanları Regen'in çizim diliyle sahada anlat." }],
  }),
  component: TaktikTahta,
});

function TaktikTahta() {
  const { user } = useRouteContext({ from: "__root__" });
  const { kayit, meydan } = Route.useLoaderData();
  const meydanModu = meydan && meydan.acik ? meydan : null;
  return (
    <main className="mx-auto max-w-7xl px-4 pb-24 pt-14 sm:px-6">
      <SayfaBasligi
        ust={meydanModu ? "haftalık meydan okuması" : "turuncu biziz, siyah rakip"}
        baslik={meydanModu ? meydanModu.baslik : "Taktik tahta"}
        alt={
          meydanModu
            ? meydanModu.aciklama || "Pozisyon hazır. Çözümünü çiz, notunu yaz ve gönder."
            : "Aracı seç, sahada sürükle. Pas düz turuncu, topsuz koşu kesikli turuncu, rakibin hareketi kesikli siyah."
        }
      />
      {meydanModu ? (
        <p className="mt-4 text-sm text-soluk">
          Gönderdiğin çizim herkese açık olur ve meydan sayfasında oylanır.{" "}
          <Link to="/meydan/$id" params={{ id: meydanModu.id }} className="font-bold text-turuncu-acik underline underline-offset-4">
            Meydan sayfasına dön
          </Link>
        </p>
      ) : null}
      <div className="mt-10">
        <TahtaEditor
          key={kayit?.id ?? (meydanModu ? `meydan-${meydanModu.id}` : "yeni")}
          tur={kayit?.tahta.tur ?? "taktik"}
          baslangic={kayit?.tahta ?? meydanModu?.tahta ?? null}
          baslangicBaslik={kayit?.title ?? (meydanModu ? `Çözümüm: ${meydanModu.baslik}`.slice(0, 80) : undefined)}
          baslangicId={kayit?.id ?? null}
          baslangicKlasor={kayit?.klasor ?? (meydanModu ? "Meydan okumaları" : undefined)}
          baslangicNotlar={kayit?.notlar}
          baslangicSabit={kayit?.sabit}
          baslangicAcik={kayit?.isPublic}
          girisli={!!user}
          kaydetEtiketi={meydanModu ? "Kaydet ve meydana gönder" : undefined}
          kaydedildiMesaji={meydanModu ? "Gönderildi. Meydan sayfasında oylamaya açıldı." : undefined}
          kaydet={async (d) => {
            const r = await tahtaKaydet({ data: meydanModu ? { ...d, isPublic: true } : d });
            if (meydanModu) await meydanCevapla({ data: { meydanId: meydanModu.id, boardId: r.id, aciklama: (d.notlar ?? "").slice(0, 600) } });
            return r;
          }}
        />
      </div>
    </main>
  );
}
