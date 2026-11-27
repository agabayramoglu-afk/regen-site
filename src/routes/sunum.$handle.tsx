import { useCallback, useEffect, useState } from "react";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { z } from "zod";

import { sunumVerisi } from "@/lib/regen/api.functions";
import { KLASORSUZ } from "@/lib/regen/profil";
import { TahtaSvg } from "@/components/regen/tahta-svg";

const arama = z.object({ klasor: z.string().max(40).optional() });

export const Route = createFileRoute("/sunum/$handle")({
  validateSearch: (s) => arama.parse(s),
  loaderDeps: ({ search }) => ({ klasor: search.klasor }),
  loader: async ({ params, deps }) => {
    const r = await sunumVerisi({ data: { handle: params.handle, klasor: deps.klasor } });
    if (!r) throw notFound();
    return r;
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: loaderData ? `Sunum: ${loaderData.klasor || loaderData.profil.name} | Regen` : "Sunum | Regen" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Sunum,
});

function Sunum() {
  const { profil, klasor, slaytlar } = Route.useLoaderData();
  const [i, setI] = useState(0);
  const toplam = slaytlar.length;
  const git = useCallback((n: number) => setI((x) => Math.max(0, Math.min(toplam - 1, x + n))), [toplam]);
  const baslik = klasor === null ? "Taktik odası" : klasor || KLASORSUZ;

  useEffect(() => {
    const tus = (e: KeyboardEvent) => {
      const hedef = e.target as HTMLElement | null;
      if (hedef && ["INPUT", "TEXTAREA", "SELECT"].includes(hedef.tagName)) return;
      if (e.key === "ArrowRight" || e.key === "PageDown" || e.key === " ") {
        e.preventDefault();
        git(1);
      } else if (e.key === "ArrowLeft" || e.key === "PageUp") {
        e.preventDefault();
        git(-1);
      }
    };
    window.addEventListener("keydown", tus);
    return () => window.removeEventListener("keydown", tus);
  }, [git]);

  const tamEkran = () => {
    const el = document.getElementById("sunum-sahne");
    if (!el) return;
    if (document.fullscreenElement) void document.exitFullscreen();
    else void el.requestFullscreen?.();
  };

  if (toplam === 0) {
    return (
      <main className="mx-auto max-w-3xl px-4 pb-24 pt-14 sm:px-6">
        <h1 className="text-3xl font-black">{baslik}</h1>
        <p className="mt-4 text-soluk">Bu klasörde gösterilecek çizim yok.</p>
        <Link to="/uye/$handle" params={{ handle: profil.handle }} className="mt-6 inline-flex font-bold text-turuncu-acik">
          Profile dön
        </Link>
      </main>
    );
  }

  const s = slaytlar[i];
  return (
    <main className="pb-16">
      {/* Ekran görünümü */}
      <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 print:hidden">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="font-el text-xl font-bold text-turuncu-acik">sunum</p>
            <h1 className="text-2xl font-black md:text-3xl">{baslik}</h1>
            <p className="text-sm text-soluk">
              <Link to="/uye/$handle" params={{ handle: profil.handle }} className="hover:text-white">
                {profil.name} (@{profil.handle})
              </Link>
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={tamEkran} className="min-h-11 rounded-full border-2 border-white/25 px-4 text-sm font-extrabold hover:border-white/60">
              Tam ekran
            </button>
            <button type="button" onClick={() => window.print()} className="regen-parlak min-h-11 rounded-full px-5 text-sm font-extrabold">
              PDF olarak kaydet
            </button>
          </div>
        </div>

        <div id="sunum-sahne" className="regen-cam mt-6 flex flex-col overflow-hidden rounded-3xl bg-zemin">
          <div className="flex flex-1 items-center justify-center p-3 md:p-6">
            <div className="w-full max-w-6xl">
              <TahtaSvg tahta={s.tahta} baslik={s.title} />
            </div>
          </div>
          <div className="flex flex-wrap items-end justify-between gap-4 border-t border-white/10 p-5 md:p-6">
            <div className="min-w-0 flex-1">
              <h2 className="text-2xl font-black md:text-3xl">{s.title}</h2>
              {s.notlar ? <p className="mt-2 max-w-[75ch] whitespace-pre-line leading-relaxed text-soluk">{s.notlar}</p> : null}
            </div>
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => git(-1)} disabled={i === 0} aria-label="Önceki" className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-white/25 text-xl font-black disabled:opacity-30">
                ‹
              </button>
              <span className="min-w-16 text-center font-bold tabular-nums" aria-live="polite">
                {i + 1} / {toplam}
              </span>
              <button type="button" onClick={() => git(1)} disabled={i === toplam - 1} aria-label="Sonraki" className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-white/25 text-xl font-black disabled:opacity-30">
                ›
              </button>
            </div>
          </div>
        </div>
        <p className="mt-3 text-sm text-soluk">Ok tuşlarıyla geçiş yapabilirsin. PDF için yazdırma penceresinde "PDF olarak kaydet"i seç.</p>
      </div>

      {/* Yazdırma görünümü: her çizim bir sayfa */}
      <div className="hidden print:block">
        {slaytlar.map((sl, n) => (
          <section key={sl.id} className="regen-sunum-sayfa flex flex-col justify-between p-8 text-yazi">
            <div className="flex items-baseline justify-between">
              <h2 className="text-2xl font-black">{sl.title}</h2>
              <span className="text-sm text-soluk">
                {baslik} · {n + 1}/{toplam}
              </span>
            </div>
            <div className="mx-auto w-full max-w-5xl py-4">
              <TahtaSvg tahta={sl.tahta} baslik={sl.title} />
            </div>
            <div className="flex items-end justify-between gap-6">
              <p className="max-w-[80ch] whitespace-pre-line text-sm leading-relaxed text-soluk">{sl.notlar}</p>
              <span className="shrink-0 text-sm font-bold">regen · @{profil.handle}</span>
            </div>
          </section>
        ))}
      </div>
    </main>
  );
}
