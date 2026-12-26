import { Benefit } from '../types';

export const ENERGIA: Benefit[] = [
  {
    id: 'bon-energetyczny', nazwa: 'Bon energetyczny (zakończony)',
    opis: 'PROGRAM ZAKOŃCZONY. Bon energetyczny był jednorazowym świadczeniem pieniężnym na pokrycie kosztów energii dla gospodarstw domowych o niskich dochodach. Ministerstwo Klimatu potwierdziło, że program nie będzie kontynuowany w 2025 ani 2026 roku - istniał wyłącznie w edycji 2024. Kwoty w edycji 2024: 1 osoba 300 PLN, 2-3 osoby 400 PLN, 4-5 osób 500 PLN, 6+ osób 600 PLN, a przy ogrzewaniu prądem odpowiednio 600, 800, 1000 i 1200 PLN. Progi dochodowe: 2500 PLN netto/os. (jednoosobowe), 1700 PLN netto/os. (wieloosobowe). Wnioski przyjmowano w urzędach gmin od 1 sierpnia do 30 września 2024 r. Dla osób w trudnej sytuacji energetycznej dostępny jest dodatek mieszkaniowy w gminie i zasiłek celowy na opał w MOPS. Nabór na bon ciepłowniczy zakończył się 31 sierpnia 2026.',
    kategoria: 'ENERGIA',
    zakonczony: true,
    kwota: '300-1200 PLN (ostatnia edycja 2024)', kwotaMin: 300, kwotaMax: 1200,
    czestotliwosc: 'jednorazowo (ostatnia edycja 2024)',
    wymagania: { dochodMax: 2500 },
    wykluczenia: [
      { opis: 'PROGRAM ZAKOŃCZONY. Brak edycji w 2025 i 2026 roku - Ministerstwo Klimatu nie kontynuuje programu.', sprawdz: 'program_aktywny' },
    ],
    wniosek: {
      kanal: ['URZAD_GMINY'],
      dokumenty: ['Dowód osobisty', 'Zaświadczenie o dochodach lub PIT', 'Numer konta bankowego'],
      kroki: [
        'UWAGA: Program zakończony, nowe wnioski nie są przyjmowane',
        'Ostatnie wnioski przyjmowano w 2024 roku w urzędach gmin',
        'Dla wsparcia energetycznego sprawdź: dodatek mieszkaniowy w gminie lub zasiłek celowy w MOPS',
      ],
      terminRealizacji: 'Program zakończony, brak nowych naborów',
      pulapki: [
        'Program istniał wyłącznie w edycji 2024. Nie będzie kontynuowany w 2026 roku',
        'Ministerstwo Klimatu potwierdziło brak kontynuacji na 2025/2026',
        'Alternatywa: dodatek mieszkaniowy w gminie, zasiłek celowy na opał w MOPS',
      ],
      odwolanie: 'Nie dotyczy (program zakończony)',
    },
    zrodloUrl: 'https://www.gov.pl/web/gov/zloz-wniosek-o-wyplate-bonu-energetycznego',
    zrodloNazwa: 'Ministerstwo Klimatu (program zakończony)', dataWeryfikacji: '2026-12-26', dataWaznosci: '2027-12-31',
  },
  {
    id: 'bon-cieplowniczy', nazwa: 'Bon ciepłowniczy (zakończony)',
    opis: 'PROGRAM ZAKOŃCZONY, wniosków już nie można składać. Zamiast niego zapytaj w gminie o dodatek mieszkaniowy, a w MOPS o zasiłek celowy na opał. Bon ciepłowniczy to świadczenie pieniężne dla odbiorców ciepła systemowego (podłączonych do sieci ciepłowniczej) gdzie jednoskładnikowa cena ciepła netto przekracza 170 PLN/GJ. Kwota wynosi 1000, 2000 albo 3500 PLN na gospodarstwo domowe (jednorazowo za 2026). Stawki zależą od ceny ciepła w danej taryfie: 1000 PLN gdy cena 170,01-200 PLN/GJ, 2000 PLN gdy 200,01-230 PLN/GJ, 3500 PLN gdy powyżej 230 PLN/GJ. NABÓR 2026 ZAKOŃCZONY: wnioski za 2026 r. przyjmowano od 1 lipca do 31 sierpnia 2026 r., wnioski po terminie nie są rozpatrywane. Kolejnego naboru nie ma: bon przyznawano za drugą połowę 2025 r. i za 2026 r. Wnioski składało się online (gov.pl, mObywatel lub ePUAP), w urzędzie gminy osobiście albo pocztą. Dotyczy WYŁĄCZNIE ciepła z sieci ciepłowniczej. Jeśli ogrzewasz się gazem, olejem, prądem lub węglem, ten bon Ci nie przysługiwał. Bon przysługiwał gospodarstwom domowym spełniającym kryterium dochodowe (3272,69 PLN dla 1 osoby albo 2454,52 PLN na osobę w większym gospodarstwie, powyżej progu bon malał o nadwyżkę). Częsty błąd: mylenie bonu ciepłowniczego z bonem energetycznym (bon energetyczny zakończony w 2024). Praktyczna rada: jeśli Twój wniosek złożony w terminie nadal czeka, zapytaj o niego w urzędzie gminy. Gmina ma 90 dni na rozpatrzenie kompletnego wniosku.',
    kategoria: 'ENERGIA',
    kwota: '1000-3500 PLN (ostatni nabór w 2026)', kwotaMin: 1000, kwotaMax: 3500,
    czestotliwosc: 'jednorazowo (nabory w 2025 i 2026)',
    wymagania: {},
    wykluczenia: [{ opis: 'Dotyczy odbiorców ciepła systemowego (sieć ciepłownicza)', sprawdz: 'cieplo_systemowe' }],
    wniosek: {
      kanal: ['URZAD_GMINY'],
      dokumenty: ['Dowód osobisty', 'Zaświadczenie ze spółdzielni albo od zarządcy o cieple systemowym i jego cenie (niepotrzebne przy własnej umowie z przedsiębiorstwem ciepłowniczym)'],
      kroki: [
        'UWAGA: nabór za 2026 r. zakończył się 31 sierpnia 2026 r. Kolejny nabór nie jest prowadzony',
        'Sprawdź czy jesteś odbiorcą ciepła systemowego (sieć ciepłownicza)',
        'Pobierz formularz wniosku z urzędu gminy w terminie naboru',
        'Wniosek złożony w terminie nadal czeka? Zapytaj o niego w urzędzie gminy',
      ],
      terminRealizacji: 'do 90 dni od złożenia kompletnego wniosku; nabór za 2026 r. trwał od 1 lipca do 31 sierpnia 2026',
      pulapki: [
        'Nabór za 2026 r. zakończony 31 sierpnia 2026, wniosek po terminie nie zostanie rozpatrzony',
        'Dotyczy TYLKO ciepła systemowego (sieć ciepłownicza), nie dotyczy gazu, oleju czy prądu',
        'Kwota zależała od ceny ciepła w taryfie i dochodu, a nie od liczby osób w gospodarstwie',
      ],
      odwolanie: 'Odwołanie do SKO',
    },
    zrodloUrl: 'https://www.gov.pl/web/energia/informacje-o-bonie-cieplowniczym',
    zrodloNazwa: 'Ministerstwo Energii', dataWeryfikacji: '2026-12-26', dataWaznosci: '2027-03-31',
    zakonczony: true,
  },
];
