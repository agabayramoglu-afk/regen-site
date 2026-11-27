import { createFileRoute, Link } from "@tanstack/react-router";

import { meydanlariListele } from "@/lib/regen/api.functions";
import { tarihYaz } from "@/lib/regen/metin";
import { SayfaBasligi } from "@/components/regen/site";

export const Route = createFileRoute("/meydan/")({
  loader: () => meydanlariListele(),
  head: () => ({
    meta: [
      { title: "Haftalık meydan okuması | Regen" },
      { name: "description", content: "Her hafta bir pozisyon: çözümünü taktik tahtada çiz, topluluk oylasın." },
    ],
  }),
  component: Meydanlar,
});

function Meydanlar() {
  const meydanlar = Route.useLoaderData();
  const bugun = new Date().toISOString().slice(0, 10);
  const acikMi = (m: (typeof meydanlar)[number]) => m.durum === "acik" && m.bitis >= bugun;
  const aktif = meydanlar.filter(acikMi);
  const gecmis = meydanlar.filter((m) => !acikMi(m));

  return (
    <main className="mx-auto max-w-7xl px-4 pb-24 pt-14 sm:px-6">
      <SayfaBasligi
        ust="her hafta bir pozisyon"
        baslik="Meydan okuması"
        alt="Regen bir pozisyon açar. Sen tahtada çözümünü çizersin, topluluk en iyi çözümü oylar."
      />

      <section aria-labelledby="aktif" className="mt-12">
        <h2 id="aktif" className="mb-5 text-2xl font-black">Şu an açık</h2>
        {aktif.length === 0 ? (
          <p className="regen-cam rounded-3xl p-8 text-soluk">Şu an açık bir meydan okuması yok. Yeni pozisyon yakında.</p>
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {aktif.map((m) => (
              <Link key={m.id} to="/meydan/$id" params={{ id: m.id }} className="regen-kor group flex flex-col gap-3 rounded-3xl p-7">
                <span className="font-el text-xl font-bold text-white/90">{tarihYaz(m.bitis)} tarihine kadar</span>
                <h3 className="text-3xl font-black leading-tight">{m.baslik}</h3>
                {m.aciklama ? <p className="line-clamp-3 leading-relaxed text-white/85">{m.aciklama}</p> : null}
                <span className="mt-auto pt-2 font-extrabold">
                  {m.cevap_sayisi} çözüm · <span className="underline underline-offset-4 group-hover:no-underline">Çözümünü çiz</span>
                </span>
              </Link>
            ))}
          </div>
        )}
      </section>

      {gecmis.length ? (
        <section aria-labelledby="gecmis" className="mt-16">
          <h2 id="gecmis" className="mb-5 text-2xl font-black">Geçmiş meydan okumaları</h2>
          <ul className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {gecmis.map((m) => (
              <li key={m.id}>
                <Link to="/meydan/$id" params={{ id: m.id }} className="regen-cam flex h-full flex-col gap-1 rounded-2xl p-5 hover:border-white/30">
                  <span className="text-xs font-bold text-soluk">{tarihYaz(m.created_at)} · {m.cevap_sayisi} çözüm</span>
                  <span className="text-lg font-extrabold">{m.baslik}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </main>
  );
}
