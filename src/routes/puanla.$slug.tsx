import { useMemo, useState } from "react";
import { createFileRoute, Link, notFound, redirect, useNavigate } from "@tanstack/react-router";

import { oyuncuGetir, raporKaydet } from "@/lib/regen/oyuncu.functions";
import {
  GRUP_ADI,
  istatAlanlari,
  mevkiAdi,
  poligon,
  puanOrtalamasi,
  puanRengi,
  puanSinifi,
  rolUygunlugu,
  sayfaDuzeni,
  sayiYaz,
  type Puanlar,
} from "@/lib/regen/oyuncu";
import { Poligon, RolListesi } from "@/components/regen/oyuncu-ogeler";

export const Route = createFileRoute("/puanla/$slug")({
  beforeLoad: ({ context }) => {
    if (!context.user) throw redirect({ to: "/giris" });
  },
  loader: async ({ params }) => {
    const r = await oyuncuGetir({ data: { slug: params.slug } });
    if (!r) throw notFound();
    return r;
  },
  head: ({ loaderData }) => ({ meta: [{ title: `${loaderData?.oyuncu.ad ?? "Oyuncu"} puanla | Regen` }, { name: "robots", content: "noindex" }] }),
  component: Puanla,
});

const YILDIZ = [0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5];

function PuanGirdisi({ id, ad, deger, degis }: { id: string; ad: string; deger: number | undefined; degis: (v: number | undefined) => void }) {
  const ayarla = (n: number) => degis(Math.max(1, Math.min(20, n)));
  return (
    <div className="flex items-center justify-between gap-2 border-b border-white/5 py-1">
      <label htmlFor={`p-${id}`} className="min-w-0 flex-1 text-sm text-white/85">{ad}</label>
      <button type="button" tabIndex={-1} aria-hidden="true" onClick={() => ayarla((deger ?? 11) - 1)} className="h-9 w-8 rounded-md text-lg font-black text-soluk hover:bg-white/10">−</button>
      <input
        id={`p-${id}`}
        inputMode="numeric"
        value={deger ?? ""}
        placeholder="–"
        onChange={(e) => {
          const t = e.target.value.replace(/\D/g, "").slice(0, 2);
          if (!t) return degis(undefined);
          degis(Math.max(1, Math.min(20, Number(t))));
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowUp") {
            e.preventDefault();
            ayarla((deger ?? 9) + 1);
          } else if (e.key === "ArrowDown") {
            e.preventDefault();
            ayarla((deger ?? 11) - 1);
          }
        }}
        aria-describedby="olcek"
        className={`h-9 w-12 rounded-md border border-white/15 bg-zemin text-center text-base tabular-nums ${puanSinifi(deger)}`}
        style={{ borderColor: deger ? puanRengi(deger) : undefined }}
      />
      <button type="button" tabIndex={-1} aria-hidden="true" onClick={() => ayarla((deger ?? 9) + 1)} className="h-9 w-8 rounded-md text-lg font-black text-soluk hover:bg-white/10">+</button>
    </div>
  );
}

function Puanla() {
  const { oyuncu: o, benimRaporum } = Route.useLoaderData();
  const navigate = useNavigate();
  const [puanlar, setPuanlar] = useState<Puanlar>(benimRaporum?.puanlar ?? {});
  const [istat, setIstat] = useState<Record<string, string>>(
    Object.fromEntries(Object.entries(benimRaporum?.istatistik ?? {}).map(([k, v]) => [k, String(v).replace(".", ",")])),
  );
  const [f, setF] = useState({
    sezon: benimRaporum?.sezon ?? "",
    mevcut: benimRaporum?.mevcut ?? null,
    potansiyel: benimRaporum?.potansiyel ?? null,
    guclu: benimRaporum?.guclu ?? "",
    zayif: benimRaporum?.zayif ?? "",
    rapor: benimRaporum?.rapor ?? "",
  });
  const [hata, setHata] = useState<string | null>(null);
  const [bekle, setBekle] = useState(false);

  const sayi = Object.keys(puanlar).length;
  const genel = puanOrtalamasi(puanlar);
  const eksen = useMemo(() => poligon(puanlar, o.mevki), [puanlar, o.mevki]);
  const roller = useMemo(() => rolUygunlugu(puanlar, o.mevki, 3), [puanlar, o.mevki]);
  const degis = (k: string, v: number | undefined) =>
    setPuanlar((p) => {
      const n = { ...p };
      if (v === undefined) delete n[k];
      else n[k] = v;
      return n;
    });

  const kaydet = async (e: { preventDefault: () => void }) => {
    e.preventDefault();
    setHata(null);
    if (sayi < 8) {
      setHata("En az 8 özelliği puanla; bilmediklerini boş bırakabilirsin.");
      return;
    }
    setBekle(true);
    try {
      await raporKaydet({
        data: {
          oyuncuId: o.id,
          puanlar,
          istatistik: Object.fromEntries(Object.entries(istat).filter(([, v]) => v.trim() !== "").map(([k, v]) => [k, v.replace(",", ".")])),
          ...f,
        },
      });
      await navigate({ to: "/oyuncu/$slug", params: { slug: o.slug } });
    } catch (err) {
      const m = err instanceof Error ? err.message : "Kaydedilemedi.";
      setHata(m.startsWith("[") ? "Bazı alanlar geçersiz; uzun metinleri kısalt." : m);
    } finally {
      setBekle(false);
    }
  };

  const alan = "h-11 rounded-lg border border-white/15 bg-yuzey2 px-3 font-semibold";
  return (
    <main className="mx-auto max-w-7xl px-4 pb-24 pt-14 sm:px-6">
      <Link to="/oyuncu/$slug" params={{ slug: o.slug }} className="text-sm font-bold text-soluk hover:text-white">{o.ad}</Link>
      <h1 className="mt-2 text-4xl font-black md:text-5xl">{benimRaporum ? "Puanını düzenle" : "Oyuncuyu puanla"}</h1>
      <p className="mt-2 text-soluk">{[o.ad, o.takim, mevkiAdi(o.mevki)].filter(Boolean).join(" · ")}</p>
      <p id="olcek" className="mt-4 max-w-3xl text-sm leading-relaxed text-soluk">
        Her özelliğe 1-20 arası puan ver: <span className={puanSinifi(18)}>16-20</span> dünya klası, <span className={puanSinifi(13)}>11-15</span> iyi,{" "}
        <span className={puanSinifi(8)}>6-10</span> vasat, <span className={puanSinifi(3)}>1-5</span> zayıf. Ok tuşlarıyla artırıp azaltabilirsin. Emin olmadığını boş bırak.
      </p>

      <form onSubmit={kaydet} className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="flex flex-col gap-8">
          <section className="regen-cam grid gap-6 rounded-3xl p-5 md:grid-cols-3 md:p-6">
            {sayfaDuzeni(o.mevki).map((g) => (
              <fieldset key={g.grup}>
                <legend className="mb-2 w-full border-b border-white/15 pb-2 text-sm font-black uppercase tracking-wider text-soluk">{GRUP_ADI[g.grup]}</legend>
                {g.ozellikler.map((oz) => (
                  <PuanGirdisi key={oz.id} id={oz.id} ad={oz.ad} deger={puanlar[oz.id]} degis={(v) => degis(oz.id, v)} />
                ))}
              </fieldset>
            ))}
          </section>

          <section className="regen-cam grid gap-4 rounded-3xl p-5 md:grid-cols-2 md:p-6">
            <h2 className="text-xl font-black md:col-span-2">Genel değerlendirme</h2>
            <label className="flex flex-col gap-1.5 text-sm font-bold">
              Mevcut yetenek (yıldız)
              <select value={f.mevcut ?? ""} onChange={(e) => setF({ ...f, mevcut: e.target.value ? Number(e.target.value) : null })} className={alan}>
                <option value="">Seçilmedi</option>
                {YILDIZ.map((y) => <option key={y} value={y}>{sayiYaz(y)} yıldız</option>)}
              </select>
            </label>
            <label className="flex flex-col gap-1.5 text-sm font-bold">
              Potansiyel (yıldız)
              <select value={f.potansiyel ?? ""} onChange={(e) => setF({ ...f, potansiyel: e.target.value ? Number(e.target.value) : null })} className={alan}>
                <option value="">Seçilmedi</option>
                {YILDIZ.map((y) => <option key={y} value={y}>{sayiYaz(y)} yıldız</option>)}
              </select>
            </label>
            <label className="flex flex-col gap-1.5 text-sm font-bold">
              Güçlü yanları
              <input value={f.guclu} onChange={(e) => setF({ ...f, guclu: e.target.value })} maxLength={300} placeholder="Örn. ilk dokunuş, dar alanda dönüş" className={alan} />
            </label>
            <label className="flex flex-col gap-1.5 text-sm font-bold">
              Geliştirmesi gereken
              <input value={f.zayif} onChange={(e) => setF({ ...f, zayif: e.target.value })} maxLength={300} placeholder="Örn. hava topları, sol ayak" className={alan} />
            </label>
            <label className="flex flex-col gap-1.5 text-sm font-bold md:col-span-2">
              Scout raporu
              <textarea value={f.rapor} onChange={(e) => setF({ ...f, rapor: e.target.value })} maxLength={3000} rows={5} placeholder="Oyuncuyu nasıl gördüğünü, hangi sistemde parlayacağını anlat." className="rounded-lg border border-white/15 bg-yuzey2 p-3 leading-relaxed" />
            </label>
          </section>

          <section className="regen-cam rounded-3xl p-5 md:p-6">
            <h2 className="text-xl font-black">İstatistikler <span className="text-sm font-bold text-soluk">isteğe bağlı</span></h2>
            <p className="mb-4 mt-1 text-sm text-soluk">Bildiğin değerleri gir. Dakika girersen gol, asist gibi değerler 90 dakikaya çevrilir.</p>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              <label className="flex flex-col gap-1 text-sm font-bold">
                Sezon
                <input value={f.sezon} onChange={(e) => setF({ ...f, sezon: e.target.value })} maxLength={20} placeholder="2025/26" className={alan} />
              </label>
              {istatAlanlari(o.mevki).map((a) => (
                <label key={a.id} className="flex flex-col gap-1 text-sm font-bold">
                  {a.ad}{a.yuzde ? " (%)" : ""}
                  <input
                    inputMode={a.ondalik ? "decimal" : "numeric"}
                    value={istat[a.id] ?? ""}
                    onChange={(e) => setIstat({ ...istat, [a.id]: e.target.value.replace(/[^\d.,]/g, "").slice(0, 7) })}
                    className={alan}
                  />
                </label>
              ))}
            </div>
          </section>
        </div>

        <aside className="flex flex-col gap-5 lg:sticky lg:top-24 lg:self-start">
          <section className="regen-kor rounded-3xl p-5">
            <p className="text-sm font-bold text-white/80">Senin ortalaman</p>
            <p className="text-5xl font-black tabular-nums">{genel === null ? "–" : sayiYaz(genel)}<span className="text-xl text-white/70"> / 20</span></p>
            <p className="mt-1 text-sm text-white/80">{sayi} özellik puanlandı{sayi < 8 ? ` (en az 8 gerekli)` : ""}</p>
          </section>
          <section className="regen-cam flex flex-col items-center rounded-3xl p-5">
            <h2 className="self-start text-lg font-black">Çokgen</h2>
            <Poligon eksenler={eksen} boyut={290} etiket="Puanlarının çokgeni" />
          </section>
          <section className="regen-cam rounded-3xl p-5">
            <h2 className="mb-3 text-lg font-black">Uygun roller</h2>
            <RolListesi roller={roller} />
          </section>
          {hata ? <p role="alert" className="font-bold text-turuncu-acik">{hata}</p> : null}
          <button type="submit" disabled={bekle} className="regen-parlak min-h-12 rounded-full px-6 font-extrabold disabled:opacity-60">
            {bekle ? "Kaydediliyor" : benimRaporum ? "Puanımı güncelle" : "Puanımı kaydet"}
          </button>
        </aside>
      </form>
    </main>
  );
}
