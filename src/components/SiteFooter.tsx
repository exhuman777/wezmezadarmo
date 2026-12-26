import Link from 'next/link';
import { FooterContactForm } from './FooterContactForm';
import { SiecTuKamil } from './SiecTuKamil';
import { PixelMark } from './SiteNav';

// Stopka w stylu pro (od 3.12.2026, .tkp-stopka z public/pro/pro.css): znak i opis, linki w jednym ciągu,
// formularz „Napisz do nas” schowany pod krótkim nagłówkiem, pod nim
// (newslettera nie ma od 7.11.2026: nic go nie wysyłało, wypisanie /newsletter/unsubscribe działa dalej),
// stopka „Sieć tuKamil” (wariant tekstowy, katalog w src/lib/siec.ts).
const LINKI = [
  { href: '/swiadczenia', label: 'Baza 133 świadczeń' },
  { href: '/wnioski', label: 'Wnioski' },
  { href: '/dotacje', label: 'Dotacje dla firm' },
  { href: '/nfz', label: 'Wyszukiwarka NFZ' },
  { href: '/aktualnosci', label: 'Aktualności' },
  { href: '/statystyki', label: 'Polska w liczbach' },
  { href: '/za-darmo-dla-biznesu', label: 'Narzędzia dla firm' },
  { href: '/blog', label: 'Blog' },
  { href: '/o-projekcie', label: 'O projekcie' },
  { href: '/press', label: 'Press kit' },
  { href: '/regulamin', label: 'Regulamin' },
  { href: '/polityka-prywatnosci', label: 'Polityka prywatności' },
];

export function SiteFooter() {
  return (
    <footer className="tkp tkp-stopka stopka">
      <div className="tkp-wrap">
        <div className="stopka-gora">
          <Link href="/" className="tkp-logo" aria-label="wezmezadarmo.com, strona główna">
            <PixelMark size={28} />
            wezmezadarmo<span>.com</span>
          </Link>
          <p className="stopka-opis">
            Świadczenia, dotacje i ulgi w jednym miejscu. Za darmo.
          </p>
        </div>

        <nav aria-label="Stopka" className="stopka-linki">
          {LINKI.map(link => (
            <Link key={link.href} href={link.href}>{link.label}</Link>
          ))}
          {/* otwiera pasek zgody z public/zgoda.js */}
          <a href="#" data-zgoda-zmien>Ustawienia cookies</a>
        </nav>

        {/* id: przycisk „Otwórz formularz” na /press rozwija tę sekcję (src/app/press/PressAkcje.tsx) */}
        <details className="stopka-sekcja" id="napisz-do-nas">
          <summary>Napisz do nas</summary>
          <div className="stopka-sekcja-in">
            <FooterContactForm />
          </div>
        </details>

        <SiecTuKamil />

        <p className="stopka-dol tkp-autor">
          &copy; 2026 wezmezadarmo &middot; projekt obywatelski &middot; aktualizacja bazy 26.12.2026
        </p>
      </div>
    </footer>
  );
}
