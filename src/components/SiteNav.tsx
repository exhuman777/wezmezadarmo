'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ZNAK, ZNAK_KOLORY } from '@/lib/znak';

// Nagłówek w stylu pro sieci tuKamil (od 3.12.2026, wzór tukamil.com/wdrozenie-ai/, zestaw public/pro/):
// przyklejony pasek z cienką linią, menu krojem o stałej szerokości, przełącznik jasny/ciemny i pasek postępu
// czytania (.tkp-postep, rusza go public/pro/pro.js). Na telefonie menu jest drugim wierszem przewijanym w bok.
// Pozostałe strony (Statystyki, Narzędzia dla firm, O projekcie) są w stopce.
const NAV_ITEMS = [
  { href: '/swiadczenia', label: 'Świadczenia', prefixes: ['/swiadczenia'] },
  { href: '/wnioski', label: 'Wnioski', prefixes: ['/wnioski'] },
  { href: '/agent', label: 'Asystent AI', prefixes: ['/agent'] },
  { href: '/centrum-obywatela', label: 'Centrum Obywatela', prefixes: ['/centrum-obywatela', '/nfz', '/statystyki', '/aktualnosci'] },
  { href: '/dla-firm', label: 'Dla firm', prefixes: ['/dla-firm', '/dotacje', '/za-darmo-dla-biznesu', '/automatyzacje'] },
];

export function PixelMark({ size = 32 }: { size?: number }) {
  return (
    <svg className="logo-mark" width={size} height={size} viewBox="0 0 16 16" aria-hidden="true" focusable="false" shapeRendering="crispEdges">
      {ZNAK.flatMap((row, y) =>
        row.split('').map((c, x) =>
          c === '.' ? null : <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill={ZNAK_KOLORY[c]} />,
        ),
      )}
    </svg>
  );
}

/** Ikony przełącznika motywu z zestawu pro (księżyc i słońce 16 x 16, piksele). */
function IkonyMotywu() {
  return (
    <>
      <svg className="tkp-ks" width="20" height="20" viewBox="0 0 16 16" shapeRendering="crispEdges" aria-hidden="true"><path fill="currentColor" d="M6 2h1v1h-1zM4 3h2v1h-2zM3 4h3v1h-3zM3 5h3v1h-3zM2 6h4v1h-4zM2 7h4v1h-4zM2 8h5v1h-5zM2 9h6v1h-6zM3 10h10v1h-10zM3 11h10v1h-10zM4 12h8v1h-8zM6 13h4v1h-4z" /></svg>
      <svg className="tkp-sl" width="20" height="20" viewBox="0 0 16 16" shapeRendering="crispEdges" aria-hidden="true"><path fill="currentColor" d="M7 1h2v1h-2zM3 2h1v1h-1zM7 2h2v1h-2zM12 2h1v1h-1zM2 3h3v1h-3zM11 3h3v1h-3zM3 4h1v1h-1zM7 4h2v1h-2zM12 4h1v1h-1zM5 5h6v1h-6zM5 6h6v1h-6zM1 7h2v1h-2zM4 7h8v1h-8zM13 7h2v1h-2zM1 8h2v1h-2zM4 8h8v1h-8zM13 8h2v1h-2zM5 9h6v1h-6zM5 10h6v1h-6zM3 11h1v1h-1zM7 11h2v1h-2zM12 11h1v1h-1zM2 12h3v1h-3zM11 12h3v1h-3zM3 13h1v1h-1zM7 13h2v1h-2zM12 13h1v1h-1zM7 14h2v1h-2z" /></svg>
    </>
  );
}

export function SiteNav() {
  const pathname = usePathname();

  function isActive(item: typeof NAV_ITEMS[number]) {
    return item.prefixes.some(p => pathname === p || pathname.startsWith(p + '/'));
  }

  return (
    <header className="tkp tkp-glowka">
      <div className="tkp-wrap tkp-glowka-w">
        <Link href="/" className="tkp-logo" aria-label="wezmezadarmo.com, strona główna">
          <PixelMark size={28} />
          wezmezadarmo<span>.com</span>
        </Link>
        <nav aria-label="Główne" className="wzd-menu">
          <ul className="tkp-menu">
            {NAV_ITEMS.map(item => (
              <li key={item.href}>
                <Link href={item.href} aria-current={isActive(item) ? 'page' : undefined}>{item.label}</Link>
              </li>
            ))}
            {/* Bez kont i logowania (od 6.11.2026): jedno wejście do kalkulatora. */}
            <li><Link href="/#kalkulator" className="wzd-menu-start">Sprawdź za darmo</Link></li>
          </ul>
        </nav>
        {/* aria-pressed i etykietę ustawia public/pro/pro.js po kliknięciu (motyw w localStorage) */}
        <button className="tkp-motyw" type="button" aria-pressed="false" aria-label="Tryb ciemny" suppressHydrationWarning>
          <IkonyMotywu />
        </button>
      </div>
      <div className="tkp-postep" aria-hidden="true"><span /></div>
    </header>
  );
}
