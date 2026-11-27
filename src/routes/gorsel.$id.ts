import { createFileRoute } from "@tanstack/react-router";

import { db } from "@/lib/regen/auth.server";

function baytlar(v: unknown): Uint8Array<ArrayBuffer> | null {
  if (v instanceof ArrayBuffer) return new Uint8Array(v);
  if (ArrayBuffer.isView(v)) return new Uint8Array(v.byteLength).map((_, i) => (v as Uint8Array)[i] ?? 0);
  if (Array.isArray(v)) return Uint8Array.from(v as number[]);
  return null;
}

// Yüklenen görseli sunar. Kimlikler rastgele ve değişmez olduğu için uzun süre önbelleğe alınır.
export const Route = createFileRoute("/gorsel/$id")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        if (!/^[a-f0-9]{8,40}$/.test(params.id)) return new Response("Bulunamadı", { status: 404 });
        const r = await db().prepare("SELECT mime, data FROM gorseller WHERE id = ?").bind(params.id).first<{ mime: string; data: unknown }>();
        const veri = r ? baytlar(r.data) : null;
        if (!r || !veri) return new Response("Bulunamadı", { status: 404 });
        return new Response(veri, {
          headers: {
            "Content-Type": r.mime,
            "Cache-Control": "public, max-age=31536000, immutable",
          },
        });
      },
    },
  },
});
