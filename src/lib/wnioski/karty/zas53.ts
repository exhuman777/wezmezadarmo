import {
  EZUS, POLE_RACHUNKU, TAK_NIE, polaAdresu, polaOsoby, polaPlatnika, sprawdzOkres, takNie, wiersz, wierszJesli,
  wierszRachunku, wierszeAdresu, wierszeOsoby, wierszePlatnika, type DaneKarty, type Kreator, type SekcjaKarty,
} from '../karta';

/** ZAS-53: wniosek o zasiłek chorobowy, druk obowiązuje od 24.10.2026 (Dz.U. 2026 poz. 1316). Pytania z druku ZUS, sprawdzone 26.12.2026. */

const PRZYCZYNA: Record<string, string> = {
  'choroba-zawodowa': 'choroba zawodowa',
  'wypadek-przy-pracy': 'wypadek przy pracy',
  'wypadek-w-drodze': 'wypadek w drodze do pracy lub z pracy',
};
const szczegolna = (d: DaneKarty) => Boolean(PRZYCZYNA[d.przyczyna ?? '']);

function sekcje(d: DaneKarty): SekcjaKarty[] {
  return [
    { tytul: 'Twoje dane', wiersze: [...wierszeOsoby(d), ...wierszeAdresu(d)] },
    { tytul: 'Dane płatnika składek', wiersze: [...wierszePlatnika(d), wierszRachunku(d)] },
    {
      tytul: 'Składam wniosek o przyznanie zasiłku chorobowego',
      wiersze: [
        wiersz('Od', d.dataOd), wiersz('Do', d.dataDo), ...wierszJesli('Seria i numer zaświadczenia lekarskiego', d.zwolnienie),
        d.okres === 'po' ? wiersz('Po ustaniu tytułu ubezpieczenia, data ustania', d.dataUstania) : 'W okresie ubezpieczenia chorobowego albo wypadkowego: X',
        szczegolna(d) ? wiersz('Przyczyna: TAK', PRZYCZYNA[d.przyczyna]) : 'Choroba zawodowa, wypadek przy pracy albo w drodze: NIE',
        ...(szczegolna(d) ? [wiersz('Dokument potwierdzający, numer i data', d.przyczynaDokument)] : []),
        ...(d.marynarz === 'tak' ? [wiersz('Marynarz, wynagrodzenie za ten okres', takNie(d.marynarzWynagrodzenie))] : []),
      ],
    },
    { tytul: 'Podpis', wiersze: ['Data i Twój podpis: wpisujesz ręcznie na druku.'] },
  ];
}

export const ZAS53: Kreator = {
  id: 'zus-zas53',
  symbol: 'ZAS-53',
  naglowek: 'Zasiłek chorobowy: wniosek ZAS-53',
  opis: 'Prowadzisz firmę i chorujesz albo choroba trwa po końcu zatrudnienia? Przygotuj dane do wniosku ZAS-53.',
  wstep: [
    { tytul: 'Kto składa ZAS-53', tresc: 'Osoba prowadząca działalność, osoba z nią współpracująca, duchowny, marynarz i każdy, kto choruje po ustaniu zatrudnienia albo ubezpieczenia. Pracownik w trakcie zatrudnienia nie składa tego wniosku, wystarczy zwolnienie od lekarza.' },
    { tytul: 'Ile i jak długo', tresc: '80% podstawy, a 100% w ciąży, po wypadku przy pracy albo w drodze, przy chorobie zawodowej i dla dawców komórek, tkanek i narządów. Do 182 dni, w ciąży i przy gruźlicy do 270 dni. Po ustaniu ubezpieczenia do 91 dni.' },
    { tytul: 'Od kiedy', tresc: 'Przy ubezpieczeniu dobrowolnym (np. firma) po 90 dniach, przy obowiązkowym po 30 dniach. Po wypadku przy pracy od pierwszego dnia.' },
  ],
  kroki: [
    { id: 'ty', tytul: 'Twoje dane', pola: [...polaOsoby(), ...polaAdresu()] },
    {
      id: 'platnik', tytul: 'Płatnik składek i wypłata', opis: 'Płatnik to ten, kto opłaca albo opłacał za Ciebie składki. Prowadzisz firmę: wpisz dane swojej firmy.',
      pola: [...polaPlatnika(), POLE_RACHUNKU],
    },
    {
      id: 'choroba', tytul: 'Okres choroby', sprawdz: sprawdzOkres,
      pola: [
        { typ: 'data', klucz: 'dataOd', etykieta: 'Niezdolność do pracy od', wymagane: true },
        { typ: 'data', klucz: 'dataDo', etykieta: 'Niezdolność do pracy do', wymagane: true },
        { typ: 'tekst', klucz: 'zwolnienie', etykieta: 'Seria i numer zwolnienia', podpowiedz: 'Jeśli znasz. Elektroniczne zwolnienie ZUS już ma.' },
        { typ: 'wybor', klucz: 'okres', etykieta: 'Kiedy przypada choroba?', wymagane: true, opcje: [{ wartosc: 'w-trakcie', etykieta: 'W czasie ubezpieczenia' }, { wartosc: 'po', etykieta: 'Po ustaniu ubezpieczenia' }] },
        { typ: 'data', klucz: 'dataUstania', etykieta: 'Data ustania ubezpieczenia', wymagane: true, widoczne: d => d.okres === 'po' },
        {
          typ: 'wybor', klucz: 'przyczyna', etykieta: 'Czy przyczyną jest wypadek albo choroba zawodowa?', wymagane: true,
          opcje: [{ wartosc: 'nie', etykieta: 'Nie' }, { wartosc: 'wypadek-przy-pracy', etykieta: 'Wypadek przy pracy' }, { wartosc: 'wypadek-w-drodze', etykieta: 'Wypadek w drodze' }, { wartosc: 'choroba-zawodowa', etykieta: 'Choroba zawodowa' }],
        },
        { typ: 'tekst', klucz: 'przyczynaDokument', etykieta: 'Dokument, który to potwierdza', przyklad: 'np. protokół nr 3 z 05.01.2027', podpowiedz: 'Decyzja, protokół albo karta wypadku: numer i data.', wymagane: true, widoczne: szczegolna },
        { typ: 'wybor', klucz: 'marynarz', etykieta: 'Czy jesteś marynarzem?', wymagane: true, opcje: TAK_NIE },
        { typ: 'wybor', klucz: 'marynarzWynagrodzenie', etykieta: 'Czy za czas choroby należy Ci się wynagrodzenie z ustawy o pracy na morzu?', wymagane: true, opcje: TAK_NIE, widoczne: d => d.marynarz === 'tak' },
      ],
    },
  ],
  tytulKarty: 'Dane do wniosku ZAS-53 o zasiłek chorobowy',
  sekcje,
  jakZlozyc: [
    'Złóż wniosek w ZUS: przez eZUS, osobiście albo pocztą.',
    'Przy pierwszym zwolnieniu potrzebny jest ZAS-53. Przy kolejnym, bez przerwy w chorobie, wystarczy wydruk e-ZLA od lekarza.',
    'Po wypadku dołącz protokół albo kartę wypadku, przy chorobie zawodowej decyzję i zaświadczenie lekarza.',
    'Nie zwlekaj: roszczenie przedawnia się po 6 miesiącach od ostatniego dnia, za który należy się zasiłek.',
  ],
  linki: [
    EZUS,
    { etykieta: 'Druk ZAS-53 na zus.pl', adres: 'https://www.zus.pl/pl/-/zaswiadczenie-zas-53' },
  ],
};
