import { createFileRoute } from "@tanstack/react-router";

import { SOZLUK } from "@/lib/regen/sozluk";
import { SayfaBasligi } from "@/components/regen/site";

export const Route = createFileRoute("/sozluk")({
  head: () => ({
    meta: [
      { title: "Regen sözlüğü: taktik ve psikoloji terimleri | Regen" },
      { name: "description", content: "Yarım alan, üçüncü adam, gegenpress, tarama, akış hali ve daha fazlası: futbolun taktik ve psikoloji terimleri kısa ve net." },
    ],
  }),
  component: Sozluk,
});

function Sozluk() {
  const gruplar = [
    { tur: "taktik" as const, ad: "Taktik" },
    { tur: "psikoloji" as const, ad: "Psikoloji" },
  ];
  return (
    <main className="mx-auto max-w-5xl px-4 pb-24 pt-14 sm:px-6">
      <SayfaBasligi
        ust="okurken takılma"
        baslik="Regen sözlüğü"
        alt="Yazılarda altı noktalı çizgiyle işaretli bir terim gördüğünde üzerine gel ya da dokun; açıklaması açılır. Hepsi burada."
      />
      {gruplar.map((g) => (
        <section key={g.tur} aria-labelledby={`s-${g.tur}`} className="mt-14">
          <h2 id={`s-${g.tur}`} className="mb-5 text-2xl font-black">{g.ad}</h2>
          <dl className="grid gap-4 md:grid-cols-2">
            {SOZLUK.filter((t) => t.tur === g.tur)
              .sort((a, b) => a.ad.localeCompare(b.ad, "tr"))
              .map((t) => (
                <div key={t.id} id={t.id} className="regen-cam rounded-2xl p-5">
                  <dt className="mb-1 text-lg font-extrabold">{t.ad}</dt>
                  <dd className="leading-relaxed text-white/85">{t.aciklama}</dd>
                </div>
              ))}
          </dl>
        </section>
      ))}
    </main>
  );
}
