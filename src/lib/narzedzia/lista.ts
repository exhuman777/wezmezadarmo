/**
 * Narzędzia dla firm: stałe adresy do linkowania (mail, LinkedIn) i miejsca, do których prowadzą.
 * KPiR, JPK_V7 i JPK_KR_PD działają od razu, bez formularza i konta. E-mail pada tylko przy dofinansowaniach po NIP.
 */

export interface Narzedzie {
  slug: 'kpir' | 'jpk' | 'jpk-kr-pd' | 'dofinansowania';
  /** Adres do wklejania w maila i na LinkedIn. */
  adres: string;
  /** Właściwe narzędzie: KPiR i JPK od razu, dofinansowania po podaniu e-maila. */
  cel: string;
  /** Ścieżki tego narzędzia (podstrony też). */
  prefiks: string;
  /** Czy narzędzie prosi o e-mail (tylko sprawdzenie firmy po NIP). */
  email: boolean;
  nazwa: string;
  /** 1-2 zdania nad formularzem. */
  opis: string;
  /** Tytuł bez dopisku marki (dopisek dodaje metadaneStrony). */
  title: string;
  description: string;
}

export const NARZEDZIA: Narzedzie[] = [
  {
    slug: 'kpir',
    adres: '/dla-firm/narzedzia/kpir',
    cel: '/narzedzia/kpir/kpir/',
    prefiks: '/narzedzia/kpir',
    email: false,
    nazwa: 'Przegląd księgi KPiR',
    opis: 'Wgrywasz księgę (PDF z Optimy, JPK_PKPIR, XLSX albo CSV) i widzisz kondycję firmy, wpisy do sprawdzenia, zaliczki PIT i zdrowotną oraz porównanie form opodatkowania na 2027. Plik czyta tylko Twoja przeglądarka.',
    title: 'Przegląd księgi KPiR za darmo',
    description: 'Wgraj KPiR (PDF z Optimy, JPK_PKPIR, XLSX, CSV): wpisy do sprawdzenia, zaliczki PIT i zdrowotna oraz formy opodatkowania na 2027. Za darmo, bez konta.',
  },
  {
    slug: 'jpk',
    adres: '/dla-firm/narzedzia/jpk',
    cel: '/narzedzia/jpk/',
    prefiks: '/narzedzia/jpk',
    email: false,
    nazwa: 'Przegląd JPK_V7 przed 2027',
    opis: 'Wgrywasz plik JPK_V7M albo JPK_V7K (opcjonalnie faktury FA(3) z KSeF) i dostajesz listę pozycji do wyjaśnienia oraz kalendarz zmian do 2028. Plik czyta tylko Twoja przeglądarka.',
    title: 'Przegląd pliku JPK_V7 przed 2027 za darmo',
    description: 'Wgraj JPK_V7M albo JPK_V7K i dostań listę pozycji do wyjaśnienia oraz kalendarz zmian do 2028. Za darmo, bez konta, plik zostaje w Twojej przeglądarce.',
  },
  {
    slug: 'jpk-kr-pd',
    adres: '/dla-firm/narzedzia/jpk-kr-pd',
    cel: '/narzedzia/jpk-kr-pd/',
    prefiks: '/narzedzia/jpk-kr-pd',
    email: false,
    nazwa: 'Kontrola JPK_KR_PD i zamknięcie roku',
    opis: 'Wgrywasz plik JPK_KR_PD z programu księgowego i dostajesz 74 kontrole ze wskazaniem, co poprawić, bilans i rachunek zysków i strat, podatek krok po kroku, plik e-Sprawozdania oraz raporty i uchwały. Plik czyta tylko Twoja przeglądarka.',
    title: 'Kontrola JPK_KR_PD i zamknięcie roku za darmo',
    description: 'Wgraj JPK_KR_PD: 74 kontrole ze schematem MF, sprawozdanie, podatek, e-Sprawozdanie XML, raporty i uchwały. Za darmo, bez konta, plik zostaje u Ciebie.',
  },
  {
    slug: 'dofinansowania',
    adres: '/dla-firm/narzedzia/dofinansowania',
    cel: '/dla-firm/narzedzia/dofinansowania',
    prefiks: '/dla-firm/narzedzia/dofinansowania',
    email: true,
    nazwa: 'Dofinansowania po NIP',
    opis: 'Podajesz e-mail, telefon i NIP, pobieramy dane firmy z CEIDG i dopasowujemy programy dofinansowań z naszej bazy. Bez konta.',
    title: 'Dofinansowania dla firmy po NIP za darmo',
    description: 'Podaj e-mail, telefon i NIP: pobieramy dane firmy z CEIDG (PKD, województwo) i dopasowujemy programy dofinansowań z bazy wezmezadarmo. Bez konta.',
  },
];

export function narzedzie(slug: Narzedzie['slug']): Narzedzie {
  const n = NARZEDZIA.find((x) => x.slug === slug);
  if (!n) throw new Error(`brak narzędzia ${slug}`);
  return n;
}
