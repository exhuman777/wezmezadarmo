import {
  EZUS, POLE_RACHUNKU, TAK_NIE, polaAdresu, polaOsoby, takNie, wiersz, wierszJesli, wierszRachunku, wierszeAdresu, wierszeOsoby,
  type DaneKarty, type Kreator, type SekcjaKarty,
} from '../karta';

/** EMP: wniosek o emeryturę (wzór z 10.01.2026). ERPO dotyczy tylko ponownego przeliczenia emerytury, którą ktoś już ma. Sprawdzone 26.12.2026. */

function sekcje(d: DaneKarty): SekcjaKarty[] {
  return [
    {
      tytul: 'Dane wnioskodawcy',
      wiersze: [
        ...wierszeOsoby(d),
        ...(d.maPesel === 'tak' ? [wiersz('Data urodzenia', d.urodzenie)] : []),
        wiersz('Nazwisko rodowe', d.nazwiskoRodowe), ...wierszJesli('Poprzednie nazwiska', d.poprzednieNazwiska),
        wiersz('Imię ojca', d.imieOjca), wiersz('Płeć', d.plec === 'K' ? 'kobieta' : d.plec === 'M' ? 'mężczyzna' : ''),
      ],
    },
    { tytul: 'Adres', wiersze: [...wierszeAdresu(d), ...(d.innyAdres === 'tak' ? [wiersz('Adres do korespondencji', d.adresKorespondencji)] : [])] },
    {
      tytul: 'Oświadczenia',
      wiersze: [
        wiersz('Pobieram albo mam ustalone inne świadczenie', takNie(d.inneSwiadczenie)),
        ...(d.inneSwiadczenie === 'tak' ? [wiersz('Jakie, kto wypłaca i numer', d.inneSwiadczenieOpis)] : []),
        wiersz('Mam ustalone prawo do świadczenia pielęgnacyjnego', takNie(d.pielegnacyjne)),
        wiersz('Pracuję na umowę o pracę', takNie(d.praca)),
        ...(d.praca === 'tak' ? [wiersz('Data rozwiązania umowy, jeśli znana', d.dataRozwiazania)] : []),
        wiersz('Osiągam przychód z pracy albo działalności', takNie(d.przychod)),
        wiersz('Mam okresy ubezpieczenia albo pracy za granicą', takNie(d.zagranica)),
        ...(d.zagranica === 'tak' ? [wiersz('Państwa i lata', d.zagranicaOpis)] : []),
      ],
    },
    { tytul: 'Sposób wypłaty', wiersze: [wierszRachunku(d)] },
    {
      tytul: 'Załączniki do zebrania',
      wiersze: [
        'ERP-6: informacja o okresach składkowych i nieskładkowych',
        'ERP-7: zaświadczenie o zatrudnieniu i wynagrodzeniu, za lata, których nie ma na koncie w ZUS',
        'Świadectwa pracy i inne dokumenty o zatrudnieniu',
        ...(d.zagranica === 'tak' ? ['EMZ: załącznik o okresach ubezpieczenia za granicą'] : []),
        ...(d.praca === 'tak' ? ['Świadectwo pracy po rozwiązaniu umowy: bez niego ZUS przyzna emeryturę, ale wstrzyma wypłatę'] : []),
      ],
    },
    { tytul: 'Podpis', wiersze: ['Data i Twój podpis: wpisujesz ręcznie na druku.'] },
  ];
}

export const EMP: Kreator = {
  id: 'zus-emp',
  symbol: 'EMP',
  naglowek: 'Emerytura: wniosek EMP',
  opis: 'Zbliża się wiek emerytalny? Zbierz dane i dokumenty do wniosku EMP. Druk ERPO, który bywa mylony z tym wnioskiem, służy tylko do przeliczenia emerytury już przyznanej.',
  wstep: [
    { tytul: 'Kiedy', tresc: 'Wiek emerytalny to 60 lat dla kobiet i 65 lat dla mężczyzn. Wniosek złożysz najwcześniej 30 dni przed urodzinami.' },
    { tytul: 'Praca a wypłata', tresc: 'Żeby ZUS wypłacał emeryturę, trzeba rozwiązać umowę o pracę, choćby na jeden dzień. Potem można znów pracować.' },
    { tytul: 'Co przygotować', tresc: 'Druk ERP-6 z okresami pracy, zaświadczenia ERP-7 albo świadectwa pracy, a przy pracy za granicą także załącznik EMZ.' },
  ],
  kroki: [
    {
      id: 'ty', tytul: 'Twoje dane',
      pola: [
        ...polaOsoby(),
        { typ: 'data', klucz: 'urodzenie', etykieta: 'Data urodzenia', wymagane: true, widoczne: d => d.maPesel === 'tak' },
        { typ: 'tekst', klucz: 'nazwiskoRodowe', etykieta: 'Nazwisko rodowe', wymagane: true },
        { typ: 'tekst', klucz: 'poprzednieNazwiska', etykieta: 'Poprzednie nazwiska', podpowiedz: 'Tylko jeśli były.' },
        { typ: 'tekst', klucz: 'imieOjca', etykieta: 'Imię ojca', wymagane: true },
        { typ: 'wybor', klucz: 'plec', etykieta: 'Płeć', wymagane: true, opcje: [{ wartosc: 'K', etykieta: 'Kobieta' }, { wartosc: 'M', etykieta: 'Mężczyzna' }] },
      ],
    },
    {
      id: 'adres', tytul: 'Adres i wypłata',
      pola: [
        ...polaAdresu(),
        { typ: 'wybor', klucz: 'innyAdres', etykieta: 'Czy listy mają przychodzić pod inny adres?', wymagane: true, opcje: TAK_NIE },
        { typ: 'tekst', klucz: 'adresKorespondencji', etykieta: 'Adres do korespondencji', przyklad: 'ulica i numer, kod, miejscowość', wymagane: true, widoczne: d => d.innyAdres === 'tak' },
        { ...POLE_RACHUNKU, podpowiedz: 'Dobrowolnie. Bez numeru rachunku ZUS wypłaca emeryturę pod adresem zamieszkania.' },
      ],
    },
    {
      id: 'oswiadczenia', tytul: 'Oświadczenia',
      pola: [
        { typ: 'wybor', klucz: 'inneSwiadczenie', etykieta: 'Czy masz już inną emeryturę, rentę albo zasiłek?', wymagane: true, opcje: TAK_NIE },
        { typ: 'tekst', klucz: 'inneSwiadczenieOpis', etykieta: 'Jakie to świadczenie i kto je wypłaca?', przyklad: 'np. renta rodzinna, ZUS Lublin, numer', wymagane: true, widoczne: d => d.inneSwiadczenie === 'tak' },
        { typ: 'wybor', klucz: 'pielegnacyjne', etykieta: 'Czy masz prawo do świadczenia pielęgnacyjnego?', wymagane: true, opcje: TAK_NIE },
        { typ: 'wybor', klucz: 'praca', etykieta: 'Czy pracujesz na umowę o pracę?', wymagane: true, opcje: TAK_NIE },
        { typ: 'data', klucz: 'dataRozwiazania', etykieta: 'Kiedy umowa się rozwiąże?', podpowiedz: 'Jeśli już wiesz.', widoczne: d => d.praca === 'tak' },
        { typ: 'wybor', klucz: 'przychod', etykieta: 'Czy osiągasz przychód z pracy, zlecenia albo firmy?', wymagane: true, opcje: TAK_NIE },
        { typ: 'wybor', klucz: 'zagranica', etykieta: 'Czy masz okresy pracy albo ubezpieczenia za granicą?', wymagane: true, opcje: TAK_NIE },
        { typ: 'tekst', klucz: 'zagranicaOpis', etykieta: 'Jakie państwa i lata?', przyklad: 'np. Niemcy 2004-2009', wymagane: true, widoczne: d => d.zagranica === 'tak' },
      ],
    },
  ],
  tytulKarty: 'Dane do wniosku EMP o emeryturę',
  sekcje,
  jakZlozyc: [
    'Złóż wniosek przez eZUS, osobiście w ZUS albo pocztą, najwcześniej 30 dni przed ukończeniem wieku emerytalnego.',
    'Karta pomaga zebrać dane. Druk EMP ma więcej pytań, na przykład o zakres wniosku i sposób odbioru decyzji.',
    'Emeryturę dostaniesz najwcześniej od miesiąca, w którym złożysz wniosek, dlatego nie odkładaj go na później.',
  ],
  linki: [
    EZUS,
    { etykieta: 'Druk EMP na zus.pl', adres: 'https://www.zus.pl/pl/-/wniosek-zus-rp-1' },
  ],
};
