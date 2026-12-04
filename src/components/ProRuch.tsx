'use client';

/**
 * Dodatek do zestawu pro (public/pro/pro.js) dla aplikacji Next.js: wysokość nagłówka .tkp-glowka trafia do zmiennej
 * --wzd-glowka (ekran wyników na stałej pozycji zaczyna się pod nim). Wjazd treści po przejściu bez przeładowania
 * (Link, powrót do formularza) robi sam zestaw (obserwator drzewa i window.tkpOdswiez, od 4.12.2026).
 * Tylko zmienna CSS, bez przesunięć układu.
 */
import { useEffect } from 'react';

export function ProRuch() {
  useEffect(() => {
    const html = document.documentElement;
    const glowka = document.querySelector('.tkp-glowka');
    const ustaw = () => { if (glowka) html.style.setProperty('--wzd-glowka', `${Math.round(glowka.getBoundingClientRect().height)}px`); };
    ustaw();
    const ro = glowka && 'ResizeObserver' in window ? new ResizeObserver(ustaw) : null;
    if (ro && glowka) ro.observe(glowka);
    return () => { ro?.disconnect(); };
  }, []);
  return null;
}
