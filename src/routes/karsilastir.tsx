import { createFileRoute, Link } from "@tanstack/react-router";
import { z } from "zod";

import { oyuncuGetir, oyunculariListele } from "@/lib/regen/oyuncu.functions";
import { GRUP_ADI, kaleciMi, mevkiAdi, poligon, puanSinifi, rolUygunlugu, sayfaDuzeni, sayiYaz } from "@/lib/regen/oyuncu";
import { Poligon } from "@/components/regen/oyuncu-ogeler";

const arama = z.object({ a: z.string().max(80).optional(), b: z.string().max(80).optional() });

async function bul(deger: string | undefined) {
  if (!deger) return null;
  const r = await oyuncuGetir({ data: { slug: deger } });
  if (r) return r;
  const l = await oyunculariListele({ data: { q: deger } });
  return l.oyuncular[0] ? oyuncuGetir({ data: { slug: l.oyuncular[0].slug } }) : null;
}

export const Route = createFileRoute("/karsilastir")({
  validateSearch: (s) => arama.parse(s),
  loaderDeps: ({ search }) => ({ a: search.a, b: search.b }),
  loader: async ({ deps }) => {
    const [a, b] = await Promise.all([bul(deps.a), bul(deps.b)]);
    return { a, b };
  },
  head: ({ loaderData }) => ({
    meta: [
      {
        title: loaderData?.a && loaderData?.b ? `${loaderData.a.oyuncu.ad} - ${loaderData.b.oyuncu.ad} karşılaştırma | Regen` : "Oyuncu karşılaştırma | Regen",
      },
    ],
  }),
  component: Karsilastir,
});

function Karsilastir() {
  const { a, b } = Route.useLoaderData();
  if (!a || !b) {
    return (
      <main className="mx-auto max-w-3xl px-4 pb-24 pt-14 sm:px-6">
        <h1 className="text-4xl font-black">Oyuncu karşılaştırma</h1>
        <p className="mt-4 text-soluk">Karşılaştırılacak oyunculardan biri bulunamadı. Bir oyuncu sayfasından "Karşılaştır" ile başla.</p>
        <Link to="/oyuncular" search={{}} className="mt-6 inline-flex font-bold text-turuncu-acik">Oyunculara git</Link>
      </main>
    );
  }
  const ayniGrup = kaleciMi(a.oyuncu.mevki) === kaleciMi(b.oyuncu.mevki);
  const gruplar = sayfaDuzeni(a.oyuncu.mevki).filter((g) => ayniGrup || g.grup === "zihinsel" || g.grup === "fiziksel");
  const ea = poligon(a.topluluk, a.oyuncu.mevki);
  const eb = ayniGrup ? poligon(b.topluluk, a.oyuncu.mevki) : undefined;
  let aUstun = 0, bUstun = 0;
  for (const g of gruplar) for (const oz of g.ozellikler) {
    const x = a.topluluk[oz.id], y = b.topluluk[oz.id];
    if (x !== undefined && y !== undefined) {
      if (x - y >= 1) aUstun++;
      else if (y - x >= 1) bUstun++;
    }
  }
  const Baslik = ({ v, renk }: { v: NonNullable<typeof a>; renk: string }) => (
    <div className="regen-cam flex flex-col gap-1 rounded-3xl p-5">
      <span className="flex items-center gap-2 text-xs font-bold text-soluk">
        <span aria-hidden="true" className={`inline-block h-1 w-6 rounded ${renk}`} /> {v.oyuncu.mevki}
      </span>
      <Link to="/oyuncu/$slug" params={{ slug: v.oyuncu.slug }} className="text-2xl font-black hover:text-turuncu-acik md:text-3xl">{v.oyuncu.ad}</Link>
      <span className="text-sm text-soluk">{[v.oyuncu.takim, mevkiAdi(v.oyuncu.mevki)].filter(Boolean).join(" · ")}</span>
      <span className={`mt-2 text-4xl tabular-nums ${puanSinifi(v.genel)}`}>{v.genel === null ? "–" : sayiYaz(v.genel)}</span>
      <span className="text-xs text-soluk">{v.raporlar.length} puanlama · en uygun: {rolUygunlugu(v.topluluk, v.oyuncu.mevki, 1)[0]?.ad ?? "-"}</span>
    </div>
  );
  return (
    <main className="mx-auto max-w-6xl px-4 pb-24 pt-14 sm:px-6">
      <p className="font-el text-2xl font-bold text-turuncu-acik">yan yana</p>
      <h1 className="mb-8 text-4xl font-black md:text-5xl">Oyuncu karşılaştırma</h1>
      <div className="grid gap-5 md:grid-cols-[1fr_auto_1fr] md:items-center">
        <Baslik v={a} renk="bg-turuncu" />
        <div className="flex flex-col items-center">
          <Poligon eksenler={ea} ikinci={eb} boyut={330} etiket={`${a.oyuncu.ad} ve ${b.oyuncu.ad} çokgeni`} />
          <p className="text-xs text-soluk">Turuncu {a.oyuncu.ad}, kesikli beyaz {b.oyuncu.ad}</p>
        </div>
        <Baslik v={b} renk="bg-white" />
      </div>
      <p className="mt-6 text-center text-white/85">
        {a.oyuncu.ad} <strong>{aUstun}</strong> özellikte, {b.oyuncu.ad} <strong>{bUstun}</strong> özellikte en az 1 puan önde.
        {!ayniGrup ? " Biri kaleci olduğu için yalnızca zihinsel ve fiziksel özellikler karşılaştırılıyor." : ""}
      </p>
      <div className="mt-10 grid gap-8 md:grid-cols-3">
        {gruplar.map((g) => (
          <section key={g.grup} aria-label={GRUP_ADI[g.grup]}>
            <h2 className="mb-2 border-b border-white/15 pb-2 text-sm font-black uppercase tracking-wider text-soluk">{GRUP_ADI[g.grup]}</h2>
            <table className="w-full text-sm">
              <thead className="sr-only">
                <tr><th>{a.oyuncu.ad}</th><th>Özellik</th><th>{b.oyuncu.ad}</th></tr>
              </thead>
              <tbody>
                {g.ozellikler.map((oz) => {
                  const x = a.topluluk[oz.id], y = b.topluluk[oz.id];
                  const fark = x !== undefined && y !== undefined ? x - y : 0;
                  return (
                    <tr key={oz.id} className="border-b border-white/5">
                      <td className={`w-12 py-1.5 tabular-nums ${puanSinifi(x)} ${fark >= 1 ? "underline decoration-2 underline-offset-4" : ""}`}>{x === undefined ? "–" : sayiYaz(x)}</td>
                      <td className="py-1.5 text-center text-white/80">{oz.ad}</td>
                      <td className={`w-12 py-1.5 text-right tabular-nums ${puanSinifi(y)} ${fark <= -1 ? "underline decoration-2 underline-offset-4" : ""}`}>{y === undefined ? "–" : sayiYaz(y)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </section>
        ))}
      </div>
    </main>
  );
}
