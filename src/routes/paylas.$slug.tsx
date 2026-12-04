import { useEffect, useMemo, useRef, useState } from "react";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { z } from "zod";

import { yaziGetir } from "@/lib/regen/api.functions";
import { tahtaTemizle, type Tahta } from "@/lib/regen/board";
import { svgResmi } from "@/components/regen/disa-aktar";
import {
  gorselleriHazirla,
  OLCU,
  reelsVideosu,
  slaytCanvas,
  slaytId,
  slaytlariOlustur,
  tekIndir,
  videoDestekli,
  zipIndir,
  type Bicim,
  type HazirGorseller,
  type Slayt,
  type YaziBilgisi,
} from "@/components/regen/paylasim";
import { SayfaBasligi } from "@/components/regen/site";
import { TahtaSvg } from "@/components/regen/tahta-svg";
import { formaCoz } from "@/components/regen/forma-ogeler";

const arama = z.object({ yeni: z.coerce.number().optional() });

export const Route = createFileRoute("/paylas/$slug")({
  validateSearch: (s) => arama.parse(s),
  loader: async ({ params }) => {
    const r = await yaziGetir({ data: { slug: params.slug } });
    if (!r) throw notFound();
    return r;
  },
  head: () => ({ meta: [{ title: "Instagram için hazırla | Regen" }, { name: "robots", content: "noindex" }] }),
  component: Paylas,
});

const BICIMLER: { id: Bicim; ad: string; alt: string }[] = [
  { id: "post", ad: "Post (kaydırmalı)", alt: "1080×1350, 4:5. Instagram'da kaydırmalı gönderi olarak paylaş." },
  { id: "reels", ad: "Reels / Story", alt: "1080×1920, 9:16. Sayfaları tek tek story'ye koy ya da hazır videoyu Reels olarak paylaş." },
];

const TUR_ADI: Record<Slayt["tur"], string> = { kapak: "Kapak", metin: "Metin", alinti: "Alıntı", cizim: "Taktik çizim", son: "Kapanış" };

function Paylas() {
  const { yazi, benim, yonetici } = Route.useLoaderData();
  const { yeni } = Route.useSearch();
  const tahta: Tahta | null = useMemo(() => {
    try {
      return yazi.board_data ? tahtaTemizle(JSON.parse(yazi.board_data)) : null;
    } catch {
      return null;
    }
  }, [yazi.board_data]);
  const bilgi: YaziBilgisi = useMemo(
    () => ({ baslik: yazi.title, konu: yazi.topic_title, yazar: yazi.author, handle: yazi.author_handle, govde: yazi.body, cizimVar: !!tahta }),
    [yazi, tahta],
  );

  const [bicim, setBicim] = useState<Bicim>("post");
  const [setler, setSetler] = useState<Record<Bicim, Slayt[] | null>>({ post: null, reels: null });
  const slaytlar = setler[bicim] ?? [];
  const [onizleme, setOnizleme] = useState<string[]>([]);
  const [mesgul, setMesgul] = useState<string | null>(null);
  const [ilerleme, setIlerleme] = useState(0);
  const [hata, setHata] = useState<string | null>(null);
  const cizimRef = useRef<HTMLDivElement>(null);
  const hazirRef = useRef<HazirGorseller | undefined>(undefined);
  const cizimImgRef = useRef<HTMLImageElement | null>(null);

  // Biçim ilk açıldığında sayfaları yazıdan oluştur.
  useEffect(() => {
    if (!setler[bicim]) {
      const liste = slaytlariOlustur(bilgi, bicim);
      // Forma yazısında kapak, formanın görseliyle başlar.
      const fg = formaCoz(yazi.forma)?.gorsel;
      if (fg && liste[0]) liste[0] = { ...liste[0], gorsel: `/gorsel/${fg}` };
      setSetler((s) => ({ ...s, [bicim]: liste }));
    }
  }, [bicim, setler, bilgi]);

  const hazirla = async (liste: Slayt[]) => {
    if (tahta && !cizimImgRef.current) {
      const svg = cizimRef.current?.querySelector("svg");
      if (svg) cizimImgRef.current = (await svgResmi(svg, 1800)).img;
    }
    hazirRef.current = await gorselleriHazirla(liste, cizimImgRef.current, hazirRef.current);
    return hazirRef.current;
  };

  const canvaslar = async (liste: Slayt[]) => {
    const hg = await hazirla(liste);
    return liste.map((s, i) => slaytCanvas(s, i, liste, bicim, bilgi, hg));
  };

  // Önizlemeleri değişiklikten kısa süre sonra yeniden çiz.
  useEffect(() => {
    if (!slaytlar.length) return;
    let iptal = false;
    const zaman = setTimeout(async () => {
      try {
        const c = await canvaslar(slaytlar);
        if (!iptal) setOnizleme(c.map((x) => x.toDataURL("image/jpeg", 0.78)));
      } catch (err) {
        if (!iptal) setHata(err instanceof Error ? err.message : "Önizleme hazırlanamadı.");
      }
    }, 250);
    return () => {
      iptal = true;
      clearTimeout(zaman);
    };
    // canvaslar her çizimde yeni oluşturulur; bağımlılık slaytlar ve biçim yeterli
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slaytlar, bicim]);

  if (!benim && !yonetici) {
    return (
      <main className="mx-auto max-w-3xl px-4 pb-24 pt-14 sm:px-6">
        <SayfaBasligi baslik="Instagram için hazırla" alt="Bu araç yalnızca yazının sahibine açık." />
      </main>
    );
  }

  const guncelle = (fn: (l: Slayt[]) => Slayt[]) => setSetler((s) => ({ ...s, [bicim]: fn(s[bicim] ?? []) }));
  const alanDegis = (id: string, alan: "baslik" | "metin", deger: string) =>
    guncelle((l) => l.map((s) => (s.id === id ? { ...s, [alan]: deger } : s)));
  const tasi = (i: number, yon: -1 | 1) =>
    guncelle((l) => {
      const j = i + yon;
      if (j < 0 || j >= l.length) return l;
      const k = [...l];
      [k[i], k[j]] = [k[j], k[i]];
      return k;
    });
  const sil = (id: string) => guncelle((l) => l.filter((s) => s.id !== id));
  const sayfaEkle = (i: number) => guncelle((l) => [...l.slice(0, i + 1), { id: slaytId(), tur: "metin", baslik: "", metin: "" }, ...l.slice(i + 1)]);
  const gorselSec = (id: string, dosya: File | undefined) => {
    if (!dosya) return;
    if (!dosya.type.startsWith("image/")) {
      setHata("Lütfen bir görsel dosyası seç.");
      return;
    }
    const url = URL.createObjectURL(dosya);
    guncelle((l) => l.map((s) => (s.id === id ? { ...s, gorsel: url } : s)));
  };
  const gorselKaldir = (id: string) => guncelle((l) => l.map((s) => (s.id === id ? { ...s, gorsel: undefined } : s)));
  const bastanOlustur = () => {
    if (window.confirm("Bu biçimdeki düzenlemelerin silinip sayfalar yazıdan yeniden oluşturulsun mu?")) {
      setSetler((s) => ({ ...s, [bicim]: slaytlariOlustur(bilgi, bicim) }));
    }
  };

  const onEk = `regen-${bicim}-${yazi.slug.slice(0, 40)}`;
  const calis = async (etiket: string, is: () => Promise<unknown>) => {
    setHata(null);
    setMesgul(etiket);
    try {
      await is();
    } catch (err) {
      setHata(err instanceof Error ? err.message : "İşlem tamamlanamadı.");
    } finally {
      setMesgul(null);
      setIlerleme(0);
    }
  };

  const { w, h } = OLCU[bicim];

  return (
    <main className="mx-auto max-w-7xl px-4 pb-24 pt-14 sm:px-6">
      {yeni ? (
        <div role="status" className="regen-kor mb-10 flex flex-wrap items-center gap-4 rounded-3xl p-6">
          <div className="min-w-0 flex-1">
            <p className="text-xl font-black">Yazın gönderildi.</p>
            <p className="text-white/85">
              {yazi.status === "yayinda" ? "Yazın yayında." : "Regen onayladığında yayına girecek."} Bu arada yazını Instagram için hazırlayabilirsin.
            </p>
          </div>
          <Link to="/yazilar/$slug" params={{ slug: yazi.slug }} className="inline-flex min-h-11 items-center rounded-full bg-white px-5 font-extrabold text-zemin">
            Yazıyı gör
          </Link>
        </div>
      ) : null}

      <SayfaBasligi
        ust="yazından paylaşım"
        baslik="Instagram için hazırla"
        alt="Yazın sayfalara bölündü. Metni düzenle, sayfalara görsel ekle, sırayı değiştir ve indir."
      />
      <p className="mt-4 text-soluk">
        Yazı:{" "}
        <Link to="/yazilar/$slug" params={{ slug: yazi.slug }} className="font-bold text-yazi hover:text-turuncu-acik">
          {yazi.title}
        </Link>
      </p>

      <div role="tablist" aria-label="Biçim" className="mt-10 grid gap-3 sm:grid-cols-2">
        {BICIMLER.map((b) => (
          <button
            key={b.id}
            type="button"
            role="tab"
            aria-selected={bicim === b.id}
            onClick={() => setBicim(b.id)}
            className={`flex flex-col gap-1 rounded-3xl border-2 p-5 text-left ${bicim === b.id ? "border-turuncu bg-turuncu/15" : "border-white/15 hover:border-white/40"}`}
          >
            <span className="text-lg font-black">{b.ad}</span>
            <span className="text-sm text-soluk">{b.alt}</span>
          </button>
        ))}
      </div>

      <div className="sticky top-16 z-20 mt-6 flex flex-wrap items-center gap-3 rounded-2xl bg-zemin/90 py-3 backdrop-blur">
        <button
          type="button"
          disabled={!!mesgul || !slaytlar.length}
          onClick={() => calis("ZIP hazırlanıyor", async () => zipIndir(await canvaslar(slaytlar), onEk))}
          className="regen-parlak min-h-12 rounded-full px-6 font-extrabold disabled:opacity-50"
        >
          Tüm sayfaları indir ({slaytlar.length})
        </button>
        {bicim === "reels" && videoDestekli() ? (
          <button
            type="button"
            disabled={!!mesgul || !slaytlar.length}
            onClick={() => calis("Video kaydediliyor", async () => reelsVideosu(await canvaslar(slaytlar), `regen-reels-${yazi.slug.slice(0, 40)}`, setIlerleme))}
            className="min-h-12 rounded-full border-2 border-white px-6 font-extrabold disabled:opacity-50"
          >
            Reels videosu indir
          </button>
        ) : null}
        <button type="button" onClick={bastanOlustur} disabled={!!mesgul} className="min-h-12 rounded-full px-4 font-bold text-soluk hover:text-white">
          Yazıdan yeniden oluştur
        </button>
        {mesgul ? (
          <span role="status" className="text-sm font-bold">
            {mesgul}
            {ilerleme > 0 ? ` (%${Math.round(ilerleme * 100)}). Sekmeyi açık tut.` : ""}
          </span>
        ) : null}
        {hata ? <span role="alert" className="text-sm font-bold text-turuncu-acik">{hata}</span> : null}
      </div>
      {bicim === "reels" ? (
        <p className="mt-2 text-sm text-soluk">Video her sayfayı yaklaşık 3 saniye gösterir; kayıt videonun süresi kadar sürer. Müziği Instagram'da ekleyebilirsin.</p>
      ) : (
        <p className="mt-2 text-sm text-soluk">Instagram kaydırmalı gönderide en fazla 20 sayfa kabul eder.</p>
      )}

      <ol className="mt-8 flex flex-col gap-6">
        {slaytlar.map((s, i) => (
          <li key={s.id} className="regen-cam grid gap-5 rounded-3xl p-4 md:grid-cols-[260px_minmax(0,1fr)] md:p-5">
            <div className="flex flex-col gap-2">
              {onizleme[i] ? (
                <img src={onizleme[i]} width={w} height={h} alt={`${i + 1}. sayfa önizlemesi`} className="w-full rounded-2xl border border-white/10" />
              ) : (
                <div className="w-full animate-pulse rounded-2xl bg-white/5" style={{ aspectRatio: `${w} / ${h}` }} />
              )}
              <button
                type="button"
                disabled={!!mesgul}
                onClick={() =>
                  calis("Sayfa hazırlanıyor", async () => {
                    const hg = await hazirla(slaytlar);
                    await tekIndir(slaytCanvas(s, i, slaytlar, bicim, bilgi, hg), `${onEk}-${String(i + 1).padStart(2, "0")}.png`);
                  })
                }
                className="min-h-10 rounded-full border border-white/20 text-sm font-bold hover:border-white/50"
              >
                Bu sayfayı indir
              </button>
            </div>
            <div className="flex min-w-0 flex-col gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-extrabold text-turuncu-acik">
                  {i + 1}. sayfa · {TUR_ADI[s.tur]}
                </span>
                <span className="ml-auto flex gap-1">
                  <button type="button" onClick={() => tasi(i, -1)} disabled={i === 0} aria-label="Yukarı taşı" className="h-10 w-10 rounded-full border border-white/15 font-black disabled:opacity-30">↑</button>
                  <button type="button" onClick={() => tasi(i, 1)} disabled={i === slaytlar.length - 1} aria-label="Aşağı taşı" className="h-10 w-10 rounded-full border border-white/15 font-black disabled:opacity-30">↓</button>
                  <button type="button" onClick={() => sil(s.id)} aria-label="Sayfayı sil" className="h-10 rounded-full border border-white/15 px-3 text-sm font-bold hover:border-turuncu-acik">Sil</button>
                </span>
              </div>
              {s.tur === "kapak" || s.tur === "metin" || s.tur === "son" || s.tur === "cizim" ? (
                <>
                  <label htmlFor={`b-${s.id}`} className="text-sm font-bold">
                    {s.tur === "kapak" ? "Kapak başlığı" : s.tur === "cizim" ? "Çizim etiketi" : "Başlık (isteğe bağlı)"}
                  </label>
                  <input id={`b-${s.id}`} value={s.baslik} onChange={(e) => alanDegis(s.id, "baslik", e.target.value)} maxLength={140} className="h-12 rounded-lg border border-white/15 bg-yuzey2 px-4 font-semibold" />
                </>
              ) : null}
              {s.tur !== "kapak" ? (
                <>
                  <label htmlFor={`m-${s.id}`} className="text-sm font-bold">
                    {s.tur === "alinti" ? "Alıntı" : s.tur === "son" ? "Alt yazı" : "Metin"}
                  </label>
                  <textarea id={`m-${s.id}`} value={s.metin} onChange={(e) => alanDegis(s.id, "metin", e.target.value)} rows={s.tur === "metin" ? 6 : 3} maxLength={900} className="rounded-lg border border-white/15 bg-yuzey2 p-4 leading-relaxed" />
                  <span className="text-xs text-soluk">{s.metin.length} karakter. Uzun metinde yazı otomatik küçülür; okunaklı kalması için sayfayı bölebilirsin.</span>
                </>
              ) : null}
              {s.tur !== "cizim" && s.tur !== "son" ? (
                <div className="flex flex-wrap items-center gap-3">
                  <label className="inline-flex min-h-11 cursor-pointer items-center rounded-full border-2 border-dashed border-turuncu-acik px-4 text-sm font-extrabold hover:bg-turuncu/15">
                    {s.gorsel ? "Görseli değiştir" : s.tur === "kapak" ? "Kapak görseli ekle" : "Görsel ekle"}
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      className="sr-only"
                      onChange={(e) => {
                        gorselSec(s.id, e.target.files?.[0]);
                        e.target.value = "";
                      }}
                    />
                  </label>
                  {s.gorsel ? (
                    <button type="button" onClick={() => gorselKaldir(s.id)} className="text-sm font-bold text-soluk hover:text-white">
                      Görseli kaldır
                    </button>
                  ) : null}
                </div>
              ) : null}
              <button type="button" onClick={() => sayfaEkle(i)} className="self-start text-sm font-bold text-turuncu-acik hover:underline">
                + Altına yeni sayfa ekle
              </button>
            </div>
          </li>
        ))}
      </ol>
      <p className="mt-6 text-sm text-soluk">Eklediğin görseller yalnızca bu tarayıcıda kullanılır, siteye yüklenmez. Gerçek kişi fotoğrafı kullanıyorsan paylaşma hakkın olduğundan emin ol.</p>

      {tahta ? (
        <div ref={cizimRef} aria-hidden="true" className="hidden">
          <TahtaSvg tahta={tahta} baslik="" />
        </div>
      ) : null}
    </main>
  );
}
