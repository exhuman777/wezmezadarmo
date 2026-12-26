import {
  EZUS, POLE_RACHUNKU, TAK_NIE, klucz, polaAdresu, polaOsoby, polaPlatnika, sprawdzOkres, takNie, wiersz, wierszJesli,
  wierszRachunku, wierszeAdresu, wierszeOsoby, wierszePlatnika, type DaneKarty, type Kreator, type Pole, type SekcjaKarty,
} from '../karta';

/**
 * Z-15: jeden wniosek o zasiłek opiekuńczy od 24.10.2026 (rozporządzenie z 27.09.2026, Dz.U. 2026 poz. 1316),
 * wcześniej Z-15a na dziecko i Z-15b na innego członka rodziny. Pytania i kolejność sekcji z druku ZUS, sprawdzone 26.12.2026.
 */

const dziecko = (d: DaneKarty) => d.kto === 'dziecko';
const drugiRodzicZnany = (d: DaneKarty) => dziecko(d) && d.drugiZnany === 'tak';
/** Danych małżonka druk nie chce, gdy opieka jest nad dzieckiem, a małżonek jest jego rodzicem. */
const malzonekWDruku = (d: DaneKarty) => (d.kto === 'inna' && d.maMalzonka === 'tak') || (dziecko(d) && d.malzonekRodzic === 'nie');
const bezMalzonka = (d: DaneKarty) => (d.kto === 'inna' && d.maMalzonka === 'nie') || (dziecko(d) && d.malzonekRodzic === 'brak');

const GRUPY_DNI: { nazwa: string; etykieta: string }[] = [
  { nazwa: 'dniDziecko', etykieta: 'Dni opieki nad dziećmi do 8 lat i chorymi dziećmi do 14 lat' },
  { nazwa: 'dniInna', etykieta: 'Dni opieki nad chorym dzieckiem po 14. roku życia albo innym chorym członkiem rodziny' },
  { nazwa: 'dniNiepelnosprawne', etykieta: 'Dni opieki nad dziećmi z niepełnosprawnością: zdrowymi 8-18 lat i chorymi 14-18 lat' },
];

const polaDni = (przedrostek: string, widoczne: (d: DaneKarty) => boolean): Pole[] => GRUPY_DNI.map(g => ({
  typ: 'tekst', rodzaj: 'dni', klucz: klucz(przedrostek, g.nazwa), etykieta: g.etykieta, przyklad: 'liczba dni', widoczne,
}));
const wierszeDni = (d: DaneKarty, przedrostek: string): string[] =>
  GRUPY_DNI.flatMap(g => wierszJesli(g.etykieta, d[klucz(przedrostek, g.nazwa)]));

const KTO: Record<string, string> = { dziecko: 'dziecko', malzonek: 'małżonek', inna: 'inny członek rodziny' };

function zasilekWTymRoku(d: DaneKarty, przedrostek: string): string[] {
  const otrzymal = d[klucz(przedrostek, 'otrzymal')];
  return [wiersz('Zasiłek opiekuńczy w tym roku kalendarzowym', takNie(otrzymal)), ...(otrzymal === 'tak' ? wierszeDni(d, przedrostek) : [])];
}

function sekcje(d: DaneKarty): SekcjaKarty[] {
  const zmiana: Record<string, string> = { tak: 'TAK', nie: 'NIE', 'bez-zmiany': 'NIE ZMIENIAŁEM PŁATNIKA' };
  return [
    { tytul: 'Twoje dane', wiersze: [...wierszeOsoby(d), ...wierszeAdresu(d)] },
    { tytul: 'Dane płatnika składek', wiersze: [...wierszePlatnika(d), wierszRachunku(d)] },
    {
      tytul: 'Okres, za który ubiegasz się o zasiłek opiekuńczy',
      wiersze: [wiersz('Od', d.dataOd), wiersz('Do', d.dataDo), ...wierszJesli('Seria i numer zaświadczenia lekarskiego', d.zwolnienie)],
    },
    {
      tytul: 'Dane osoby, nad którą sprawujesz opiekę',
      wiersze: [
        ...wierszeOsoby(d, 'osoba'),
        wiersz('Stopień pokrewieństwa', d.kto === 'inna' ? d.pokrewienstwo : KTO[d.kto ?? '']),
        ...(dziecko(d) ? [wiersz('Dziecko ma orzeczenie o niepełnosprawności, o które pyta druk', takNie(d.orzeczenie))] : []),
      ],
    },
    {
      tytul: 'Oświadczam, że',
      wiersze: [
        wiersz('1. Jest domownik, który może zapewnić opiekę', takNie(d.domownik)),
        ...(d.domownik === 'tak' ? wierszJesli('Dni, w których może to zrobić', d.domownikDni) : []),
        ...(d.wspolneGospodarstwo || !dziecko(d) ? [wiersz('2. Wspólne gospodarstwo domowe z osobą pod opieką', takNie(d.wspolneGospodarstwo))] : []),
        wiersz('3. Zasiłek opiekuńczy od poprzedniego płatnika w tym roku', zmiana[d.zmianaPlatnika ?? '']),
        ...(d.zmianaPlatnika === 'tak' ? wierszeDni(d, 'poprzedni') : []),
      ],
    },
    ...(dziecko(d) ? [{
      tytul: 'Dane drugiego rodzica dziecka',
      wiersze: d.drugiZnany === 'nie' ? ['Drugi rodzic dziecka nieznany: X'] : [...wierszeOsoby(d, 'drugi'), ...zasilekWTymRoku(d, 'drugi')],
    }] : []),
    {
      tytul: 'Dane Twojego małżonka',
      wiersze: malzonekWDruku(d) ? [...wierszeOsoby(d, 'malzonek'), ...zasilekWTymRoku(d, 'malzonek')]
        : d.kto === 'malzonek' ? ['Małżonek to osoba pod Twoją opieką, jego dane są wyżej. Zasiłek w tym roku: ' + (takNie(d.malzonekOtrzymal) || '(nie podano)'), ...(d.malzonekOtrzymal === 'tak' ? wierszeDni(d, 'malzonek') : [])]
          : bezMalzonka(d) ? ['Nie mam małżonka: X'] : ['Zostaw puste: małżonek jest drugim rodzicem dziecka.'],
    },
    {
      tytul: 'Dane innego członka rodziny',
      wiersze: [d.innyCzlonek === 'tak'
        ? 'Inny członek rodziny też dostał zasiłek opiekuńczy w tym roku: wpisz w druku jego dane i liczbę dni.'
        : 'Zostaw puste: nikt inny z rodziny nie dostał w tym roku zasiłku opiekuńczego.'],
    },
    { tytul: 'Podpis', wiersze: ['Data, miejscowość i Twój podpis: wpisujesz ręcznie na druku.'] },
  ];
}

export const Z15: Kreator = {
  id: 'zus-z15',
  symbol: 'Z-15',
  naglowek: 'Zasiłek opiekuńczy: wniosek Z-15',
  opis: 'Opiekujesz się chorym dzieckiem albo innym członkiem rodziny? Przygotuj dane do wniosku Z-15. Od 24 października 2026 jeden druk zastępuje Z-15A i Z-15B.',
  wstep: [
    { tytul: 'Ile dni w roku', tresc: 'Do 60 dni na zdrowe dziecko do 8 lat albo chore do 14 lat. Do 30 dni na dziecko z niepełnosprawnością po tych granicach wieku, do 18 lat. Do 14 dni na chore dziecko po 14. roku życia albo innego chorego członka rodziny. Razem najwyżej 60 dni, wspólnie dla całej rodziny.' },
    { tytul: 'Kto dostanie', tresc: 'Osoba z ubezpieczeniem chorobowym, od pierwszego dnia ubezpieczenia, gdy nikt inny z rodziny nie może zapewnić opieki. Przy chorym dziecku do 2 lat ten warunek nie obowiązuje.' },
    { tytul: 'Chora osoba dorosła albo dziecko po 14. roku życia', tresc: 'Musicie mieszkać razem w jednym gospodarstwie domowym w czasie opieki.' },
  ],
  kroki: [
    { id: 'ty', tytul: 'Twoje dane', pola: [...polaOsoby(), ...polaAdresu()] },
    {
      id: 'platnik', tytul: 'Płatnik składek i wypłata', opis: 'Płatnik to Twój pracodawca albo zleceniodawca. Prowadzisz firmę: wpisz dane swojej firmy.',
      pola: [...polaPlatnika(), POLE_RACHUNKU],
    },
    {
      id: 'opieka', tytul: 'Opieka', sprawdz: sprawdzOkres,
      pola: [
        {
          typ: 'wybor', klucz: 'kto', etykieta: 'Kim się opiekujesz?', wymagane: true,
          opcje: [{ wartosc: 'dziecko', etykieta: 'Dziecko' }, { wartosc: 'malzonek', etykieta: 'Małżonek' }, { wartosc: 'inna', etykieta: 'Inny członek rodziny' }],
        },
        ...polaOsoby('osoba', { widoczne: d => Boolean(d.kto) }),
        { typ: 'tekst', klucz: 'pokrewienstwo', etykieta: 'Kim jest dla Ciebie ta osoba?', przyklad: 'np. matka, teść, brat', wymagane: true, widoczne: d => d.kto === 'inna' },
        {
          typ: 'wybor', klucz: 'orzeczenie', etykieta: 'Czy dziecko ma orzeczenie o niepełnosprawności, o które pyta druk?', wymagane: true, opcje: TAK_NIE, widoczne: dziecko,
          podpowiedz: 'Chodzi o znaczny stopień niepełnosprawności albo orzeczenie ze wskazaniem stałej lub długotrwałej opieki albo pomocy innej osoby.',
        },
        { typ: 'data', klucz: 'dataOd', etykieta: 'Opieka od', wymagane: true },
        { typ: 'data', klucz: 'dataDo', etykieta: 'Opieka do', wymagane: true },
        { typ: 'tekst', klucz: 'zwolnienie', etykieta: 'Seria i numer zwolnienia', podpowiedz: 'Jeśli pamiętasz. Elektroniczne zwolnienie ZUS już ma.' },
      ],
    },
    {
      id: 'oswiadczenia', tytul: 'Oświadczenia',
      sprawdz: d => (!dziecko(d) && !d.wspolneGospodarstwo ? ['Odpowiedz, czy mieszkasz z tą osobą w jednym gospodarstwie domowym.'] : []),
      pola: [
        { typ: 'wybor', klucz: 'domownik', etykieta: 'Czy jest domownik, który może zapewnić opiekę w tym czasie?', wymagane: true, opcje: TAK_NIE, podpowiedz: 'Nie liczy się osoba chora, całkowicie niezdolna do pracy, prowadząca firmę ani odpoczywająca po nocnej zmianie na etacie.' },
        { typ: 'tekst', klucz: 'domownikDni', etykieta: 'W jakich dniach może to zrobić?', przyklad: 'np. 12 i 13 stycznia', wymagane: true, widoczne: d => d.domownik === 'tak' },
        { typ: 'wybor', klucz: 'wspolneGospodarstwo', etykieta: 'Czy mieszkasz z tą osobą w jednym gospodarstwie domowym?', podpowiedz: 'Pytanie z druku dla dziecka po 14. roku życia i chorego członka rodziny. Przy młodszym dziecku pomiń.', opcje: TAK_NIE },
        {
          typ: 'wybor', klucz: 'zmianaPlatnika', etykieta: 'Czy w tym roku zmienił się płatnik i poprzedni wypłacił Ci zasiłek opiekuńczy?', wymagane: true,
          opcje: [{ wartosc: 'bez-zmiany', etykieta: 'Płatnik się nie zmienił' }, { wartosc: 'nie', etykieta: 'Zmienił się, bez zasiłku' }, { wartosc: 'tak', etykieta: 'Zmienił się, był zasiłek' }],
        },
        ...polaDni('poprzedni', d => d.zmianaPlatnika === 'tak'),
      ],
    },
    {
      id: 'rodzina', tytul: 'Rodzina', opis: 'ZUS sprawdza, ile dni zasiłku opiekuńczego wzięła już w tym roku Twoja rodzina.',
      pola: [
        { typ: 'wybor', klucz: 'drugiZnany', etykieta: 'Czy drugi rodzic dziecka jest znany?', wymagane: true, opcje: TAK_NIE, widoczne: dziecko },
        ...polaOsoby('drugi', { widoczne: drugiRodzicZnany }).map(p => ({ ...p, etykieta: `Drugi rodzic: ${p.etykieta}` })),
        { typ: 'wybor', klucz: 'drugiOtrzymal', etykieta: 'Czy drugi rodzic dostał w tym roku zasiłek opiekuńczy?', wymagane: true, opcje: TAK_NIE, widoczne: drugiRodzicZnany },
        ...polaDni('drugi', d => drugiRodzicZnany(d) && d.drugiOtrzymal === 'tak'),
        { typ: 'wybor', klucz: 'maMalzonka', etykieta: 'Czy masz małżonka?', wymagane: true, opcje: TAK_NIE, widoczne: d => d.kto === 'inna' },
        {
          typ: 'wybor', klucz: 'malzonekRodzic', etykieta: 'Czy Twój małżonek jest rodzicem tego dziecka?', wymagane: true, widoczne: dziecko,
          opcje: [...TAK_NIE, { wartosc: 'brak', etykieta: 'Nie mam małżonka' }],
        },
        ...polaOsoby('malzonek', { widoczne: malzonekWDruku }).map(p => ({ ...p, etykieta: `Małżonek: ${p.etykieta}` })),
        { typ: 'wybor', klucz: 'malzonekOtrzymal', etykieta: 'Czy małżonek dostał w tym roku zasiłek opiekuńczy?', wymagane: true, opcje: TAK_NIE, widoczne: d => malzonekWDruku(d) || d.kto === 'malzonek' },
        ...polaDni('malzonek', d => (malzonekWDruku(d) || d.kto === 'malzonek') && d.malzonekOtrzymal === 'tak'),
        { typ: 'wybor', klucz: 'innyCzlonek', etykieta: 'Czy ktoś jeszcze z rodziny dostał w tym roku zasiłek opiekuńczy?', podpowiedz: 'Np. babcia albo dziadek dziecka.', wymagane: true, opcje: TAK_NIE },
      ],
    },
  ],
  tytulKarty: 'Dane do wniosku Z-15 o zasiłek opiekuńczy',
  sekcje,
  jakZlozyc: [
    'Złóż wniosek u pracodawcy albo zleceniodawcy. Gdy zasiłek wypłaca ZUS, wniosek trafia do ZUS, także przez eZUS.',
    'Zwolnienie na opiekę lekarz wysyła elektronicznie. Przy zamkniętym żłobku, przedszkolu albo szkole dołącz swoje oświadczenie o nieprzewidzianym zamknięciu.',
    'Gdy zasiłek wypłaca ZUS, pracodawca dołącza zaświadczenie Z-3, a zleceniodawca Z-3a. Prowadząc firmę, nie dołączasz zaświadczenia płatnika.',
    'Nie zwlekaj: roszczenie przedawnia się po 6 miesiącach od ostatniego dnia, za który należy się zasiłek.',
  ],
  linki: [
    EZUS,
    { etykieta: 'Druk Z-15 na zus.pl', adres: 'https://www.zus.pl/pl/-/oswiadczenie-zus-z-15' },
  ],
};
