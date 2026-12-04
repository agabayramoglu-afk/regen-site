import { createFileRoute } from "@tanstack/react-router";

import { aktifUye, db, rastgeleHex } from "@/lib/regen/auth.server";

const IZINLI = ["image/jpeg", "image/png", "image/webp"];
const MAKS_BOYUT = 1_500_000;
const MAKS_ADET = 200;

const hata = (mesaj: string, durum: number) => Response.json({ ok: false, hata: mesaj }, { status: durum });

// Maç görüntüsü ve kapak görseli yükleme. Görsel tarayıcıda küçültülüp JPEG olarak gelir.
export const Route = createFileRoute("/api/gorsel")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const uye = await aktifUye();
        if (!uye) return hata("Görsel yüklemek için giriş yapmalısın.", 401);
        const form = await request.formData();
        const dosya = form.get("file");
        if (!(dosya instanceof File)) return hata("Dosya bulunamadı.", 400);
        if (!IZINLI.includes(dosya.type)) return hata("Yalnızca JPEG, PNG ya da WebP yüklenebilir.", 415);
        if (dosya.size > MAKS_BOYUT) return hata("Görsel çok büyük.", 413);
        const istenen = form.get("tur");
        const tur = istenen === "kapak" || istenen === "forma" ? istenen : "cizim";
        const en = Math.max(1, Math.min(10000, Number(form.get("en")) || 1));
        const boy = Math.max(1, Math.min(10000, Number(form.get("boy")) || 1));
        const sayi = await db().prepare("SELECT COUNT(*) AS n FROM gorseller WHERE user_id = ?").bind(uye.id).first<{ n: number }>();
        if ((sayi?.n ?? 0) >= MAKS_ADET) return hata("Görsel sınırına ulaştın; eski çizimlerinden bazılarını sil.", 429);
        const bytes = new Uint8Array(await dosya.arrayBuffer());
        const id = rastgeleHex(12);
        await db()
          .prepare("INSERT INTO gorseller (id, user_id, tur, mime, en, boy, boyut, data) VALUES (?, ?, ?, ?, ?, ?, ?, ?)")
          .bind(id, uye.id, tur, dosya.type, en, boy, bytes.byteLength, bytes)
          .run();
        return Response.json({ ok: true, id, en, boy });
      },
    },
  },
});
