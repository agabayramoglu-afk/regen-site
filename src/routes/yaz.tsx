import { useEffect, useRef, useState } from "react";
import type { PointerEvent as RPointerEvent } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";

import { tahtaGetir, yaziGonder, yazmaVerisi } from "@/lib/regen/api.functions";
import { geometri, type Tahta } from "@/lib/regen/board";
import { RENK, TahtaSvg } from "@/components/regen/tahta-svg";
import { SayfaBasligi, YaziGovdesi } from "@/components/regen/site";

export const Route = createFileRoute("/yaz")({
  validateSearch: (s: Record<string, unknown>): { konu?: string; cizim?: string; oyuncu?: string } => ({
    konu: typeof s.konu === "string" && s.konu ? s.konu : undefined,
    cizim: typeof s.cizim === "string" && s.cizim ? s.cizim : undefined,
    oyuncu: typeof s.oyuncu === "string" && s.oyuncu ? s.oyuncu : undefined,
  }),
  loader: () => yazmaVerisi(),
  head: () => ({ meta: [{ title: "Yazı yaz | Regen" }] }),
  component: Yaz,
});

function Yaz() {
  const veri = Route.useLoaderData();
  const search = Route.useSearch();
  const navigate = useNavigate();
  const [baslik, setBaslik] = useState("");
  const oyuncuEtiketi = (o: { ad: string; takim: string }) => (o.takim ? `${o.ad} (${o.takim})` : o.ad);
  const baslangicOyuncu = veri.oyuncular.find((o) => o.id === search.oyuncu);
  const [konu, setKonu] = useState(
    search.konu ??
      (baslangicOyuncu ? veri.konular.find((k) => k.id === "kat-oyuncu")?.id : undefined) ??
      veri.konular.find((k) => k.kind === "konu")?.id ??
      veri.konular[0]?.id ??
      "",
  );
  const [oyuncuMetni, setOyuncuMetni] = useState(baslangicOyuncu ? oyuncuEtiketi(baslangicOyuncu) : "");
  const secilenOyuncu = veri.oyuncular.find((o) => oyuncuEtiketi(o) === oyuncuMetni.trim()) ?? null;
  const [kararAcik, setKararAcik] = useState(false);
  const [kararSoru, setKararSoru] = useState("Top sende. Nereye oynarsın?");
  const [kararSure, setKararSure] = useState<2 | 3 | 5>(3);
  const [kararAciklama, setKararAciklama] = useState("");
  const [kararCevap, setKararCevap] = useState<[number, number] | null>(null);
  const [cizimVerisi, setCizimVerisi] = useState<Tahta | null>(null);
  const onizlemeRef = useRef<SVGSVGElement | null>(null);
  const [govde, setGovde] = useState("");
  const [cizim, setCizim] = useState<string>(search.cizim ?? "");
  const [onizleme, setOnizleme] = useState(false);
  const [hata, setHata] = useState<string | null>(null);
  const [gonderiliyor, setGonderiliyor] = useState(false);

  useEffect(() => {
    setKararCevap(null);
    if (!cizim) {
      setCizimVerisi(null);
      return;
    }
    let iptal = false;
    tahtaGetir({ data: { id: cizim } })
      .then((r) => !iptal && setCizimVerisi(r?.tahta ?? null))
      .catch(() => !iptal && setCizimVerisi(null));
    return () => {
      iptal = true;
    };
  }, [cizim]);

  const cevapSec = (e: RPointerEvent<SVGSVGElement>) => {
    const svg = onizlemeRef.current;
    if (!svg || !cizimVerisi) return;
    const pt = svg.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const m = svg.getScreenCTM();
    if (!m) return;
    const p = pt.matrixTransform(m.inverse());
    const [x, y] = geometri(cizimVerisi).ters(p.x, p.y);
    setKararCevap([Math.round(x * 10) / 10, Math.round(y * 10) / 10]);
  };

  if (!veri.girisli) {
    return (
      <main className="mx-auto max-w-3xl px-4 pb-24 pt-14 sm:px-6">
        <SayfaBasligi ust="kalemini al" baslik="Yazı yaz" alt="Yazı göndermek için önce giriş yapmalısın." />
        <div className="mt-8 flex flex-wrap gap-3">
          <Link to="/giris" className="rounded-lg bg-white px-5 py-3 font-extrabold text-zemin">Giriş</Link>
          <Link to="/kayit" className="regen-parlak rounded-full px-5 py-3 font-extrabold text-white">Üye ol</Link>
        </div>
      </main>
    );
  }

  const gonder = async (e: { preventDefault: () => void }) => {
    e.preventDefault();
    setHata(null);
    setGonderiliyor(true);
    try {
      if (oyuncuMetni.trim() && !secilenOyuncu) throw new Error("Oyuncuyu listeden seç ya da alanı boş bırak.");
      const r = await yaziGonder({
        data: {
          title: baslik,
          topicId: konu,
          body: govde,
          boardId: cizim || null,
          oyuncuId: secilenOyuncu?.id ?? null,
          karar: cizim && kararAcik ? { soru: kararSoru, sure: kararSure, cevap: kararCevap, aciklama: kararAciklama } : null,
        },
      });
      await navigate({ to: "/paylas/$slug", params: { slug: r.slug }, search: { yeni: 1 } });
    } catch (err) {
      setHata(err instanceof Error ? err.message : "Yazı gönderilemedi.");
      setGonderiliyor(false);
    }
  };

  const karakter = govde.trim().length;

  return (
    <main className="mx-auto max-w-3xl px-4 pb-24 pt-14 sm:px-6">
      <SayfaBasligi
        ust="kalemini al"
        baslik="Yazı yaz"
        alt="Yazın önce Regen'e gider; onaylanınca yayına girer. Ara başlık için satırı ## ile, alıntı için > ile başlat."
      />

      <form onSubmit={gonder} className="mt-10 flex flex-col gap-6">
        <div className="flex flex-col gap-2">
          <label htmlFor="konu" className="font-bold">Konu</label>
          <select id="konu" value={konu} onChange={(e) => setKonu(e.target.value)} className="h-12 rounded-lg border border-white/15 bg-yuzey2 text-yazi px-3 font-semibold">
            {veri.konular.map((k) => (
              <option key={k.id} value={k.id}>
                {k.kind === "konu" ? `Haftanın konusu: ${k.title}` : k.title}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="baslik" className="font-bold">Başlık</label>
          <input id="baslik" value={baslik} maxLength={110} onChange={(e) => setBaslik(e.target.value)} className="h-12 rounded-lg border border-white/15 bg-yuzey2 text-yazi px-4 text-lg font-bold" />
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="cizim" className="font-bold">Çizim ekle</label>
          <select id="cizim" value={cizim} onChange={(e) => setCizim(e.target.value)} className="h-12 rounded-lg border border-white/15 bg-yuzey2 text-yazi px-3 font-semibold">
            <option value="">Çizim yok</option>
            {veri.tahtalar.map((t) => (
              <option key={t.id} value={t.id}>
                {t.kind === "dizilis" ? "Diziliş" : "Taktik"}: {t.title}
              </option>
            ))}
          </select>
          <p className="text-sm text-soluk">
            Önce <Link to="/dizilis" className="font-bold underline decoration-turuncu decoration-2 underline-offset-4">diziliş kurucuda</Link> ya da{" "}
            <Link to="/tahta" className="font-bold underline decoration-turuncu decoration-2 underline-offset-4">taktik tahtada</Link> çizip kaydet; burada listelenir.
          </p>
        </div>

        {cizim ? (
          <div className="regen-cam flex flex-col gap-4 rounded-2xl p-5">
            <label className="flex items-start gap-3">
              <input type="checkbox" checked={kararAcik} onChange={(e) => setKararAcik(e.target.checked)} className="mt-1 h-5 w-5 accent-[#F94B02]" />
              <span>
                <span className="block font-extrabold">Okura karar anı sor</span>
                <span className="block text-sm text-soluk">
                  Çizim okura birkaç saniye gösterilir, sonra oyuncular kaybolur ve okur topu nereye oynayacağına dokunur. Sonunda herkesin seçimini, senin kararını ve karar hızını görür.
                </span>
              </span>
            </label>
            {kararAcik ? (
              <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_160px]">
                <label className="flex flex-col gap-1.5 text-sm font-bold">
                  Soru
                  <input value={kararSoru} onChange={(e) => setKararSoru(e.target.value)} maxLength={140} className="h-11 rounded-lg border border-white/15 bg-yuzey2 px-3 font-semibold" />
                </label>
                <label className="flex flex-col gap-1.5 text-sm font-bold">
                  Görme süresi
                  <select value={kararSure} onChange={(e) => setKararSure(Number(e.target.value) as 2 | 3 | 5)} className="h-11 rounded-lg border border-white/15 bg-yuzey2 px-3 font-semibold">
                    <option value={2}>2 saniye (zor)</option>
                    <option value={3}>3 saniye</option>
                    <option value={5}>5 saniye (kolay)</option>
                  </select>
                </label>
                <div className="flex flex-col gap-1.5 md:col-span-2">
                  <p className="text-sm font-bold">Senin kararın: sahada topun gideceği yere dokun {kararCevap ? <span className="text-turuncu-acik">(seçildi)</span> : <span className="font-normal text-soluk">(isteğe bağlı)</span>}</p>
                  {cizimVerisi ? (
                    <div className="overflow-hidden rounded-xl ring-1 ring-white/10">
                      <TahtaSvg
                        tahta={cizimVerisi}
                        svgRef={onizlemeRef}
                        onSahaDown={cevapSec}
                        imlec="crosshair"
                        baslik="Karar anı için kendi cevabını seç"
                        cocuklar={(g) => {
                          if (!kararCevap) return null;
                          const [x, y] = g.P(kararCevap[0], kararCevap[1]);
                          return <circle cx={x} cy={y} r={22} fill="none" stroke={RENK.turuncu} strokeWidth={6} />;
                        }}
                      />
                    </div>
                  ) : (
                    <p className="text-sm text-soluk">Çizim yükleniyor.</p>
                  )}
                </div>
                <label className="flex flex-col gap-1.5 text-sm font-bold md:col-span-2">
                  Kararını açıkla (okur cevapladıktan sonra görünür)
                  <textarea value={kararAciklama} onChange={(e) => setKararAciklama(e.target.value)} maxLength={400} rows={2} placeholder="Örn. Sağ bek içe kat ettiği an kanat boş kalıyor; topu oraya, koşunun önüne oynarım." className="rounded-lg border border-white/15 bg-yuzey2 p-3" />
                </label>
              </div>
            ) : null}
          </div>
        ) : null}

        <div className="flex flex-col gap-2">
          <label htmlFor="oyuncu" className="font-bold">Yazı bir oyuncu hakkında mı? <span className="font-normal text-soluk">(isteğe bağlı)</span></label>
          <input
            id="oyuncu"
            list="oyuncu-listesi"
            value={oyuncuMetni}
            onChange={(e) => setOyuncuMetni(e.target.value)}
            placeholder="Oyuncu adı yaz ve listeden seç"
            className="h-12 rounded-lg border border-white/15 bg-yuzey2 px-4 font-semibold text-yazi"
          />
          <datalist id="oyuncu-listesi">
            {veri.oyuncular.map((o) => (
              <option key={o.id} value={oyuncuEtiketi(o)} />
            ))}
          </datalist>
          <p className="text-sm text-soluk">
            {secilenOyuncu
              ? "Yazının sonunda oyuncunun puan kartı görünür; yazın oyuncu sayfasında da listelenir."
              : oyuncuMetni.trim()
                ? "Listede yok. Önce Oyuncular sayfasından ekleyebilirsin."
                : "Seçersen yazının sonunda oyuncunun puan kartı görünür."}
          </p>
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex items-end justify-between gap-3">
            <label htmlFor="govde" className="font-bold">Yazı</label>
            <button type="button" onClick={() => setOnizleme((o) => !o)} className="min-h-10 text-sm font-bold underline decoration-turuncu decoration-2 underline-offset-4">
              {onizleme ? "Düzenle" : "Önizle"}
            </button>
          </div>
          {onizleme ? (
            <div className="min-h-80 rounded-xl bg-yuzey p-6">
              <YaziGovdesi govde={govde || "Henüz bir şey yazmadın."} />
            </div>
          ) : (
            <textarea
              id="govde"
              value={govde}
              onChange={(e) => setGovde(e.target.value)}
              rows={18}
              maxLength={30000}
              className="rounded-xl border border-white/15 bg-yuzey2 text-yazi p-5 text-lg leading-relaxed"
            />
          )}
          <p className={`text-sm ${karakter < 200 ? "text-soluk" : "font-bold text-yazi"}`}>
            {karakter < 200 ? `En az 200 karakter: ${karakter}/200` : `${karakter} karakter`}
          </p>
        </div>

        {hata ? <p role="alert" className="font-bold text-turuncu-acik">{hata}</p> : null}

        <button
          type="submit"
          disabled={gonderiliyor}
          className="self-start regen-parlak rounded-full px-7 py-4 text-lg font-extrabold text-white transition-transform active:translate-y-px disabled:opacity-60"
        >
          {gonderiliyor ? "Gönderiliyor" : "Onaya gönder"}
        </button>
      </form>
    </main>
  );
}
