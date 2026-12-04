import { useCallback, useEffect, useRef, useState } from "react";

import { animasyonSuresi, araKare, type Tahta } from "@/lib/regen/board";

/** Hareketli taktiği tarayıcıda oynatır; oynarken gösterilecek ara kareyi döndürür. */
export function useKareOynatici(t: Tahta) {
  const [zaman, setZaman] = useState<number | null>(null);
  const ref = useRef<number | null>(null);
  const sure = animasyonSuresi(t);

  const durdur = useCallback(() => {
    if (ref.current !== null) cancelAnimationFrame(ref.current);
    ref.current = null;
    setZaman(null);
  }, []);

  const oynat = useCallback(() => {
    if (sure <= 0) return;
    if (ref.current !== null) cancelAnimationFrame(ref.current);
    const azalt = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const hiz = azalt ? 1.6 : 1;
    const bas = performance.now();
    const adim = () => {
      const z = ((performance.now() - bas) / 1000) / hiz;
      if (z >= sure) {
        setZaman(sure);
        ref.current = null;
        setTimeout(() => setZaman(null), 900);
        return;
      }
      setZaman(z);
      ref.current = requestAnimationFrame(adim);
    };
    ref.current = requestAnimationFrame(adim);
  }, [sure]);

  useEffect(() => () => {
    if (ref.current !== null) cancelAnimationFrame(ref.current);
  }, []);

  const ara = zaman === null ? null : araKare(t, zaman);
  return { gorunen: ara?.tahta ?? null, kare: ara?.kare ?? null, oynuyor: zaman !== null, oynat, durdur, sure, ilerleme: zaman === null ? 0 : zaman / sure };
}
