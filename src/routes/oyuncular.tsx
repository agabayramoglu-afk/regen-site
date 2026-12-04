import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { z } from "zod";

import { oyuncuOlustur, oyunculariListele, type OyuncuOzet } from "@/lib/regen/oyuncu.functions";
import { AYAKLAR, MEVKILER, mevkiAdi, puanSinifi, sayiYaz, yas } from "@/lib/regen/oyuncu";
import { SayfaBasligi } from "@/components/regen/site";
import { Yildizlar } from "@/components/regen/oyuncu-ogeler";

const arama = z.object({ q: z.string().max(60).optional(), mevki: z.string().max(4).optional() });

export const Route = createFileRoute("/oyuncular")({
  validateSearch: (s) => arama.parse(s),
  loaderDeps: ({ search }) => ({ q: search.q, mevki: search.mevki }),
  loader: ({ deps }) => oyunculariListele({ data: deps }),
  head: () => ({
    meta: [
      { title: "Oyuncu analizi ve puanlama | Regen" },
      { name: "description", content: "Football Manager tarzı 1-20 özellik puanları, topluluk ortalaması, rol uygunluğu ve scout raporları." },
    ],
  }),
  component: Oyuncular,
});

function OyuncuSatiri({ o }: { o: OyuncuOzet }) {
  const y = yas(o.dogum_yili);
  return (
    <li>
      <Link to="/oyuncu/$slug" params={{ slug: o.slug }} className="regen-cam flex items-center gap-4 rounded-2xl p-4 hover:border-white/30">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-turuncu/15 text-sm font-black text-turuncu-acik">{o.mevki}</span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-lg font-extrabold">{o.ad}</span>
          <span className="block truncate text-sm text-soluk">
            {[o.takim, mevkiAdi(o.mevki), y ? `${y} yaş` : null].filter(Boolean).join(" · ")}
          </span>
        </span>
        <span className="flex flex-col items-end gap-1">
          <span className={`text-2xl tabular-nums ${puanSinifi(o.genel)}`}>{o.genel === null ? "–" : sayiYaz(o.genel)}</span>
          <span className="text-xs text-soluk">{o.rapor_sayisi} puanlama</span>
        </span>
      </Link>
    </li>
  );
}

function YeniOyuncu() {
  const navigate = useNavigate();
  const [f, setF] = useState({ ad: "", takim: "", mevki: "MOS", ayak: "sag", dogum: "", uyruk: "" });
  const [hata, setHata] = useState<string | null>(null);
  const [bekle, setBekle] = useState(false);
  const gonder = async (e: { preventDefault: () => void }) => {
    e.preventDefault();
    setHata(null);
    setBekle(true);
    try {
      const yil = f.dogum ? Number(f.dogum) : null;
      const r = await oyuncuOlustur({ data: { ad: f.ad, takim: f.takim, mevki: f.mevki, ayak: f.ayak, dogum_yili: yil, uyruk: f.uyruk } });
      await navigate({ to: "/puanla/$slug", params: { slug: r.slug } });
    } catch (err) {
      const m = err instanceof Error ? err.message : "Eklenemedi.";
      setHata(m.startsWith("[") ? "Bilgileri kontrol et: ad en az 2 karakter, doğum yılı geçerli olmalı." : m);
    } finally {
      setBekle(false);
    }
  };
  const alan = "h-12 rounded-lg border border-white/15 bg-yuzey2 px-3 font-semibold";
  return (
    <form onSubmit={gonder} className="regen-cam grid gap-4 rounded-3xl p-6 md:grid-cols-3">
      <h2 className="text-xl font-black md:col-span-3">Yeni oyuncu ekle</h2>
      <p className="-mt-2 text-sm text-soluk md:col-span-3">Önce aramada oyuncunun olup olmadığına bak. Aynı ad ve takımla eklenmişse doğrudan onun sayfasına gidersin.</p>
      <label className="flex flex-col gap-1.5 text-sm font-bold">
        Ad soyad
        <input id="yeni-ad" required value={f.ad} onChange={(e) => setF({ ...f, ad: e.target.value })} maxLength={60} className={alan} />
      </label>
      <label className="flex flex-col gap-1.5 text-sm font-bold">
        Takım
        <input id="yeni-takim" value={f.takim} onChange={(e) => setF({ ...f, takim: e.target.value })} maxLength={60} className={alan} />
      </label>
      <label className="flex flex-col gap-1.5 text-sm font-bold">
        Mevki
        <select id="yeni-mevki" value={f.mevki} onChange={(e) => setF({ ...f, mevki: e.target.value })} className={alan}>
          {MEVKILER.map((m) => (
            <option key={m.id} value={m.id}>{m.ad} ({m.id})</option>
          ))}
        </select>
      </label>
      <label className="flex flex-col gap-1.5 text-sm font-bold">
        Kullandığı ayak
        <select id="yeni-ayak" value={f.ayak} onChange={(e) => setF({ ...f, ayak: e.target.value })} className={alan}>
          {AYAKLAR.map((a) => (
            <option key={a.id} value={a.id}>{a.ad}</option>
          ))}
        </select>
      </label>
      <label className="flex flex-col gap-1.5 text-sm font-bold">
        Doğum yılı
        <input id="yeni-dogum" inputMode="numeric" pattern="[0-9]{4}" value={f.dogum} onChange={(e) => setF({ ...f, dogum: e.target.value.replace(/\D/g, "").slice(0, 4) })} placeholder="2003" className={alan} />
      </label>
      <label className="flex flex-col gap-1.5 text-sm font-bold">
        Uyruk
        <input value={f.uyruk} onChange={(e) => setF({ ...f, uyruk: e.target.value })} maxLength={40} className={alan} />
      </label>
      {hata ? <p role="alert" className="font-bold text-turuncu-acik md:col-span-3">{hata}</p> : null}
      <button type="submit" disabled={bekle} className="regen-parlak min-h-12 rounded-full px-6 font-extrabold disabled:opacity-60 md:col-span-3 md:justify-self-start">
        {bekle ? "Ekleniyor" : "Ekle ve puanla"}
      </button>
    </form>
  );
}

function Oyuncular() {
  const { oyuncular, zirve, son, girisli } = Route.useLoaderData();
  const { q, mevki } = Route.useSearch();
  const navigate = useNavigate({ from: "/oyuncular" });
  const [aranan, setAranan] = useState(q ?? "");
  const [ekleAcik, setEkleAcik] = useState(false);

  return (
    <main className="mx-auto max-w-7xl px-4 pb-24 pt-14 sm:px-6">
      <SayfaBasligi
        ust="scout masası"
        baslik="Oyuncu analizi"
        alt="Oyuncuları Football Manager gibi 1-20 arası puanla. Topluluğun ortalaması, özellik çokgeni ve en uygun roller oyuncu sayfasında."
      />

      <div className="mt-10 flex flex-wrap items-end gap-3">
        <form
          role="search"
          className="flex min-w-0 flex-1 gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            void navigate({ search: { q: aranan.trim() || undefined, mevki } });
          }}
        >
          <label htmlFor="oyuncu-ara" className="sr-only">Oyuncu ara</label>
          <input id="oyuncu-ara" value={aranan} onChange={(e) => setAranan(e.target.value)} placeholder="Oyuncu ya da takım ara" className="h-12 min-w-0 flex-1 rounded-full border border-white/15 bg-yuzey2 px-5 font-semibold" />
          <button type="submit" className="min-h-12 rounded-full bg-white px-5 font-extrabold text-zemin">Ara</button>
        </form>
        <label className="sr-only" htmlFor="mevki-filtre">Mevki</label>
        <select
          id="mevki-filtre"
          value={mevki ?? ""}
          onChange={(e) => void navigate({ search: { q, mevki: e.target.value || undefined } })}
          className="h-12 rounded-full border border-white/15 bg-yuzey2 px-4 font-semibold"
        >
          <option value="">Tüm mevkiler</option>
          {MEVKILER.map((m) => (
            <option key={m.id} value={m.id}>{m.ad}</option>
          ))}
        </select>
        {girisli ? (
          <button type="button" onClick={() => setEkleAcik((a) => !a)} aria-expanded={ekleAcik} className="regen-parlak min-h-12 rounded-full px-6 font-extrabold">
            Oyuncu ekle
          </button>
        ) : (
          <Link to="/giris" className="min-h-12 content-center rounded-full border-2 border-white/25 px-5 font-extrabold">Puanlamak için giriş yap</Link>
        )}
      </div>

      {ekleAcik ? <div className="mt-6"><YeniOyuncu /></div> : null}

      <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1fr)_360px]">
        <section aria-labelledby="liste">
          <h2 id="liste" className="mb-4 text-2xl font-black">{q || mevki ? "Sonuçlar" : "Oyuncular"}</h2>
          {oyuncular.length === 0 ? (
            <p className="regen-cam rounded-3xl p-8 text-soluk">{q ? "Bu aramayla oyuncu bulunamadı. Ekleyip ilk puanlayan sen olabilirsin." : "Henüz oyuncu eklenmedi."}</p>
          ) : (
            <ul className="grid gap-3 md:grid-cols-2">
              {oyuncular.map((o) => (
                <OyuncuSatiri key={o.id} o={o} />
              ))}
            </ul>
          )}
        </section>
        <aside className="flex flex-col gap-6">
          {zirve.length ? (
            <section className="regen-kor rounded-3xl p-6">
              <h2 className="mb-4 text-lg font-black">En yüksek ortalama</h2>
              <ol className="flex flex-col gap-3">
                {zirve.map((o, i) => (
                  <li key={o.id} className="flex items-center gap-3">
                    <span className="w-5 font-black text-white/70">{i + 1}</span>
                    <Link to="/oyuncu/$slug" params={{ slug: o.slug }} className="min-w-0 flex-1 truncate font-extrabold hover:underline">{o.ad}</Link>
                    <span className="font-black tabular-nums">{o.genel === null ? "–" : sayiYaz(o.genel)}</span>
                  </li>
                ))}
              </ol>
            </section>
          ) : null}
          {son.length ? (
            <section className="regen-cam rounded-3xl p-6">
              <h2 className="mb-4 text-lg font-black">Son puanlamalar</h2>
              <ul className="flex flex-col gap-3">
                {son.map((r) => (
                  <li key={r.id} className="text-sm">
                    <Link to="/oyuncu/$slug" params={{ slug: r.slug }} className="font-extrabold hover:text-turuncu-acik">{r.ad}</Link>
                    <span className="text-soluk"> · {r.author}</span>
                    <span className={`float-right tabular-nums ${puanSinifi(r.genel)}`}>{r.genel === null ? "–" : sayiYaz(r.genel)}</span>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
          <section className="regen-cam rounded-3xl p-6 text-sm leading-relaxed text-soluk">
            <h2 className="mb-2 text-lg font-black text-yazi">Ölçek</h2>
            <p>
              <span className={puanSinifi(18)}>16-20</span> dünya klası, <span className={puanSinifi(13)}>11-15</span> iyi, <span className={puanSinifi(8)}>6-10</span> vasat,{" "}
              <span className={puanSinifi(3)}>1-5</span> zayıf. Bilmediğin özelliği boş bırak; ortalamaya katılmaz.
            </p>
            <div className="mt-3 flex items-center gap-2">
              <Yildizlar deger={3.5} boyut={14} etiket="Örnek yıldız" /> <span>mevcut yetenek ve potansiyel</span>
            </div>
          </section>
        </aside>
      </div>
    </main>
  );
}
