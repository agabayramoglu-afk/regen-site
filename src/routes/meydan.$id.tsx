import { useState } from "react";
import { createFileRoute, Link, notFound, useRouter } from "@tanstack/react-router";

import { meydanCevapla, meydanGetir, meydanKapat, meydanOyla, type MeydanCevap } from "@/lib/regen/api.functions";
import { tarihYaz } from "@/lib/regen/metin";
import { FormaAvatar } from "@/components/regen/profil-ogeler";
import { SayfaBasligi } from "@/components/regen/site";
import { TahtaSvg } from "@/components/regen/tahta-svg";

export const Route = createFileRoute("/meydan/$id")({
  loader: async ({ params }) => {
    const r = await meydanGetir({ data: { id: params.id } });
    if (!r) throw notFound();
    return r;
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? [
          { title: `${loaderData.meydan.baslik} | Meydan okuması | Regen` },
          { name: "description", content: loaderData.meydan.aciklama || "Regen haftalık taktik meydan okuması." },
        ]
      : [],
  }),
  component: Meydan,
});

function hataMetni(err: unknown) {
  const m = err instanceof Error ? err.message : "İşlem yapılamadı.";
  return m.startsWith("[") ? "Bir alan geçersiz." : m;
}

function CevapKarti({
  c,
  sira,
  oyum,
  oylayabilir,
  benim,
  oyla,
}: {
  c: MeydanCevap;
  sira: number;
  oyum: boolean;
  oylayabilir: boolean;
  benim: boolean;
  oyla: () => void;
}) {
  return (
    <article className={`regen-cam flex flex-col overflow-hidden rounded-3xl ${oyum ? "ring-2 ring-turuncu-acik" : ""}`}>
      {c.tahta ? (
        <Link to="/cizim/$id" params={{ id: c.board_id }} className="block border-b border-white/10">
          <span className="pointer-events-none block">
            <TahtaSvg tahta={c.tahta} baslik={c.board_title} />
          </span>
        </Link>
      ) : null}
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex items-center gap-3">
          <FormaAvatar renk={c.renk} no={c.forma_no} isim={c.author} boyut={40} />
          <div className="min-w-0 flex-1">
            {c.author_handle ? (
              <Link to="/uye/$handle" params={{ handle: c.author_handle }} className="font-extrabold hover:text-turuncu-acik">
                {c.author}
              </Link>
            ) : (
              <span className="font-extrabold">{c.author}</span>
            )}
            <p className="text-xs text-soluk">{c.board_title}</p>
          </div>
          {sira === 0 && c.oy > 0 ? <span className="regen-parlak rounded-full px-3 py-1 text-xs font-extrabold">lider</span> : null}
        </div>
        {c.aciklama ? <p className="line-clamp-4 whitespace-pre-line text-sm leading-relaxed text-white/85">{c.aciklama}</p> : null}
        <div className="mt-auto flex items-center justify-between gap-3 pt-1">
          <span className="font-black">
            {c.oy} <span className="text-sm font-bold text-soluk">oy</span>
          </span>
          {benim ? (
            <span className="text-sm font-bold text-soluk">senin çözümün</span>
          ) : oylayabilir ? (
            <button
              type="button"
              onClick={oyla}
              aria-pressed={oyum}
              className={`min-h-11 rounded-full px-5 text-sm font-extrabold ${oyum ? "bg-white text-zemin" : "border-2 border-white/25 hover:border-white/60"}`}
            >
              {oyum ? "Oyun burada" : "Oy ver"}
            </button>
          ) : null}
        </div>
      </div>
    </article>
  );
}

function Meydan() {
  const v = Route.useLoaderData();
  const router = useRouter();
  const { meydan, tahta, cevaplar, oyum, benimCevabim, benimkiler, girisli, yonetici } = v;
  const [secim, setSecim] = useState(benimCevabim?.board_id ?? benimkiler[0]?.id ?? "");
  const [aciklama, setAciklama] = useState(benimCevabim?.aciklama ?? "");
  const [hata, setHata] = useState<string | null>(null);
  const [bekle, setBekle] = useState(false);

  const calistir = async (is: () => Promise<unknown>) => {
    setHata(null);
    setBekle(true);
    try {
      await is();
      await router.invalidate();
    } catch (err) {
      setHata(hataMetni(err));
    } finally {
      setBekle(false);
    }
  };

  return (
    <main className="mx-auto max-w-7xl px-4 pb-24 pt-14 sm:px-6">
      <Link to="/meydan" className="text-sm font-bold text-soluk hover:text-white">
        Tüm meydan okumaları
      </Link>
      <div className="mt-4">
        <SayfaBasligi
          ust={meydan.acik ? `${tarihYaz(meydan.bitis)} tarihine kadar açık` : "kapandı"}
          baslik={meydan.baslik}
          alt={meydan.aciklama || undefined}
        />
      </div>

      <div className="mt-10 grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="regen-cam overflow-hidden rounded-3xl">
          {tahta ? <TahtaSvg tahta={tahta} baslik={`Pozisyon: ${meydan.baslik}`} /> : null}
        </div>
        <aside className="flex flex-col gap-5">
          {meydan.acik ? (
            <section className="regen-kor flex flex-col gap-4 rounded-3xl p-6">
              <h2 className="text-xl font-black">{benimCevabim ? "Çözümünü güncelle" : "Çözümünü gönder"}</h2>
              {girisli ? (
                <>
                  <Link to="/tahta" search={{ meydan: meydan.id }} className="inline-flex min-h-12 items-center justify-center rounded-full bg-white px-5 font-extrabold text-zemin">
                    Bu pozisyonu tahtada aç
                  </Link>
                  {benimkiler.length ? (
                    <form
                      className="flex flex-col gap-3"
                      onSubmit={(e) => {
                        e.preventDefault();
                        void calistir(() => meydanCevapla({ data: { meydanId: meydan.id, boardId: secim, aciklama } }));
                      }}
                    >
                      <p className="text-sm text-white/85">Ya da kayıtlı çizimlerinden birini seç:</p>
                      <label htmlFor="cizim-sec" className="sr-only">Çizim</label>
                      <select id="cizim-sec" value={secim} onChange={(e) => setSecim(e.target.value)} className="h-12 rounded-lg border border-white/20 bg-zemin/60 px-3 font-semibold">
                        {benimkiler.map((b) => (
                          <option key={b.id} value={b.id}>{b.title}</option>
                        ))}
                      </select>
                      <label htmlFor="cevap-not" className="text-sm font-bold">Kısa açıklama</label>
                      <textarea id="cevap-not" value={aciklama} onChange={(e) => setAciklama(e.target.value)} maxLength={600} rows={3} placeholder="Çözümün neden çalışır?" className="rounded-lg border border-white/20 bg-zemin/60 p-3" />
                      <button type="submit" disabled={bekle || !secim} className="min-h-11 rounded-full border-2 border-white px-5 font-extrabold disabled:opacity-50">
                        {benimCevabim ? "Güncelle" : "Gönder"}
                      </button>
                    </form>
                  ) : null}
                </>
              ) : (
                <p className="text-white/90">
                  Katılmak için{" "}
                  <Link to="/giris" className="font-extrabold underline underline-offset-4">giriş yap</Link> ya da{" "}
                  <Link to="/kayit" className="font-extrabold underline underline-offset-4">üye ol</Link>.
                </p>
              )}
            </section>
          ) : (
            <section className="regen-cam rounded-3xl p-6">
              <h2 className="text-xl font-black">Meydan okuması kapandı</h2>
              <p className="mt-2 text-soluk">Sonuçlar aşağıda, en çok oy alan çözüm en üstte.</p>
            </section>
          )}
          {yonetici ? (
            <button
              type="button"
              disabled={bekle}
              onClick={() => void calistir(() => meydanKapat({ data: { id: meydan.id, acik: !meydan.acik } }))}
              className="min-h-11 rounded-full border-2 border-white/25 px-5 text-sm font-extrabold hover:border-white/60"
            >
              {meydan.acik ? "Meydan okumasını kapat" : "Yeniden aç"}
            </button>
          ) : null}
          {hata ? <p role="alert" className="font-bold text-turuncu-acik">{hata}</p> : null}
        </aside>
      </div>

      <section aria-labelledby="cozumler" className="mt-16">
        <div className="mb-6 flex items-baseline gap-3">
          <h2 id="cozumler" className="text-3xl font-black">Çözümler</h2>
          <span className="font-bold text-soluk">{cevaplar.length}</span>
        </div>
        {cevaplar.length === 0 ? (
          <p className="regen-cam rounded-3xl p-8 text-soluk">Henüz çözüm gönderilmedi. İlk sen ol.</p>
        ) : (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {cevaplar.map((c, n) => (
              <CevapKarti
                key={c.id}
                c={c}
                sira={n}
                oyum={oyum === c.id}
                benim={benimCevabim?.id === c.id}
                oylayabilir={girisli && meydan.acik && !bekle}
                oyla={() => void calistir(() => meydanOyla({ data: { meydanId: meydan.id, cevapId: c.id } }))}
              />
            ))}
          </div>
        )}
        {!girisli && cevaplar.length ? <p className="mt-4 text-sm text-soluk">Oy vermek için giriş yapmalısın.</p> : null}
      </section>
    </main>
  );
}
