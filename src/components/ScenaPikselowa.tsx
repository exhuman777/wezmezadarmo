'use client';

/**
 * Żywa diorama pikselowa (silnik scen pixelkamil, plik public/sceny.js, typ np. „wezmezadarmo”).
 * Skrypt ładuje się dopiero, gdy scena wchodzi w widok (bez kosztu na starcie strony). Miejsce jest
 * zarezerwowane proporcją 192 x 120 na ramce, więc wczytanie sceny nie przesuwa układu (CLS).
 * Tryb nocny (data-noc) i rozpuszczone brzegi nieba (data-zanik) jak w hero tukamil.com/wdrozenie-ai/.
 * Przy prefers-reduced-motion silnik rysuje jedną stałą klatkę.
 */
import { useEffect, useRef } from 'react';

type Sceny = { uruchomWszystkie: (korzen: Element | Document) => unknown };

export function ScenaPikselowa({ typ, etykieta, paleta, noc = true }: { typ: string; etykieta: string; paleta?: Record<string, string>; noc?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(([w]) => {
      if (!w.isIntersecting) return;
      io.disconnect();
      const okno = window as unknown as { PikseloweSceny?: Sceny };
      const uruchom = () => { if (el.parentElement) okno.PikseloweSceny?.uruchomWszystkie(el.parentElement); };
      if (okno.PikseloweSceny) { uruchom(); return; }
      const s = document.createElement('script');
      s.src = '/sceny.js';
      s.dataset.auto = 'nie';
      s.onload = uruchom;
      document.head.appendChild(s);
    }, { rootMargin: '200px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div className="wzd-plotno">
      <canvas
        ref={ref}
        data-scena={typ}
        data-noc={noc ? 'tak' : undefined}
        data-zanik={noc ? 'tak' : undefined}
        data-paleta={paleta ? JSON.stringify(paleta) : undefined}
        aria-label={etykieta}
        role="img"
        width={192}
        height={120}
      />
    </div>
  );
}
