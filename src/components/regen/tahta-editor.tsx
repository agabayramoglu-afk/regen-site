// Etkileşimli diziliş kurucu ve taktik tahta.
import { Link } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { PointerEvent as RPointerEvent, ReactNode } from "react";

import {
  bosTahta,
  DIZILIS_ADLARI,
  dizilisDegistir,
  sablonUygula,
  oyuncuDegistir,
  oyuncuTarafi,
  egriHesapla,
  kareGoster,
  kareYaz,
  MAKS_KARE,
  type Katmanlar,
  geometri,
  yeniId,
  type Gorunum,
  type Isaret,
  type IsaretTur,
  type Tahta,
  type TahtaTur,
} from "@/lib/regen/board";
import { kompaktlik, RENK, TahtaSvg } from "./tahta-svg";
import { dikeyIndir, dosyaAdi, gorselYukle, yatayIndir } from "./disa-aktar";
import { useKareOynatici } from "./kare-oynatici";
import { TakimSecici } from "./takim-secici";
import { YedekKulubesi } from "./yedek-kulubesi";
import type { TakimSablonu } from "@/lib/regen/takimlar";
import { alanHakimiyeti, ofsaytCizgisi, pasAcilari } from "@/lib/regen/analiz";
import { HAZIR_KLASORLER } from "@/lib/regen/profil";

type Arac = "sec" | IsaretTur | "sil";

const ARACLAR: { arac: Arac; ad: string; ipucu: string; sadeceTaktik?: boolean; sadeceSaha?: boolean }[] = [
  { arac: "sec", ad: "Taşı", ipucu: "Oyuncuları, topu ve çizimleri sürükleyerek taşı. Okun ortasındaki beyaz noktayı çekerek eğrinin yönünü ve kıvrımını ayarla." },
  { arac: "pas", ad: "Pas", ipucu: "Pasın başladığı yerden bittiği yere sürükle. Ortadaki beyaz noktayı çekerek eğriyi istediğin yöne kıvır; çizgiye yaklaştırırsan düzleşir." },
  { arac: "kosu", ad: "Topsuz koşu", ipucu: "Koşunun başlangıcından hedefine sürükle. Ortadaki beyaz noktayla eğrinin yönünü ve kıvrımını ayarla." },
  { arac: "surme", ad: "Top sürme", ipucu: "Sürmenin başlangıcından hedefine sürükle." },
  { arac: "rakip", ad: "Rakip hareketi", ipucu: "Rakibin pres ya da kayma yönünü sürükleyerek çiz.", sadeceTaktik: true },
  { arac: "cember", ad: "Bizim oyuncu", ipucu: "Öne çıkarmak istediğin oyuncuya dokun." },
  { arac: "rakip_cember", ad: "Rakip oyuncu", ipucu: "Göstermek istediğin rakibe dokun.", sadeceTaktik: true },
  { arac: "soru", ad: "Kararsızlık", ipucu: "Rakibin kararsız kaldığı yere dokun.", sadeceTaktik: true },
  { arac: "alan", ad: "Alan", ipucu: "Kontrol ettiğin ya da boş kalan alanı köşeden köşeye sürükle." },
  { arac: "etiket", ad: "Etiket", ipucu: "Metni yaz, sonra sahada yerine dokun." },
  { arac: "boya", ad: "Bölge boya", ipucu: "Basılı tutup boya: oyuncunun ya da takımın en çok bulunduğu bölgeler (ısı haritası)." },
  { arac: "olcu", ad: "Ölç", ipucu: "İki nokta arasında sürükle; mesafe metre olarak yazılır.", sadeceSaha: true },
  { arac: "sil", ad: "Sil", ipucu: "Silmek istediğin çizime dokun." },
];

function AracOrnegi({ arac }: { arac: Arac }) {
  const c = arac === "rakip" || arac === "rakip_cember" ? "#FFFFFF" : RENK.turuncu;
  let ic: ReactNode = null;
  if (arac === "pas" || arac === "kosu" || arac === "rakip")
    ic = (
      <>
        <path d="M4 18 Q 16 6 28 12" fill="none" stroke={c} strokeWidth={3} strokeDasharray={arac === "pas" ? undefined : "5 4"} strokeLinecap="round" />
        <path d="M22 8 L 28 12 L 21 15" fill="none" stroke={c} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
      </>
    );
  else if (arac === "surme")
    ic = <path d="M3 14 q 3 -5 6 0 t 6 0 t 6 0 l 6 0 M23 10 L 28 14 L 23 18" fill="none" stroke={c} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" />;
  else if (arac === "cember" || arac === "rakip_cember")
    ic = <circle cx={16} cy={13} r={9} fill="none" stroke={c} strokeWidth={2.6} strokeDasharray="4 3" />;
  else if (arac === "soru")
    ic = <text x={16} y={20} textAnchor="middle" fontFamily="Montserrat, sans-serif" fontWeight={900} fontSize={20} fill={RENK.tebesir} stroke={RENK.murekkep} strokeWidth={1.6} paintOrder="stroke">?</text>;
  else if (arac === "alan")
    ic = <rect x={5} y={5} width={22} height={16} rx={4} fill={RENK.turuncu} fillOpacity={0.25} stroke={RENK.turuncu} strokeWidth={2} strokeDasharray="4 3" />;
  else if (arac === "etiket")
    ic = <rect x={4} y={7} width={24} height={12} rx={3} fill={RENK.turuncu} />;
  else if (arac === "boya")
    ic = <ellipse cx={16} cy={13} rx={11} ry={8} fill={RENK.turuncu} fillOpacity={0.55} />;
  else if (arac === "olcu")
    ic = <path d="M4 13 L 28 13 M4 8 L 4 18 M28 8 L 28 18" stroke="#FFFFFF" strokeWidth={2.4} strokeDasharray="0" strokeLinecap="round" />;
  else if (arac === "sil")
    ic = <path d="M9 7 L 23 21 M23 7 L 9 21" stroke="#FFFFFF" strokeWidth={3} strokeLinecap="round" />;
  else
    ic = <path d="M10 5 L 10 22 L 14 18 L 17 24 L 20 23 L 17 17 L 22 17 Z" fill="#FFFFFF" />;
  return (
    <svg width={32} height={26} viewBox="0 0 32 26" aria-hidden="true">
      {ic}
    </svg>
  );
}

const TIKLAMA: Arac[] = ["cember", "rakip_cember", "soru", "etiket"];
const SURUKLEME: Arac[] = ["pas", "kosu", "surme", "rakip", "alan", "olcu"];

type KaydetSonuc = { id: string };

export function TahtaEditor({
  tur,
  baslangic,
  baslangicBaslik,
  baslangicId,
  baslangicKlasor,
  baslangicNotlar,
  baslangicSabit,
  baslangicAcik,
  kaydetEtiketi,
  kaydedildiMesaji,
  girisli,
  kaydet,
}: {
  tur: TahtaTur;
  baslangic?: Tahta | null;
  baslangicBaslik?: string;
  baslangicId?: string | null;
  baslangicKlasor?: string;
  baslangicNotlar?: string;
  baslangicSabit?: boolean;
  baslangicAcik?: boolean;
  kaydetEtiketi?: string;
  kaydedildiMesaji?: string;
  girisli: boolean;
  kaydet: (girdi: {
    id: string | null;
    title: string;
    data: Tahta;
    isPublic: boolean;
    klasor: string;
    notlar: string;
    sabit: boolean;
  }) => Promise<KaydetSonuc>;
}) {
  const taslakAnahtari = `regen-tahta-${tur}`;
  const [tam, setTam] = useState<Tahta>(() => baslangic ?? bosTahta(tur));
  const [aktifKare, setAktifKare] = useState(0);
  const kareSayisi = 1 + (tam.kareler?.length ?? 0);
  const aktif = Math.min(aktifKare, kareSayisi - 1);
  const tahta = useMemo(() => kareGoster(tam, aktif), [tam, aktif]);
  const setTahta = useCallback(
    (x: Tahta | ((t: Tahta) => Tahta)) => setTam((t) => kareYaz(t, aktif, typeof x === "function" ? x(kareGoster(t, aktif)) : x)),
    [aktif],
  );
  const oynatici = useKareOynatici(tam);
  const [gecmis, setGecmis] = useState<Tahta[]>([]);
  const [arac, setArac] = useState<Arac>("sec");
  const [secili, setSecili] = useState<string | null>(null);
  const [taslak, setTaslak] = useState<Isaret | null>(null);
  const [etiketMetni, setEtiketMetni] = useState("Arada boş");
  const [baslik, setBaslik] = useState(baslangicBaslik ?? "");
  const [herkeseAcik, setHerkeseAcik] = useState(baslangicAcik ?? true);
  const [klasor, setKlasor] = useState(baslangicKlasor ?? (tur === "dizilis" ? HAZIR_KLASORLER[0] : ""));
  const [notlar, setNotlar] = useState(baslangicNotlar ?? "");
  const [sabit, setSabit] = useState(baslangicSabit ?? false);
  const [kayitId, setKayitId] = useState<string | null>(baslangicId ?? null);
  const [durum, setDurum] = useState<{ tur: "ok" | "hata"; metin: string } | null>(null);
  const [kaydediliyor, setKaydediliyor] = useState(false);
  const [yukleniyor, setYukleniyor] = useState(false);
  const [disaAktariliyor, setDisaAktariliyor] = useState(false);
  const [islemHatasi, setIslemHatasi] = useState<string | null>(null);
  const geo = geometri(tahta);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const surukle = useRef<{ tur: "oyuncu" | "top" | "isaret" | "egri"; id: string; son?: [number, number] } | null>(null);
  const [seciliIsaret, setSeciliIsaret] = useState<string | null>(null);
  const yuklendi = useRef(false);

  // Giriş yapmadan çalışan kaybolmasın: taslak tarayıcıda saklanır.
  useEffect(() => {
    if (baslangic) {
      yuklendi.current = true;
      return;
    }
    try {
      const s = window.localStorage.getItem(taslakAnahtari);
      if (s) {
        const t = JSON.parse(s) as Tahta;
        if (t && t.v === 1 && Array.isArray(t.oyuncular)) setTam(t);
      }
    } catch {
      /* taslak yok */
    }
    yuklendi.current = true;
  }, [baslangic, taslakAnahtari]);

  useEffect(() => {
    if (!yuklendi.current) return;
    try {
      window.localStorage.setItem(taslakAnahtari, JSON.stringify(tam));
    } catch {
      /* depolama kapalı */
    }
  }, [tam, taslakAnahtari]);

  const degistir = useCallback(
    (f: (t: Tahta) => Tahta) => {
      setGecmis((g) => [...g.slice(-40), tam]);
      setTahta(f);
    },
    [tam, setTahta],
  );

  const noktaAl = (e: { clientX: number; clientY: number }): [number, number] => {
    const svg = svgRef.current;
    if (!svg) return [0, 0];
    const pt = svg.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const m = svg.getScreenCTM();
    if (!m) return [0, 0];
    const p = pt.matrixTransform(m.inverse());
    const [x, y] = geo.ters(p.x, p.y);
    return [Math.round(x * 10) / 10, Math.round(y * 10) / 10];
  };

  const yakinOyuncu = (x: number, y: number) => {
    let en: { x: number; y: number } | null = null;
    let d = 3.2;
    for (const o of tahta.oyuncular) {
      const dd = Math.hypot(o.x - x, o.y - y);
      if (dd < d) {
        d = dd;
        en = o;
      }
    }
    return en;
  };

  const sahaDown = (e: RPointerEvent<SVGSVGElement>) => {
    if (surukle.current) return;
    const [x, y] = noktaAl(e);
    if (arac === "sec") {
      setSecili(null);
      return;
    }
    if (TIKLAMA.includes(arac)) {
      const yakin = arac === "cember" || arac === "rakip_cember" ? yakinOyuncu(x, y) : null;
      const p: [number, number] = yakin ? [yakin.x, yakin.y] : [x, y];
      const m: Isaret = { id: yeniId(), tur: arac as IsaretTur, p: [p] };
      if (arac === "etiket") m.metin = etiketMetni.trim().slice(0, 28) || "Not";
      degistir((t) => ({ ...t, isaretler: [...t.isaretler, m] }));
      return;
    }
    if (arac === "boya") {
      svgRef.current?.setPointerCapture(e.pointerId);
      setTaslak({ id: yeniId(), tur: "boya", p: [[x, y]] });
      return;
    }
    if (SURUKLEME.includes(arac)) {
      svgRef.current?.setPointerCapture(e.pointerId);
      setTaslak({ id: yeniId(), tur: arac as IsaretTur, p: [[x, y], [x, y]] });
    }
  };

  const oyuncuDown = (id: string, e: RPointerEvent<SVGGElement>) => {
    if (arac !== "sec") return;
    e.stopPropagation();
    svgRef.current?.setPointerCapture(e.pointerId);
    surukle.current = { tur: "oyuncu", id };
    setSecili(id);
    setGecmis((g) => [...g.slice(-40), tam]);
  };

  const topDown = (e: RPointerEvent<SVGGElement>) => {
    if (arac !== "sec") return;
    e.stopPropagation();
    svgRef.current?.setPointerCapture(e.pointerId);
    surukle.current = { tur: "top", id: "top" };
    setGecmis((g) => [...g.slice(-40), tam]);
  };

  const isaretDown = (id: string, e: RPointerEvent<SVGGElement>) => {
    if (arac === "sil") {
      e.stopPropagation();
      degistir((t) => ({ ...t, isaretler: t.isaretler.filter((m) => m.id !== id) }));
      return;
    }
    if (arac !== "sec") return;
    e.stopPropagation();
    svgRef.current?.setPointerCapture(e.pointerId);
    surukle.current = { tur: "isaret", id, son: noktaAl(e) };
    setSecili(null);
    setGecmis((g) => [...g.slice(-40), tam]);
  };

  const tutamakDown = (id: string, e: RPointerEvent<SVGGElement>) => {
    e.stopPropagation();
    svgRef.current?.setPointerCapture(e.pointerId);
    surukle.current = { tur: "egri", id };
    setSeciliIsaret(id);
    setGecmis((g) => [...g.slice(-40), tam]);
  };

  const hareket = (e: RPointerEvent<SVGSVGElement>) => {
    const s = surukle.current;
    if (s) {
      const [x, y] = noktaAl(e);
      if (s.tur === "egri") {
        setTahta((t) => ({
          ...t,
          isaretler: t.isaretler.map((m) =>
            m.id === s.id && m.p.length >= 2 ? { ...m, e: egriHesapla(m.p[0], m.p[m.p.length - 1], [x, y]) } : m,
          ),
        }));
        return;
      }
      const cx = Math.min(geo.en + 2, Math.max(-2, x));
      const cy = Math.min(geo.boy + 2, Math.max(-2, y));
      if (s.tur === "isaret") {
        const [sx, sy] = s.son ?? [x, y];
        const dx = x - sx;
        const dy = y - sy;
        s.son = [x, y];
        setTahta((t) => ({
          ...t,
          isaretler: t.isaretler.map((m) =>
            m.id === s.id ? { ...m, p: m.p.map(([px, py]) => [px + dx, py + dy] as [number, number]) } : m,
          ),
        }));
        return;
      }
      if (s.tur === "top") setTahta((t) => ({ ...t, top: { x: cx, y: cy } }));
      else setTahta((t) => ({ ...t, oyuncular: t.oyuncular.map((o) => (o.id === s.id ? { ...o, x: cx, y: cy } : o)) }));
      return;
    }
    if (taslak) {
      const [x, y] = noktaAl(e);
      if (taslak.tur === "boya") {
        const son = taslak.p[taslak.p.length - 1];
        if (Math.hypot(son[0] - x, son[1] - y) < 0.8 || taslak.p.length >= 400) return;
        setTaslak({ ...taslak, p: [...taslak.p, [x, y]] });
        return;
      }
      setTaslak({ ...taslak, p: [taslak.p[0], [x, y]] });
    }
  };

  const birak = () => {
    if (surukle.current) {
      surukle.current = null;
      return;
    }
    if (taslak && taslak.tur === "boya") {
      const m: Isaret = taslak.p.length > 1 ? taslak : { ...taslak, p: [taslak.p[0], [taslak.p[0][0] + 0.2, taslak.p[0][1]]] };
      degistir((t) => ({ ...t, isaretler: [...t.isaretler, m] }));
      setTaslak(null);
      return;
    }
    if (taslak) {
      const [a, b] = taslak.p;
      const uzunluk = Math.hypot(a[0] - b[0], a[1] - b[1]);
      if (uzunluk > 2) {
        const m = taslak;
        degistir((t) => ({ ...t, isaretler: [...t.isaretler, m] }));
      }
      setTaslak(null);
    }
  };

  const geriAl = () => {
    if (gecmis.length === 0) return;
    setTam(gecmis[gecmis.length - 1]);
    setGecmis(gecmis.slice(0, -1));
  };

  // Ctrl+Z (Mac'te Cmd+Z) ile geri al. Yazı alanlarında tarayıcının kendi geri alması çalışır.
  const geriAlRef = useRef(geriAl);
  useEffect(() => {
    geriAlRef.current = geriAl;
  });
  useEffect(() => {
    const tus = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || e.shiftKey || e.altKey || e.key.toLowerCase() !== "z") return;
      const hedef = e.target as HTMLElement | null;
      if (hedef && (hedef.tagName === "INPUT" || hedef.tagName === "TEXTAREA" || hedef.isContentEditable)) return;
      e.preventDefault();
      geriAlRef.current();
    };
    window.addEventListener("keydown", tus);
    return () => window.removeEventListener("keydown", tus);
  }, []);

  const seciliOyuncu = tahta.oyuncular.find((o) => o.id === secili) ?? null;

  const oyuncuGuncelle = (alan: "no" | "ad" | "not", deger: string) => {
    if (!secili) return;
    const sinir = alan === "no" ? 3 : alan === "ad" ? 24 : 140;
    setTahta((t) => ({
      ...t,
      oyuncular: t.oyuncular.map((o) => (o.id === secili ? { ...o, [alan]: deger.slice(0, sinir) } : o)),
    }));
  };

  const sifirla = () => {
    degistir(() => bosTahta(tur));
    setSecili(null);
  };

  const kareEkle = () => {
    if (kareSayisi >= MAKS_KARE) return;
    setGecmis((g) => [...g.slice(-40), tam]);
    const yeni = { oyuncular: tahta.oyuncular, top: tahta.top, isaretler: [] };
    setTam((t) => {
      const liste = [...(t.kareler ?? [])];
      liste.splice(aktif, 0, yeni);
      return { ...t, kareler: liste };
    });
    setAktifKare(aktif + 1);
    setArac("sec");
  };

  const kareSil = () => {
    if (kareSayisi <= 1) return;
    setGecmis((g) => [...g.slice(-40), tam]);
    setTam((t) => {
      const liste = [...(t.kareler ?? [])];
      if (aktif === 0) {
        const [ilk, ...kalan] = liste;
        return { ...t, ...ilk, kareler: kalan.length ? kalan : undefined };
      }
      liste.splice(aktif - 1, 1);
      return { ...t, kareler: liste.length ? liste : undefined };
    });
    setAktifKare(Math.max(0, aktif - 1));
  };

  const otoBaslik = useRef<{ biz?: string; rakip?: string; metin: string }>({ metin: "" });
  const takimSec = (sablon: TakimSablonu, taraf: "biz" | "rakip") => {
    degistir((t) => sablonUygula(t, sablon, taraf));
    setSecili(null);
    const o = otoBaslik.current;
    o[taraf] = sablon.ad;
    const yeni = [o.biz, o.rakip].filter(Boolean).join(" - ");
    // Başlık boşsa ya da daha önce otomatik doldurulduysa takım adlarıyla güncelle.
    setBaslik((b) => (!b.trim() || b === o.metin ? yeni : b));
    o.metin = yeni;
  };

  // Oyuncu değişikliği: sahadan seçilen oyuncu ile kulübedeki yedek yer değiştirir.
  const [degisimUyari, setDegisimUyari] = useState<"biz" | "rakip" | null>(null);
  const yedekSec = (taraf: "biz" | "rakip", sira: number) => {
    const o = seciliOyuncu;
    if (!o || oyuncuTarafi(o) !== taraf) {
      setDegisimUyari(taraf);
      return;
    }
    setDegisimUyari(null);
    setGecmis((g) => [...g.slice(-40), tam]);
    setTam((t) => oyuncuDegistir(t, o.id, sira));
  };
  const kulube = (taraf: "biz" | "rakip") => {
    const liste = tam.yedekler?.[taraf] ?? [];
    if (!liste.length) return null;
    const hazir = seciliOyuncu && oyuncuTarafi(seciliOyuncu) === taraf;
    return (
      <div className="mt-1">
      <YedekKulubesi
        yedekler={liste}
        taraf={taraf}
        onSec={(i) => yedekSec(taraf, i)}
        ipucu={
          hazir
            ? `${seciliOyuncu?.ad || "Seçili oyuncu"} yerine girecek yedeğe dokun.`
            : degisimUyari === taraf
              ? "Önce sahada değiştireceğin oyuncuya dokun, sonra yedeğe."
              : "Sahadan bir oyuncuya, sonra yedeğe dokun: yer değiştirsinler."
        }
      />
      </div>
    );
  };

  const katmanDegis = (k: keyof Katmanlar) =>
    degistir((t) => {
      const yeni = { ...(t.katmanlar ?? {}), [k]: !t.katmanlar?.[k] };
      if (!yeni[k]) delete yeni[k];
      return { ...t, katmanlar: Object.keys(yeni).length ? yeni : undefined };
    });

  const ofsayt = geo.metrik && tahta.katmanlar?.ofsayt ? ofsaytCizgisi(tahta) : null;
  const pasBilgi = geo.metrik && tahta.katmanlar?.pas ? pasAcilari(tahta) : null;
  const alanBilgi = geo.metrik && tahta.katmanlar?.alan ? alanHakimiyeti(tahta) : null;

  const gorselIndir = async (dikey: boolean) => {
    const svg = svgRef.current;
    if (!svg) return;
    setDisaAktariliyor(true);
    setIslemHatasi(null);
    try {
      if (dikey) {
        await dikeyIndir(svg, {
          baslik: baslik || (tur === "dizilis" ? `Diziliş ${tahta.dizilis}` : "Taktik çizim"),
          ust: tur === "dizilis" ? "diziliş" : tahta.arkaplan ? "maç analizi" : "taktik tahta",
          ad: dosyaAdi("story", baslik),
        });
      } else {
        await yatayIndir(svg, dosyaAdi(tur, baslik));
      }
    } catch (err) {
      setIslemHatasi(err instanceof Error ? err.message : "Görsel hazırlanamadı.");
    } finally {
      setDisaAktariliyor(false);
    }
  };

  const gorunumSec = (g: Gorunum) => degistir((t) => ({ ...t, gorunum: g }));

  const goruntuSec = async (dosya: File | undefined) => {
    if (!dosya) return;
    setIslemHatasi(null);
    setYukleniyor(true);
    try {
      const r = await gorselYukle(dosya, "cizim");
      degistir((t) => ({
        ...t,
        arkaplan: { id: r.id, en: r.en, boy: r.boy },
        gorunum: "tam",
        oyuncular: [],
        top: null,
        isaretler: [],
      }));
      setSecili(null);
      setArac("pas");
    } catch (err) {
      setIslemHatasi(err instanceof Error ? err.message : "Görsel yüklenemedi.");
    } finally {
      setYukleniyor(false);
    }
  };

  const sahayaDon = () => {
    const bos = bosTahta(tur);
    degistir((t) => ({ ...bos, gorunum: t.gorunum === "dikey" || t.gorunum === "yarim" ? t.gorunum : "tam", arkaplan: null }));
  };

  const kompBiz = geo.metrik ? kompaktlik(tahta.oyuncular, "biz") : null;
  const kompRakip = geo.metrik ? kompaktlik(tahta.oyuncular, "rakip") : null;
  const metreYaz = (n: number) => `${n.toFixed(1).replace(".", ",")} m`;

  const kaydetTikla = async () => {
    setDurum(null);
    if (!baslik.trim()) {
      setDurum({ tur: "hata", metin: "Çizime kısa bir isim ver." });
      return;
    }
    setKaydediliyor(true);
    try {
      const r = await kaydet({
        id: kayitId,
        title: baslik.trim(),
        data: tam,
        isPublic: herkeseAcik,
        klasor: klasor.trim(),
        notlar: notlar.trim(),
        sabit,
      });
      setKayitId(r.id);
      setDurum({ tur: "ok", metin: kaydedildiMesaji ?? "Kaydedildi." });
    } catch (err) {
      setDurum({ tur: "hata", metin: err instanceof Error ? err.message : "Kaydedilemedi." });
    } finally {
      setKaydediliyor(false);
    }
  };

  const gorunurAraclar = ARACLAR.filter((a) => (tur === "taktik" || !a.sadeceTaktik) && (geo.metrik || !a.sadeceSaha));
  const aktifIpucu = ARACLAR.find((a) => a.arac === arac)?.ipucu;

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div className="min-w-0">
        <div className="mb-3 flex flex-wrap gap-2" role="toolbar" aria-label="Çizim araçları">
          {gorunurAraclar.map((a) => (
            <button
              key={a.arac}
              type="button"
              onClick={() => setArac(a.arac)}
              aria-pressed={arac === a.arac}
              className={`flex min-h-11 items-center gap-1.5 rounded-lg border-2 px-2.5 text-sm font-bold transition-transform active:translate-y-px ${
                arac === a.arac ? "border-white bg-white text-zemin" : "border-white/15 bg-yuzey text-yazi hover:border-white/60"
              }`}
            >
              <span className="rounded-md bg-zemin/80 px-0.5">
                <AracOrnegi arac={a.arac} />
              </span>
              {a.ad}
            </button>
          ))}
        </div>
        <p className="mb-3 min-h-6 text-sm text-soluk" aria-live="polite">
          {aktifIpucu}
        </p>
        {arac === "etiket" ? (
          <div className="mb-3 flex max-w-sm flex-col gap-1">
            <label htmlFor="etiket-metni" className="text-sm font-bold">Etiket metni</label>
            <input
              id="etiket-metni"
              value={etiketMetni}
              maxLength={28}
              onChange={(e) => setEtiketMetni(e.target.value)}
              className="h-11 rounded-lg border border-white/15 bg-yuzey2 text-yazi px-3 font-semibold"
            />
          </div>
        ) : null}
        <div className="overflow-hidden rounded-3xl ring-1 ring-white/10 shadow-[0_30px_80px_-30px_rgba(249,75,2,0.45)]">
          <TahtaSvg
            tahta={oynatici.gorunen ?? tahta}
            svgRef={svgRef}
            secili={oynatici.oynuyor ? null : secili}
            taslak={taslak}
            onSahaDown={oynatici.oynuyor ? undefined : sahaDown}
            onMove={hareket}
            onUp={birak}
            onOyuncuDown={oynatici.oynuyor ? undefined : oyuncuDown}
            onTopDown={tahta.top && !oynatici.oynuyor ? topDown : undefined}
            onIsaretDown={oynatici.oynuyor ? undefined : isaretDown}
            tutamaklar={!oynatici.oynuyor && (arac === "sec" || arac === "pas" || arac === "kosu" || arac === "rakip")}
            seciliIsaret={seciliIsaret}
            onTutamakDown={tutamakDown}
            imlec={arac === "sec" ? "grab" : arac === "sil" ? "pointer" : "crosshair"}
          />
        </div>
        {tur === "taktik" ? (
          <div className="mt-3 flex flex-wrap items-center gap-2 rounded-2xl bg-yuzey p-2" role="group" aria-label="Hareketli taktik kareleri">
            <span className="px-2 text-sm font-extrabold">Kareler</span>
            {Array.from({ length: kareSayisi }, (_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => {
                  oynatici.durdur();
                  setAktifKare(i);
                  setSecili(null);
                }}
                aria-pressed={aktif === i && !oynatici.oynuyor}
                aria-label={`${i + 1}. kare`}
                className={`h-10 min-w-10 rounded-lg px-2 text-sm font-black ${
                  oynatici.oynuyor && oynatici.kare === i
                    ? "bg-turuncu text-white"
                    : aktif === i && !oynatici.oynuyor
                      ? "bg-white text-zemin"
                      : "border border-white/20 hover:border-white/60"
                }`}
              >
                {i + 1}
              </button>
            ))}
            {kareSayisi < MAKS_KARE ? (
              <button type="button" onClick={kareEkle} className="h-10 rounded-lg border border-dashed border-turuncu-acik px-3 text-sm font-extrabold hover:bg-turuncu/15">
                + Kare
              </button>
            ) : null}
            {kareSayisi > 1 ? (
              <>
                <button type="button" onClick={kareSil} className="h-10 rounded-lg px-3 text-sm font-bold text-soluk hover:text-white">
                  Kareyi sil
                </button>
                <button
                  type="button"
                  onClick={oynatici.oynuyor ? oynatici.durdur : oynatici.oynat}
                  className="regen-parlak ml-auto h-10 rounded-full px-5 text-sm font-extrabold"
                >
                  {oynatici.oynuyor ? "Durdur" : "Oynat"}
                </button>
              </>
            ) : (
              <span className="text-xs text-soluk">Hareketi adım adım göstermek için kare ekle, oyuncuları yeni yerlerine taşı ve oynat.</span>
            )}
          </div>
        ) : null}
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" onClick={geriAl} disabled={gecmis.length === 0} className="min-h-11 rounded-lg border-2 border-white/25 px-4 text-sm font-bold disabled:opacity-40">
            Geri al <span className="ml-1 text-xs font-semibold opacity-60">Ctrl+Z</span>
          </button>
          <button
            type="button"
            onClick={() => degistir((t) => ({ ...t, isaretler: [] }))}
            className="min-h-11 rounded-lg border-2 border-white/25 px-4 text-sm font-bold"
          >
            Çizimleri temizle
          </button>
          <button type="button" onClick={sifirla} className="min-h-11 rounded-lg border-2 border-white/25 px-4 text-sm font-bold">
            Baştan başla
          </button>
          <button type="button" onClick={() => gorselIndir(false)} disabled={disaAktariliyor} className="min-h-11 rounded-lg border-2 border-white/25 px-4 text-sm font-bold disabled:opacity-50">
            Görsel indir
          </button>
          <button type="button" onClick={() => gorselIndir(true)} disabled={disaAktariliyor} className="regen-parlak min-h-11 rounded-lg px-4 text-sm font-extrabold disabled:opacity-50">
            Reels / Story (9:16)
          </button>
        </div>
        {islemHatasi ? <p role="alert" className="mt-3 text-sm font-bold text-turuncu-acik">{islemHatasi}</p> : null}
      </div>

      <aside className="flex flex-col gap-5">
        <section className="regen-cam rounded-3xl p-5">
          <h2 className="mb-3 text-lg font-black">Zemin</h2>
          {tahta.arkaplan ? (
            <div className="flex flex-col gap-3">
              <p className="text-sm leading-relaxed text-soluk">Maç görüntüsü üzerinde çiziyorsun. Ok, çember, alan, etiket ve bölge boyama kullanılabilir.</p>
              <button type="button" onClick={sahayaDon} className="min-h-11 rounded-full border-2 border-white/25 px-4 text-sm font-extrabold hover:border-white/60">
                Sahaya dön
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              <div role="group" aria-label="Saha görünümü" className="flex flex-wrap gap-2">
                {([
                  ["tam", "Tam saha"],
                  ["yarim", "Yarım saha"],
                  ["dikey", "Dikey"],
                ] as [Gorunum, string][]).map(([g, ad]) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => gorunumSec(g)}
                    aria-pressed={(tahta.gorunum ?? "tam") === g}
                    className={`min-h-11 rounded-full border-2 px-3.5 text-sm font-extrabold ${
                      (tahta.gorunum ?? "tam") === g ? "border-white bg-white text-zemin" : "border-white/15 hover:border-white/60"
                    }`}
                  >
                    {ad}
                  </button>
                ))}
              </div>
              {tur === "taktik" ? (
                girisli ? (
                  <label className={`flex min-h-11 cursor-pointer items-center justify-center rounded-full border-2 border-dashed border-turuncu-acik px-4 text-sm font-extrabold ${yukleniyor ? "opacity-60" : "hover:bg-turuncu/15"}`}>
                    {yukleniyor ? "Görüntü yükleniyor" : "Maç görüntüsü üzerine çiz"}
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      className="sr-only"
                      disabled={yukleniyor}
                      onChange={(e) => {
                        void goruntuSec(e.target.files?.[0]);
                        e.target.value = "";
                      }}
                    />
                  </label>
                ) : (
                  <p className="text-sm text-soluk">Maç görüntüsü üzerine çizmek için giriş yap.</p>
                )
              ) : null}
            </div>
          )}
        </section>

        {tahta.arkaplan ? null : (
        <section className="regen-cam rounded-3xl p-5">
          <h2 className="mb-3 text-lg font-black">{tur === "dizilis" ? "Diziliş" : "Bizim diziliş"}</h2>
          <TakimSecici etiket={tur === "dizilis" ? "Takım şablonu" : "Bizim takım (turuncu)"} taraf="biz" onSec={(t) => takimSec(t, "biz")} />
          <div className="flex flex-wrap gap-2">
            {DIZILIS_ADLARI.map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => degistir((t) => dizilisDegistir(t, d, "biz"))}
                aria-pressed={tahta.dizilis === d}
                className={`min-h-11 rounded-full border-2 px-3.5 text-sm font-extrabold ${
                  tahta.dizilis === d ? "border-turuncu bg-turuncu text-white" : "border-white/15 hover:border-white/60"
                }`}
              >
                {d}
              </button>
            ))}
          </div>
          {kulube("biz")}
          {tur === "taktik" ? (
            <>
              <h3 className="mb-3 mt-5 text-base font-black">Rakip diziliş</h3>
              <TakimSecici etiket="Rakip takım (siyah)" taraf="rakip" onSec={(t) => takimSec(t, "rakip")} />
              <div className="flex flex-wrap gap-2">
                {DIZILIS_ADLARI.map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => degistir((t) => dizilisDegistir(t, d, "rakip"))}
                    aria-pressed={tahta.rakipDizilis === d}
                    className={`min-h-11 rounded-full border-2 px-3.5 text-sm font-extrabold ${
                      tahta.rakipDizilis === d ? "border-white bg-white text-zemin" : "border-white/15 hover:border-white/60"
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>
              {kulube("rakip")}
            </>
          ) : null}
        </section>
        )}

        {geo.metrik && tahta.oyuncular.length ? (
          <section className="regen-cam rounded-3xl p-5">
            <h2 className="mb-1 text-lg font-black">Akıllı katmanlar</h2>
            <p className="mb-3 text-xs text-soluk">Oyuncuları taşıdıkça kendiliğinden güncellenir.</p>
            <div className="flex flex-col gap-2">
              {([
                ["ofsayt", "Ofsayt çizgisi", ofsayt ? (ofsayt.ofsaytta.length ? `${ofsayt.ofsaytta.length} oyuncumuz ofsaytta` : "Kimse ofsaytta değil") : tahta.katmanlar?.ofsayt ? "En az iki rakip gerekli" : "Sondan ikinci rakibe göre çizilir"],
                ["pas", "Pas açıları", pasBilgi ? `${pasBilgi.acikSayisi} açık, ${pasBilgi.hatlar.length - pasBilgi.acikSayisi} kapalı pas` : tahta.katmanlar?.pas ? "Topu bir oyuncumuzun yanına koy" : "Top kimdeyse ondan herkese pas yolları"],
                ["alan", "Alan hakimiyeti", alanBilgi ? `Biz %${alanBilgi.bizYuzde}, rakip %${100 - alanBilgi.bizYuzde}` : "Sahanın her noktası en yakın oyuncuya"],
              ] as [keyof Katmanlar, string, string][]).map(([k, ad, alt]) => (
                <button
                  key={k}
                  type="button"
                  role="switch"
                  aria-checked={!!tahta.katmanlar?.[k]}
                  onClick={() => katmanDegis(k)}
                  className={`flex items-center gap-3 rounded-xl border p-3 text-left ${tahta.katmanlar?.[k] ? "border-turuncu bg-turuncu/10" : "border-white/10 hover:border-white/30"}`}
                >
                  <span aria-hidden="true" className={`relative h-6 w-10 shrink-0 rounded-full transition-colors ${tahta.katmanlar?.[k] ? "bg-turuncu" : "bg-white/20"}`}>
                    <span className={`absolute top-1 h-4 w-4 rounded-full bg-white transition-all ${tahta.katmanlar?.[k] ? "left-5" : "left-1"}`} />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-extrabold">{ad}</span>
                    <span className="block text-xs text-soluk">{alt}</span>
                  </span>
                </button>
              ))}
            </div>
          </section>
        ) : null}

        {kompBiz || kompRakip ? (
          <section className="regen-cam rounded-3xl p-5">
            <h2 className="mb-1 text-lg font-black">Kompaktlık</h2>
            <p className="mb-3 text-xs text-soluk">Kaleciler hariç saha oyuncularının kapladığı alan; oyuncuları taşıdıkça değişir.</p>
            <dl className="grid grid-cols-[auto_1fr_1fr] gap-x-3 gap-y-1.5 text-sm">
              <span />
              <dt className="font-extrabold text-turuncu-acik">Biz</dt>
              <dt className="font-extrabold">Rakip</dt>
              <span className="text-soluk">Boy</span>
              <dd className="font-bold">{kompBiz ? metreYaz(kompBiz.boy) : "-"}</dd>
              <dd className="font-bold">{kompRakip ? metreYaz(kompRakip.boy) : "-"}</dd>
              <span className="text-soluk">En</span>
              <dd className="font-bold">{kompBiz ? metreYaz(kompBiz.en) : "-"}</dd>
              <dd className="font-bold">{kompRakip ? metreYaz(kompRakip.en) : "-"}</dd>
              <span className="text-soluk">Alan</span>
              <dd className="font-bold">{kompBiz ? `${Math.round(kompBiz.alan).toLocaleString("tr-TR")} m²` : "-"}</dd>
              <dd className="font-bold">{kompRakip ? `${Math.round(kompRakip.alan).toLocaleString("tr-TR")} m²` : "-"}</dd>
            </dl>
          </section>
        ) : null}

        <section className="regen-cam rounded-3xl p-5">
          <h2 className="mb-1 text-lg font-black">Oyuncu</h2>
          {seciliOyuncu ? (
            <div className="flex flex-col gap-3">
              <p className="text-sm text-soluk">
                {seciliOyuncu.takim === "rakip" || seciliOyuncu.takim === "rakip_kaleci" ? "Rakip" : "Bizim"} oyuncu seçili.
              </p>
              <div className="flex gap-3">
                <div className="flex w-20 flex-col gap-1">
                  <label htmlFor="oyuncu-no" className="text-sm font-bold">Numara</label>
                  <input id="oyuncu-no" value={seciliOyuncu.no} onChange={(e) => oyuncuGuncelle("no", e.target.value)} className="h-11 rounded-lg border border-white/15 bg-yuzey2 text-yazi px-3 font-bold" />
                </div>
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <label htmlFor="oyuncu-ad" className="text-sm font-bold">İsim</label>
                  <input id="oyuncu-ad" value={seciliOyuncu.ad} placeholder="Örn. Kaptan" onChange={(e) => oyuncuGuncelle("ad", e.target.value)} className="h-11 rounded-lg border border-white/15 bg-yuzey2 text-yazi px-3 font-semibold" />
                </div>
              </div>
              <div className="flex flex-col gap-1">
                <label htmlFor="oyuncu-not" className="text-sm font-bold">Oyuncu notu</label>
                <textarea
                  id="oyuncu-not"
                  value={seciliOyuncu.not ?? ""}
                  maxLength={140}
                  rows={2}
                  placeholder="Örn. Topu alınca içe kat ediyor, bek bindiriyor."
                  onChange={(e) => oyuncuGuncelle("not", e.target.value)}
                  className="rounded-lg border border-white/15 bg-yuzey2 p-3 text-sm text-yazi"
                />
                <p className="text-xs text-soluk">Notu olan oyuncunun üstünde turuncu bir "i" görünür.</p>
              </div>
              {tam.yedekler?.[oyuncuTarafi(seciliOyuncu)]?.length ? (
                <YedekKulubesi
                  yedekler={tam.yedekler[oyuncuTarafi(seciliOyuncu)] ?? []}
                  taraf={oyuncuTarafi(seciliOyuncu)}
                  baslik="Oyuncu değişikliği"
                  ipucu={`Yedeğe dokun, ${seciliOyuncu.ad || "bu oyuncu"} kulübeye geçsin.`}
                  onSec={(i) => yedekSec(oyuncuTarafi(seciliOyuncu), i)}
                />
              ) : null}
            </div>
          ) : (
            <p className="text-sm leading-relaxed text-soluk">Taşı aracı seçiliyken bir oyuncuya dokun; numarasını ve ismini buradan yaz.</p>
          )}
        </section>

        <section className="regen-cam rounded-3xl p-5">
          <h2 className="mb-3 text-lg font-black">Kaydet ve paylaş</h2>
          {girisli ? (
            <div className="flex flex-col gap-3">
              <div className="flex flex-col gap-1">
                <label htmlFor="tahta-baslik" className="text-sm font-bold">Çizimin adı</label>
                <input id="tahta-baslik" value={baslik} maxLength={80} placeholder="Örn. Sol kanatta üçgen" onChange={(e) => setBaslik(e.target.value)} className="h-11 rounded-lg border border-white/15 bg-yuzey2 text-yazi px-3 font-semibold" />
              </div>
              <div className="flex flex-col gap-1">
                <label htmlFor="tahta-klasor" className="text-sm font-bold">Taktik odasındaki klasör</label>
                <input
                  id="tahta-klasor"
                  list="tahta-klasorler"
                  value={klasor}
                  maxLength={40}
                  placeholder="Seç ya da yeni klasör adı yaz"
                  onChange={(e) => setKlasor(e.target.value)}
                  className="h-11 rounded-lg border border-white/15 bg-yuzey2 px-3 font-semibold text-yazi"
                />
                <datalist id="tahta-klasorler">
                  {HAZIR_KLASORLER.map((k) => (
                    <option key={k} value={k} />
                  ))}
                </datalist>
              </div>
              <div className="flex flex-col gap-1">
                <label htmlFor="tahta-notlar" className="text-sm font-bold">Notlar</label>
                <textarea
                  id="tahta-notlar"
                  value={notlar}
                  maxLength={2000}
                  rows={3}
                  placeholder="Bu planın amacı, ne zaman kullanılır, dikkat edilecekler..."
                  onChange={(e) => setNotlar(e.target.value)}
                  className="rounded-lg border border-white/15 bg-yuzey2 p-3 text-sm text-yazi"
                />
              </div>
              <label className="flex min-h-11 items-center gap-2 text-sm font-semibold">
                <input type="checkbox" checked={herkeseAcik} onChange={(e) => setHerkeseAcik(e.target.checked)} className="size-5 accent-turuncu" />
                Profilimde ve bağlantıyla herkes görebilsin
              </label>
              <label className="flex min-h-11 items-center gap-2 text-sm font-semibold">
                <input type="checkbox" checked={sabit} onChange={(e) => setSabit(e.target.checked)} className="size-5 accent-turuncu" />
                Profilimin vitrinine koy
              </label>
              <button
                type="button"
                onClick={kaydetTikla}
                disabled={kaydediliyor}
                className="regen-parlak min-h-12 rounded-full px-5 font-extrabold disabled:opacity-60"
              >
                {kaydediliyor ? "Kaydediliyor" : (kaydetEtiketi ?? (kayitId ? "Güncelle" : "Kaydet"))}
              </button>
              {durum ? (
                <p role="status" className={`text-sm font-bold ${durum.tur === "ok" ? "text-yazi" : "text-turuncu-acik"}`}>{durum.metin}</p>
              ) : null}
              {kayitId ? (
                <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm font-bold">
                  <Link to="/cizim/$id" params={{ id: kayitId }} className="underline decoration-turuncu decoration-2 underline-offset-4">
                    Paylaşım sayfası
                  </Link>
                  <Link to="/yaz" search={{ cizim: kayitId }} className="underline decoration-turuncu decoration-2 underline-offset-4">
                    Bununla yazı yaz
                  </Link>
                </div>
              ) : null}
            </div>
          ) : (
            <p className="text-sm leading-relaxed text-soluk">
              Çizimin bu tarayıcıda saklanıyor. Kaydedip paylaşmak ve yazına eklemek için{" "}
              <Link to="/giris" className="font-bold text-yazi underline decoration-turuncu decoration-2 underline-offset-4">giriş yap</Link>{" "}
              ya da{" "}
              <Link to="/kayit" className="font-bold text-yazi underline decoration-turuncu decoration-2 underline-offset-4">üye ol</Link>.
            </p>
          )}
        </section>
      </aside>
    </div>
  );
}
