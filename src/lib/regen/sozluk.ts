// Regen sözlüğü: yazılarda geçen taktik ve psikoloji terimleri için kısa açıklamalar.
// "kalip" alanları küçük harfle yazılır; yazıda ilk geçtiği yer işaretlenir.

export type Terim = { id: string; ad: string; tur: "taktik" | "psikoloji"; aciklama: string; kalip: string[] };

export const SOZLUK: Terim[] = [
  { id: "yarim-alan", ad: "Yarım alan", tur: "taktik", aciklama: "Sahayı boyuna beşe bölünce kanat ile merkez arasında kalan iki şerit. Burada top alan oyuncu hem kaleye dönebilir hem çizgiye çıkabilir; savunmalar için en zor korunan bölge.", kalip: ["yarım alan", "yarım alanlar", "yarım alanda", "yarım alanlarda"] },
  { id: "ucuncu-adam", ad: "Üçüncü adam", tur: "taktik", aciklama: "A'nın B'ye verdiği pasın asıl hedefinin C olması: B tek dokunuşla topu, A'nın pası sırasında koşuya başlayan C'ye aktarır. Baskıyı kırmanın en temiz yollarından biri.", kalip: ["üçüncü adam"] },
  { id: "gegenpress", ad: "Gegenpress", tur: "taktik", aciklama: "Top kaybından hemen sonra, rakip organize olmadan topu geri kazanmak için yapılan toplu ve ani pres. Karşı pres ya da ön alan presi diye de anılır.", kalip: ["gegenpress", "gegenpressing", "karşı pres"] },
  { id: "pres-tetikleyici", ad: "Pres tetikleyicisi", tur: "taktik", aciklama: "Takımın topluca baskıya çıktığı işaret: geri pas, kötü ilk dokunuş, kenara açılan pas ya da sırtı dönük alınan top gibi.", kalip: ["pres tetikleyicisi", "pres tetikleyicileri", "tetikleyici"] },
  { id: "blok", ad: "Orta / alçak blok", tur: "taktik", aciklama: "Savunma yapan takımın sahadaki yüksekliği. Alçak blok kendi ceza sahası önünde, orta blok orta sahada, yüksek blok rakip yarı alanda savunur.", kalip: ["alçak blok", "orta blok", "yüksek blok", "düşük blok"] },
  { id: "kompaktlik", ad: "Kompaktlık", tur: "taktik", aciklama: "Takımın en ön ve en arka oyuncusu ile iki kanadı arasındaki mesafenin kısa tutulması. Kompakt takım hatlar arasında boşluk bırakmaz.", kalip: ["kompakt", "kompaktlık", "kompaktlığı"] },
  { id: "hatlar-arasi", ad: "Hatlar arası", tur: "taktik", aciklama: "Rakibin orta saha ve savunma hattı arasındaki boşluk. 10 numaraların ve içe kat eden kanatların yaşadığı alan.", kalip: ["hatlar arası", "hatlar arasında", "hatlar arasındaki"] },
  { id: "ters-bek", ad: "Ters bek", tur: "taktik", aciklama: "Topa sahipken çizgiye değil, orta sahaya, merkeze kayan bek. Oyun kurulumunda fazladan bir orta saha oyuncusu yaratır.", kalip: ["ters bek", "ters bekler"] },
  { id: "sahte-dokuz", ad: "Sahte dokuz", tur: "taktik", aciklama: "Santrfor gibi başlayıp orta sahaya gelen forvet. Stoperleri ya peşinden çeker ya da arkasında boşluk bırakır.", kalip: ["sahte dokuz", "sahte 9"] },
  { id: "rest-defence", ad: "Dinlenme savunması", tur: "taktik", aciklama: "Takım hücum ederken geride kalan ve olası top kaybına karşı yerleşen oyuncu yapısı. İyi kurulursa kontra atak başlamadan söner.", kalip: ["dinlenme savunması", "rest defence", "rest defense"] },
  { id: "overload", ad: "Bölgesel üstünlük", tur: "taktik", aciklama: "Bir bölgede rakipten fazla oyuncu bulundurmak (overload). Amaç orada topu tutup rakibi çekmek ve diğer kanatta boşluk açmak.", kalip: ["bölgesel üstünlük", "overload", "sayısal üstünlük"] },
  { id: "izolasyon", ad: "İzolasyon", tur: "taktik", aciklama: "Takımın iyi bir birebir oyuncusunu, rakip savunmacıyla yalnız bırakacak şekilde bir kanatta tek başına konumlandırmak.", kalip: ["izolasyon", "izole"] },
  { id: "ikinci-top", ad: "İkinci top", tur: "taktik", aciklama: "Uzun top ya da hava mücadelesinden sonra sekip kimsenin kontrolünde olmayan top. Çoğu maçın kaderini bu toplar belirler.", kalip: ["ikinci top", "ikinci toplar", "ikinci topları"] },
  { id: "gecis", ad: "Geçiş oyunu", tur: "taktik", aciklama: "Topun el değiştirdiği andan sonraki birkaç saniye. Hücuma geçiş ve savunmaya geçiş, takımın en kırılgan ve en fırsatçı anlarıdır.", kalip: ["geçiş oyunu", "hücuma geçiş", "savunmaya geçiş", "geçişlerde"] },
  { id: "xg", ad: "xG (gol beklentisi)", tur: "taktik", aciklama: "Bir şutun, benzer konum ve durumdaki binlerce şuta göre gol olma olasılığı. 0,3 xG'lik şut, on denemede yaklaşık üç kez gol olur.", kalip: ["xg"] },
  { id: "ppda", ad: "PPDA", tur: "taktik", aciklama: "Rakibin yaptığı pas sayısının, ona yapılan savunma aksiyonlarına oranı. Düşük PPDA, yoğun pres demektir.", kalip: ["ppda"] },
  { id: "rondo", ad: "Rondo", tur: "taktik", aciklama: "Daire içinde sayısal üstünlükle oynanan top tutma oyunu. Pas açısı yaratmayı ve baskı altında doğru ayağa pas vermeyi öğretir.", kalip: ["rondo", "rondolar"] },
  { id: "tarama", ad: "Tarama (scanning)", tur: "psikoloji", aciklama: "Oyuncunun top gelmeden önce başını çevirip çevresine bakması. Araştırmalar sık tarama yapan oyuncuların topla daha başarılı kararlar verdiğini gösteriyor.", kalip: ["tarama", "taraması", "scanning", "omuz kontrolü"] },
  { id: "karar-verme", ad: "Karar verme", tur: "psikoloji", aciklama: "Algılanan seçenekler arasından, kısıtlı zamanda en uygun olanı seçme becerisi. Elit oyuncuyu ayıran şey çoğu zaman tepki hızı değil, karar hızıdır.", kalip: ["karar verme", "karar alma"] },
  { id: "akis", ad: "Akış (flow)", tur: "psikoloji", aciklama: "Oyuncunun işine tamamen gömüldüğü, zamanın kaybolduğu ve hareketlerin kendiliğinden aktığı zihinsel durum. Beceri ile zorluk dengede olduğunda ortaya çıkar.", kalip: ["akış hali", "akış", "flow"] },
  { id: "bogulma", ad: "Baskı altında bocalama", tur: "psikoloji", aciklama: "İngilizcede choking. Baskı arttığında otomatikleşmiş hareketleri bilinçli kontrol etmeye çalışmak performansı düşürür; penaltılarda sık görülür.", kalip: ["bocalama", "choking", "baskı altında"] },
  { id: "oz-yeterlik", ad: "Öz yeterlik", tur: "psikoloji", aciklama: "Kişinin belirli bir görevi başarabileceğine olan inancı. Genel özgüvenden farklıdır: 'iyi oyuncuyum' değil, 'bu şutu atabilirim' inancıdır.", kalip: ["öz yeterlik", "öz-yeterlik", "özyeterlik"] },
  { id: "momentum", ad: "Psikolojik momentum", tur: "psikoloji", aciklama: "Bir olaydan sonra takımın kendini daha güçlü ya da zayıf hissetmesi ve bunun oyuna yansıması. Gol, kırmızı kart veya kaçan büyük fırsat sonrası sık görülür.", kalip: ["momentum", "psikolojik momentum"] },
  { id: "dikkat", ad: "Seçici dikkat", tur: "psikoloji", aciklama: "Önemli işaretlere odaklanıp gerisini filtreleme becerisi. Tribün sesini değil, stoperin vücut açısını görmek gibi.", kalip: ["seçici dikkat", "dikkat odağı", "konsantrasyon"] },
  { id: "rutin", ad: "Performans öncesi rutin", tur: "psikoloji", aciklama: "Penaltı ya da serbest vuruş öncesi tekrarlanan sabit hareket ve düşünce dizisi. Kaygıyı azaltır, dikkati göreve çeker.", kalip: ["rutin", "rutini", "rutinler"] },
  { id: "kaygi", ad: "Performans kaygısı", tur: "psikoloji", aciklama: "Önemli anlarda ortaya çıkan gerginlik. Biraz kaygı uyarılmayı artırıp performansı yükseltir; fazlası karar ve teknik kalitesini düşürür.", kalip: ["kaygı", "performans kaygısı", "kaygısı"] },
  { id: "dayaniklilik", ad: "Zihinsel dayanıklılık", tur: "psikoloji", aciklama: "Hata, baskı ve aksiliklerden sonra odağı ve kararlılığı koruyabilme. Gol yedikten sonraki beş dakika bunun en net testidir.", kalip: ["zihinsel dayanıklılık", "mental dayanıklılık", "zihinsel güç"] },
  { id: "kolektif-yeterlik", ad: "Kolektif yeterlik", tur: "psikoloji", aciklama: "Takımın birlikte başarabileceğine olan ortak inancı. Takım arkadaşına pas verme cesaretini de belirler.", kalip: ["kolektif yeterlik", "takım inancı"] },
];

const harfMi = (c: string | undefined) => !!c && /[\p{L}\p{N}]/u.test(c);

export type MetinParcasi = string | { terim: Terim; metin: string };

/** Paragraftaki terimleri bulur; her terim yazı boyunca yalnızca ilk geçtiği yerde işaretlenir. */
export function terimleriIsaretle(metin: string, kullanilan: Set<string>): MetinParcasi[] {
  const kucuk = metin.toLocaleLowerCase("tr");
  const bulunan: { bas: number; son: number; terim: Terim }[] = [];
  for (const t of SOZLUK) {
    if (kullanilan.has(t.id)) continue;
    let en: { bas: number; son: number } | null = null;
    for (const k of [...t.kalip].sort((a, b) => b.length - a.length)) {
      let i = kucuk.indexOf(k);
      while (i !== -1) {
        if (!harfMi(kucuk[i - 1]) && !harfMi(kucuk[i + k.length])) {
          if (!en || i < en.bas) en = { bas: i, son: i + k.length };
          break;
        }
        i = kucuk.indexOf(k, i + 1);
      }
    }
    if (en && !bulunan.some((b) => en!.bas < b.son && en!.son > b.bas)) {
      bulunan.push({ ...en, terim: t });
      kullanilan.add(t.id);
    }
  }
  bulunan.sort((a, b) => a.bas - b.bas);
  const sonuc: MetinParcasi[] = [];
  let imlec = 0;
  for (const b of bulunan) {
    if (b.bas > imlec) sonuc.push(metin.slice(imlec, b.bas));
    sonuc.push({ terim: b.terim, metin: metin.slice(b.bas, b.son) });
    imlec = b.son;
  }
  if (imlec < metin.length) sonuc.push(metin.slice(imlec));
  return sonuc;
}
