import { useState } from "react";
import { createFileRoute, Link, notFound, useNavigate, useRouter } from "@tanstack/react-router";

import { oyuncuGetir, oyuncuGuncelle, oyuncuSil, raporSil, type Rapor } from "@/lib/regen/oyuncu.functions";
import { AYAKLAR, MEVKILER, mevkiAdi, poligon, puanSinifi, rolUygunlugu, sayiYaz, yas } from "@/lib/regen/oyuncu";
import { tarihYaz } from "@/lib/regen/metin";
import { FormaAvatar } from "@/components/regen/profil-ogeler";
import { IstatTablosu, OzellikSayfasi, Poligon, RolListesi, Yildizlar } from "@/components/regen/oyuncu-ogeler";
import { oyuncuKartiIndir } from "@/components/regen/oyuncu-karti";

export const Route = createFileRoute("/oyuncu/$slug")({
  loader: async ({ params }) => {
    const r = await oyuncuGetir({ data: { slug: params.slug } });
    if (!r) throw notFound();
    return r;
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? [
          { title: `${loaderData.oyuncu.ad} puanları ve scout raporu | Regen` },
          {
            name: "description",
            content: `${loaderData.oyuncu.ad} (${loaderData.oyuncu.takim || mevkiAdi(loaderData.oyuncu.mevki)}) için ${loaderData.raporlar.length} puanlama: FM tarzı 1-20 özellikler, rol uygunluğu ve istatistikler.`,
          },
        ]
      : [],
  }),
  component: OyuncuSayfasi,
});

function RaporKarti({ r, mevki, silebilir, sil }: { r: Rapor; mevki: string; silebilir: boolean; sil: () => void }) {
  return (
    <article className="regen-cam flex flex-col gap-3 rounded-3xl p-5">
      <header className="flex items-center gap-3">
        <FormaAvatar renk={r.renk} no={r.forma_no} isim={r.author} boyut={40} />
        <div className="min-w-0 flex-1">
          {r.author_handle ? (
            <Link to="/uye/$handle" params={{ handle: r.author_handle }} className="font-extrabold hover:text-turuncu-acik">{r.author}</Link>
          ) : (
            <span className="font-extrabold">{r.author}</span>
          )}
          <p className="text-xs text-soluk">{[r.sezon, tarihYaz(r.updated_at)].filter(Boolean).join(" · ")}</p>
        </div>
        <span className={`text-2xl tabular-nums ${puanSinifi(r.genel)}`}>{r.genel === null ? "–" : sayiYaz(r.genel)}</span>
      </header>
      {r.mevcut !== null || r.potansiyel !== null ? (
        <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs font-bold text-soluk">
          {r.mevcut !== null ? <span className="flex items-center gap-2">Mevcut <Yildizlar deger={r.mevcut} boyut={14} etiket="Mevcut yetenek" /></span> : null}
          {r.potansiyel !== null ? <span className="flex items-center gap-2">Potansiyel <Yildizlar deger={r.potansiyel} boyut={14} etiket="Potansiyel" /></span> : null}
        </div>
      ) : null}
      {r.guclu ? <p className="text-sm"><strong className="text-turuncu-acik">Güçlü yanları:</strong> {r.guclu}</p> : null}
      {r.zayif ? <p className="text-sm"><strong className="text-soluk">Geliştirmesi gereken:</strong> {r.zayif}</p> : null}
      {r.rapor ? <p className="whitespace-pre-line text-sm leading-relaxed text-white/85">{r.rapor}</p> : null}
      {Object.keys(r.istatistik).length ? <IstatTablosu mevki={mevki} istat={r.istatistik} /> : null}
      <details className="group">
        <summary className="cursor-pointer text-sm font-bold text-turuncu-acik">Bu üyenin puanlarını gör</summary>
        <div className="mt-4">
          <OzellikSayfasi mevki={mevki} puanlar={r.puanlar} />
        </div>
      </details>
      {silebilir ? (
        <button type="button" onClick={sil} className="self-start text-sm font-bold text-soluk hover:text-white">Raporu sil</button>
      ) : null}
    </article>
  );
}

function BilgiDuzenle({ o, kapat }: { o: { id: string; ad: string; takim: string; mevki: string; ayak: string; dogum_yili: number | null; uyruk: string }; kapat: () => void }) {
  const router = useRouter();
  const [f, setF] = useState({ ...o, dogum: o.dogum_yili ? String(o.dogum_yili) : "" });
  const [hata, setHata] = useState<string | null>(null);
  const alan = "h-11 rounded-lg border border-white/15 bg-yuzey2 px-3 font-semibold";
  return (
    <form
      className="regen-cam mt-6 grid gap-3 rounded-3xl p-5 md:grid-cols-3"
      onSubmit={async (e) => {
        e.preventDefault();
        setHata(null);
        try {
          await oyuncuGuncelle({ data: { id: o.id, ad: f.ad, takim: f.takim, mevki: f.mevki, ayak: f.ayak, dogum_yili: f.dogum ? Number(f.dogum) : null, uyruk: f.uyruk } });
          await router.invalidate();
          kapat();
        } catch (err) {
          setHata(err instanceof Error && !err.message.startsWith("[") ? err.message : "Bilgileri kontrol et.");
        }
      }}
    >
      <label className="flex flex-col gap-1 text-sm font-bold">Ad soyad<input value={f.ad} onChange={(e) => setF({ ...f, ad: e.target.value })} className={alan} /></label>
      <label className="flex flex-col gap-1 text-sm font-bold">Takım<input value={f.takim} onChange={(e) => setF({ ...f, takim: e.target.value })} className={alan} /></label>
      <label className="flex flex-col gap-1 text-sm font-bold">Mevki
        <select value={f.mevki} onChange={(e) => setF({ ...f, mevki: e.target.value })} className={alan}>
          {MEVKILER.map((m) => <option key={m.id} value={m.id}>{m.ad}</option>)}
        </select>
      </label>
      <label className="flex flex-col gap-1 text-sm font-bold">Ayak
        <select value={f.ayak} onChange={(e) => setF({ ...f, ayak: e.target.value })} className={alan}>
          {AYAKLAR.map((a) => <option key={a.id} value={a.id}>{a.ad}</option>)}
        </select>
      </label>
      <label className="flex flex-col gap-1 text-sm font-bold">Doğum yılı<input inputMode="numeric" value={f.dogum} onChange={(e) => setF({ ...f, dogum: e.target.value.replace(/\D/g, "").slice(0, 4) })} className={alan} /></label>
      <label className="flex flex-col gap-1 text-sm font-bold">Uyruk<input value={f.uyruk} onChange={(e) => setF({ ...f, uyruk: e.target.value })} className={alan} /></label>
      <p className="text-xs text-soluk md:col-span-3">Kalecilik ile saha mevkisi arasında geçiş yaparsan, diğer gruba ait puanlar gösterilmez.</p>
      {hata ? <p role="alert" className="font-bold text-turuncu-acik md:col-span-3">{hata}</p> : null}
      <div className="flex gap-3 md:col-span-3">
        <button type="submit" className="min-h-11 rounded-full bg-white px-5 font-extrabold text-zemin">Kaydet</button>
        <button type="button" onClick={kapat} className="min-h-11 rounded-full px-4 font-bold text-soluk">Vazgeç</button>
      </div>
    </form>
  );
}

function OyuncuSayfasi() {
  const v = Route.useLoaderData();
  const { oyuncu: o, raporlar, topluluk, sayilar, genel, mevcut, potansiyel, benimRaporum, girisli, duzenleyebilir, yonetici, uyeId, yazilar, benzerler } = v;
  const router = useRouter();
  const navigate = useNavigate();
  const [duzenle, setDuzenle] = useState(false);
  const [kartBekle, setKartBekle] = useState(false);
  const y = yas(o.dogum_yili);
  const eksen = poligon(topluluk, o.mevki);
  const benimEksen = benimRaporum ? poligon(benimRaporum.puanlar, o.mevki) : undefined;
  const roller = rolUygunlugu(topluluk, o.mevki, 4);
  const istatli = raporlar.find((r) => Object.keys(r.istatistik).length);
  const bilgi = [o.takim, mevkiAdi(o.mevki), y ? `${y} yaş` : null, AYAKLAR.find((a) => a.id === o.ayak)?.ad + " ayak", o.uyruk || null].filter(Boolean).join(" · ");

  const kart = async (bicim: "post" | "story") => {
    setKartBekle(true);
    try {
      await oyuncuKartiIndir(
        {
          ad: o.ad,
          alt: bilgi,
          mevki: o.mevki,
          puanlar: topluluk,
          eksenler: eksen,
          roller,
          genel,
          mevcut,
          potansiyel,
          kaynak: `regen · ${raporlar.length} üyenin puan ortalaması`,
          dosya: `regen-${o.slug}-${bicim}.png`,
        },
        bicim,
      );
    } finally {
      setKartBekle(false);
    }
  };

  return (
    <main className="mx-auto max-w-7xl px-4 pb-24 pt-14 sm:px-6">
      <Link to="/oyuncular" search={{}} className="text-sm font-bold text-soluk hover:text-white">Oyuncu analizi</Link>

      <header className="mt-4 flex flex-wrap items-end gap-6">
        <span className="flex h-20 w-20 items-center justify-center rounded-2xl bg-turuncu/15 text-2xl font-black text-turuncu-acik">{o.mevki}</span>
        <div className="min-w-0 flex-1">
          <h1 className="text-4xl font-black leading-tight md:text-5xl">{o.ad}</h1>
          <p className="mt-1 text-soluk">{bilgi}</p>
        </div>
        <div className="regen-cam flex items-center gap-6 rounded-3xl px-6 py-4">
          <div className="text-center">
            <p className={`text-5xl tabular-nums ${puanSinifi(genel)}`}>{genel === null ? "–" : sayiYaz(genel)}</p>
            <p className="text-xs font-bold text-soluk">ortalama / 20</p>
          </div>
          <div className="flex flex-col gap-1 text-xs font-bold text-soluk">
            <span className="flex items-center justify-between gap-3">Mevcut <Yildizlar deger={mevcut} boyut={16} etiket="Mevcut yetenek ortalaması" /></span>
            <span className="flex items-center justify-between gap-3">Potansiyel <Yildizlar deger={potansiyel} boyut={16} etiket="Potansiyel ortalaması" /></span>
            <span>{raporlar.length} üye puanladı</span>
          </div>
        </div>
      </header>

      <div className="mt-6 flex flex-wrap gap-3">
        {girisli ? (
          <Link to="/puanla/$slug" params={{ slug: o.slug }} className="regen-parlak inline-flex min-h-12 items-center rounded-full px-6 font-extrabold">
            {benimRaporum ? "Puanımı düzenle" : "Bu oyuncuyu puanla"}
          </Link>
        ) : (
          <Link to="/giris" className="regen-parlak inline-flex min-h-12 items-center rounded-full px-6 font-extrabold">Puanlamak için giriş yap</Link>
        )}
        {raporlar.length ? (
          <>
            <button type="button" disabled={kartBekle} onClick={() => kart("post")} className="min-h-12 rounded-full border-2 border-white/25 px-5 font-extrabold hover:border-white/60 disabled:opacity-50">Kartı indir (post)</button>
            <button type="button" disabled={kartBekle} onClick={() => kart("story")} className="min-h-12 rounded-full border-2 border-white/25 px-5 font-extrabold hover:border-white/60 disabled:opacity-50">Story olarak indir</button>
          </>
        ) : null}
        <Link to="/yaz" search={{ oyuncu: o.id }} className="inline-flex min-h-12 items-center rounded-full px-4 font-bold text-turuncu-acik hover:underline">Bu oyuncu hakkında yazı yaz</Link>
        {duzenleyebilir ? (
          <button type="button" onClick={() => setDuzenle((d) => !d)} className="min-h-12 px-3 text-sm font-bold text-soluk hover:text-white">Bilgileri düzenle</button>
        ) : null}
        {yonetici ? (
          <button
            type="button"
            onClick={async () => {
              if (!window.confirm(`${o.ad} ve tüm puanlamaları silinsin mi?`)) return;
              await oyuncuSil({ data: { id: o.id } });
              await navigate({ to: "/oyuncular", search: {} });
            }}
            className="min-h-12 px-3 text-sm font-bold text-soluk hover:text-white"
          >
            Oyuncuyu sil
          </button>
        ) : null}
      </div>
      {duzenle ? <BilgiDuzenle o={o} kapat={() => setDuzenle(false)} /> : null}

      {yazilar.length ? (
        <section aria-labelledby="hakkinda" className="mt-10">
          <h2 id="hakkinda" className="mb-4 text-2xl font-black">Hakkında yazılanlar</h2>
          <ul className="grid gap-3 md:grid-cols-2">
            {yazilar.map((y) => (
              <li key={y.slug}>
                <Link to="/yazilar/$slug" params={{ slug: y.slug }} className="regen-cam flex h-full flex-col gap-1 rounded-2xl p-5 hover:border-white/30">
                  <span className="text-lg font-extrabold">{y.title}</span>
                  <span className="line-clamp-2 text-sm text-soluk">{y.excerpt}</span>
                  <span className="mt-1 text-xs font-bold text-turuncu-acik">{y.author}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {raporlar.length ? (
        <form
          className="mt-8 flex flex-wrap items-center gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            const b = new FormData(e.currentTarget).get("b");
            if (typeof b === "string" && b.trim()) void navigate({ to: "/karsilastir", search: { a: o.slug, b: b.trim() } });
          }}
        >
          <label htmlFor="karsi" className="text-sm font-bold">Başka bir oyuncuyla karşılaştır:</label>
          <input id="karsi" name="b" list="karsi-liste" placeholder="Oyuncu adı" className="h-11 min-w-0 flex-1 rounded-full border border-white/15 bg-yuzey2 px-4 font-semibold sm:max-w-xs" />
          <datalist id="karsi-liste">
            {benzerler.map((b) => <option key={b.slug} value={b.slug}>{b.ad}</option>)}
          </datalist>
          <button type="submit" className="min-h-11 rounded-full border-2 border-white/25 px-5 text-sm font-extrabold hover:border-white/60">Karşılaştır</button>
        </form>
      ) : null}

      {raporlar.length === 0 ? (
        <p className="regen-cam mt-10 rounded-3xl p-8 text-soluk">Bu oyuncu henüz puanlanmadı. İlk scout raporunu sen yaz.</p>
      ) : (
        <>
          <div className="mt-10 grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
            <section aria-labelledby="ozellikler" className="regen-cam rounded-3xl p-5 md:p-6">
              <h2 id="ozellikler" className="mb-1 text-2xl font-black">Özellikler</h2>
              <p className="mb-5 text-sm text-soluk">Topluluğun ortalaması{benimRaporum ? "; sağdaki küçük sayı senin puanın" : ""}.</p>
              <OzellikSayfasi mevki={o.mevki} puanlar={topluluk} ikinci={benimRaporum?.puanlar} sayilar={sayilar} />
            </section>
            <aside className="flex flex-col gap-6">
              <section className="regen-cam flex flex-col items-center rounded-3xl p-5">
                <h2 className="self-start text-lg font-black">Özellik çokgeni</h2>
                <Poligon eksenler={eksen} ikinci={benimEksen} etiket={`${o.ad} özellik çokgeni`} />
                {benimEksen ? <p className="text-xs text-soluk">Turuncu topluluk, kesikli beyaz senin puanın.</p> : null}
              </section>
              <section className="regen-cam rounded-3xl p-5">
                <h2 className="mb-3 text-lg font-black">En uygun roller</h2>
                <RolListesi roller={roller} />
              </section>
            </aside>
          </div>

          {istatli ? (
            <section aria-labelledby="istat" className="mt-10">
              <h2 id="istat" className="mb-1 text-2xl font-black">İstatistikler</h2>
              <p className="mb-4 text-sm text-soluk">
                {istatli.sezon ? `${istatli.sezon} sezonu, ` : ""}{istatli.author} tarafından girildi. Diğer üyelerin girdiği değerler raporlarında.
              </p>
              <IstatTablosu mevki={o.mevki} istat={istatli.istatistik} />
            </section>
          ) : null}

          {benzerler.length ? (
            <section aria-labelledby="benzer" className="mt-12">
              <h2 id="benzer" className="mb-1 text-2xl font-black">Benzer profiller</h2>
              <p className="mb-4 text-sm text-soluk">Güçlü ve zayıf yönlerinin dağılımı en çok benzeyen oyuncular (topluluk puanlarına göre).</p>
              <ul className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
                {benzerler.map((b) => (
                  <li key={b.slug} className="regen-cam flex flex-col gap-2 rounded-2xl p-4">
                    <div className="flex items-center justify-between gap-2">
                      <Link to="/oyuncu/$slug" params={{ slug: b.slug }} className="min-w-0 truncate font-extrabold hover:text-turuncu-acik">{b.ad}</Link>
                      <span className="text-sm font-black text-turuncu-acik">%{b.benzerlik}</span>
                    </div>
                    <p className="truncate text-xs text-soluk">{[b.takim, mevkiAdi(b.mevki)].filter(Boolean).join(" · ")}</p>
                    <Link to="/karsilastir" search={{ a: o.slug, b: b.slug }} className="mt-1 text-sm font-bold text-turuncu-acik hover:underline">Karşılaştır</Link>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          <section aria-labelledby="raporlar" className="mt-12">
            <h2 id="raporlar" className="mb-5 text-2xl font-black">Scout raporları <span className="text-base font-bold text-soluk">{raporlar.length}</span></h2>
            <div className="grid gap-5 md:grid-cols-2">
              {raporlar.map((r) => (
                <RaporKarti
                  key={r.id}
                  r={r}
                  mevki={o.mevki}
                  silebilir={r.user_id === uyeId || yonetici}
                  sil={async () => {
                    if (!window.confirm("Bu rapor silinsin mi?")) return;
                    await raporSil({ data: { id: r.id } });
                    await router.invalidate();
                  }}
                />
              ))}
            </div>
          </section>
        </>
      )}
    </main>
  );
}
