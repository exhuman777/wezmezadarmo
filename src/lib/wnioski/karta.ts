/**
 * Kreator „karty danych” do wniosku ZUS: opis pól, sprawdzenie danych i treść karty (podgląd, schowek, PDF).
 *
 * ZUS wymienia druki kilka razy w roku (24.10.2026: jeden Z-15 zamiast Z-15a i Z-15b, nowy ZAS-53), więc nie
 * wypełniamy kopii druku na naszym serwerze. Karta ma dane w kolejności pól druku, a druk jest zawsze prosto z zus.pl.
 * Ten sam opis czyta strona (src/components/wnioski/KreatorKarty.tsx) i API PDF (src/app/api/pdf/route.ts).
 */

/** Klucz pola -> wpisany tekst. */
export type DaneKarty = Record<string, string>;

export interface Opcja {
  wartosc: string;
  etykieta: string;
}

interface PoleWspolne {
  klucz: string;
  etykieta: string;
  podpowiedz?: string;
  wymagane?: boolean;
  /** Pole obowiązkowe tylko przy części odpowiedzi. */
  wymaganeGdy?: (d: DaneKarty) => boolean;
  /** Pole pokazujemy (i sprawdzamy) tylko, gdy warunek jest spełniony. */
  widoczne?: (d: DaneKarty) => boolean;
}

export type RodzajTekstu = 'pesel' | 'nip' | 'regon' | 'kod' | 'dni' | 'rachunek';

export interface PoleTekst extends PoleWspolne {
  typ: 'tekst';
  rodzaj?: RodzajTekstu;
  przyklad?: string;
}
export interface PoleData extends PoleWspolne {
  typ: 'data';
}
export interface PoleWybor extends PoleWspolne {
  typ: 'wybor';
  opcje: Opcja[];
}
export type Pole = PoleTekst | PoleData | PoleWybor;

export interface Krok {
  id: string;
  tytul: string;
  opis?: string;
  pola: Pole[];
  /** Warunki łączące kilka pól, np. „do” nie wcześniej niż „od”. */
  sprawdz?: (d: DaneKarty) => string[];
}

export interface SekcjaKarty {
  tytul: string;
  wiersze: string[];
}

export interface LinkKarty {
  etykieta: string;
  adres: string;
}

export interface Kreator {
  /** Slug strony /wnioski/<id> i formType w /api/pdf oraz /api/form-chat. */
  id: string;
  symbol: string;
  naglowek: string;
  opis: string;
  wstep: { tytul: string; tresc: string }[];
  kroki: Krok[];
  tytulKarty: string;
  sekcje: (d: DaneKarty) => SekcjaKarty[];
  jakZlozyc: string[];
  linki: LinkKarty[];
}

export const EZUS: LinkKarty = { etykieta: 'Zaloguj się do eZUS', adres: 'https://www.zus.pl/ezus/logowanie?jezyk=pl' };

export const TAK_NIE: Opcja[] = [
  { wartosc: 'tak', etykieta: 'Tak' },
  { wartosc: 'nie', etykieta: 'Nie' },
];

const MAKS_ZNAKOW = 300;

export function polaKreatora(k: Kreator): Pole[] {
  return k.kroki.flatMap(krok => krok.pola);
}

export function pusteDane(k: Kreator): DaneKarty {
  return Object.fromEntries(polaKreatora(k).map(p => [p.klucz, '']));
}

/** Tylko znane pola i tylko tekst: dane z żądania API i ze szkicu w przeglądarce. */
export function oczyscDane(k: Kreator, wejscie: unknown): DaneKarty {
  const zrodlo = wejscie && typeof wejscie === 'object' ? (wejscie as Record<string, unknown>) : {};
  const wynik = pusteDane(k);
  for (const klucz of Object.keys(wynik)) {
    const w = zrodlo[klucz];
    if (typeof w === 'string') wynik[klucz] = w.replace(/\s+/g, ' ').trim().slice(0, MAKS_ZNAKOW);
  }
  return wynik;
}

export function wymaganePole(pole: Pole, d: DaneKarty): boolean {
  return Boolean(pole.wymagane) || Boolean(pole.wymaganeGdy?.(d));
}

export function widocznePola(krok: Krok, d: DaneKarty): Pole[] {
  return krok.pola.filter(p => !p.widoczne || p.widoczne(d));
}

/** Data DD.MM.RRRR jako liczba RRRRMMDD albo null, gdy takiego dnia nie ma. */
export function dataNaLiczbe(tekst: string): number | null {
  const m = /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(tekst);
  if (!m) return null;
  const [dzien, miesiac, rok] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const data = new Date(Date.UTC(rok, miesiac - 1, dzien));
  if (data.getUTCFullYear() !== rok || data.getUTCMonth() !== miesiac - 1 || data.getUTCDate() !== dzien) return null;
  return rok * 10000 + miesiac * 100 + dzien;
}

const cyfry = (tekst: string) => tekst.replace(/[\s-]/g, '');

function suma(tekst: string, wagi: number[]): number {
  return wagi.reduce((s, waga, i) => s + waga * Number(tekst[i]), 0);
}

export function poprawnyPesel(tekst: string): boolean {
  const c = cyfry(tekst);
  return /^\d{11}$/.test(c) && (10 - (suma(c, [1, 3, 7, 9, 1, 3, 7, 9, 1, 3]) % 10)) % 10 === Number(c[10]);
}

export function poprawnyNip(tekst: string): boolean {
  const c = cyfry(tekst);
  return /^\d{10}$/.test(c) && suma(c, [6, 5, 7, 2, 3, 4, 5, 6, 7]) % 11 === Number(c[9]);
}

const SPRAWDZENIA: Record<RodzajTekstu, { dobrze: (t: string) => boolean; blad: string }> = {
  pesel: { dobrze: poprawnyPesel, blad: 'PESEL ma 11 cyfr, sprawdź, czy nie ma literówki.' },
  nip: { dobrze: poprawnyNip, blad: 'NIP ma 10 cyfr, sprawdź, czy nie ma literówki.' },
  regon: { dobrze: t => /^(\d{9}|\d{14})$/.test(cyfry(t)), blad: 'REGON ma 9 albo 14 cyfr.' },
  kod: { dobrze: t => /^\d{2}-\d{3}$/.test(t), blad: 'Kod pocztowy ma postać 00-000.' },
  dni: { dobrze: t => /^\d{1,3}$/.test(t), blad: 'Wpisz liczbę dni.' },
  rachunek: { dobrze: t => /^(PL)?\d{26}$/i.test(cyfry(t)), blad: 'Numer rachunku ma 26 cyfr.' },
};

export interface BladPola {
  /** Pole do poprawy; bez klucza, gdy błąd dotyczy kilku pól. */
  klucz?: string;
  tekst: string;
}

export function bledyKroku(krok: Krok, d: DaneKarty): BladPola[] {
  const bledy: BladPola[] = [];
  for (const pole of widocznePola(krok, d)) {
    const wartosc = (d[pole.klucz] ?? '').trim();
    if (!wartosc) {
      if (wymaganePole(pole, d)) bledy.push({ klucz: pole.klucz, tekst: `${pole.etykieta}: ${pole.typ === 'wybor' ? 'wybierz odpowiedź.' : 'uzupełnij to pole.'}` });
      continue;
    }
    if (pole.typ === 'data' && dataNaLiczbe(wartosc) === null) bledy.push({ klucz: pole.klucz, tekst: `${pole.etykieta}: wpisz istniejącą datę, np. 05.01.2027.` });
    if (pole.typ === 'tekst' && pole.rodzaj && !SPRAWDZENIA[pole.rodzaj].dobrze(wartosc)) bledy.push({ klucz: pole.klucz, tekst: `${pole.etykieta}: ${SPRAWDZENIA[pole.rodzaj].blad}` });
  }
  return [...bledy, ...(krok.sprawdz?.(d) ?? []).map(tekst => ({ tekst }))];
}

/** Wspólne sprawdzenie okresu „od - do” z kluczami dataOd i dataDo. */
export function sprawdzOkres(d: DaneKarty): string[] {
  const od = dataNaLiczbe(d.dataOd ?? '');
  const doKiedy = dataNaLiczbe(d.dataDo ?? '');
  return od !== null && doKiedy !== null && doKiedy < od ? ['Data „do” jest wcześniejsza niż data „od”.'] : [];
}

/** Wiersz karty: „Nazwa: WARTOŚĆ”; puste pole zostaje na karcie, żeby było widać, czego brakuje. */
export function wiersz(nazwa: string, wartosc: string | undefined, gdyPuste = '(nie podano)'): string {
  const w = (wartosc ?? '').trim();
  return `${nazwa}: ${w ? w.toLocaleUpperCase('pl-PL') : gdyPuste}`;
}

/** Wiersz tylko wtedy, gdy jest co wpisać. */
export function wierszJesli(nazwa: string, wartosc: string | undefined): string[] {
  return (wartosc ?? '').trim() ? [wiersz(nazwa, wartosc)] : [];
}

export function takNie(wartosc: string | undefined): string {
  return wartosc === 'tak' ? 'TAK' : wartosc === 'nie' ? 'NIE' : '';
}

/** Klucz pola osoby, np. klucz('drugi', 'imie') -> drugiImie; bez przedrostka zostaje sama nazwa. */
export function klucz(przedrostek: string, nazwa: string): string {
  return przedrostek ? `${przedrostek}${nazwa[0].toUpperCase()}${nazwa.slice(1)}` : nazwa;
}

/** Imię, nazwisko i numer PESEL, a gdy osoba go nie ma: data urodzenia i dokument (tak samo pyta druk ZUS). */
export function polaOsoby(przedrostek = '', opcje: { wymagane?: boolean; widoczne?: (d: DaneKarty) => boolean } = {}): Pole[] {
  const { wymagane = true, widoczne = () => true } = opcje;
  const k = (nazwa: string) => klucz(przedrostek, nazwa);
  const zPeselem = (d: DaneKarty) => widoczne(d) && d[k('maPesel')] === 'tak';
  const bezPeselu = (d: DaneKarty) => widoczne(d) && d[k('maPesel')] === 'nie';
  return [
    { typ: 'tekst', klucz: k('imie'), etykieta: 'Imię', wymagane, widoczne },
    { typ: 'tekst', klucz: k('nazwisko'), etykieta: 'Nazwisko', wymagane, widoczne },
    { typ: 'wybor', klucz: k('maPesel'), etykieta: 'Numer PESEL', wymagane, widoczne, opcje: [{ wartosc: 'tak', etykieta: 'Jest nadany' }, { wartosc: 'nie', etykieta: 'Nie ma numeru PESEL' }] },
    { typ: 'tekst', rodzaj: 'pesel', klucz: k('pesel'), etykieta: 'PESEL', przyklad: '11 cyfr', wymagane, widoczne: zPeselem },
    { typ: 'data', klucz: k('dataUrodzenia'), etykieta: 'Data urodzenia', wymagane, widoczne: bezPeselu },
    { typ: 'tekst', klucz: k('dokument'), etykieta: 'Rodzaj, seria i numer dokumentu', przyklad: 'np. paszport AB1234567', wymagane, widoczne: bezPeselu },
  ];
}

export function wierszeOsoby(d: DaneKarty, przedrostek = ''): string[] {
  const p = (nazwa: string) => d[klucz(przedrostek, nazwa)];
  return [
    ...(p('maPesel') === 'nie'
      ? [wiersz('Data urodzenia', p('dataUrodzenia')), wiersz('Rodzaj, seria i numer dokumentu', p('dokument'))]
      : [wiersz('PESEL', p('pesel'))]),
    wiersz('Imię', p('imie')),
    wiersz('Nazwisko', p('nazwisko')),
  ];
}

/** „Polska” wpisana w polu państwa to nadal adres w kraju. */
const adresZaGranica = (d: DaneKarty) => !['', 'polska', 'pl', 'rp'].includes((d.panstwo ?? '').trim().toLowerCase());

export function polaAdresu(): Pole[] {
  return [
    { typ: 'tekst', klucz: 'ulica', etykieta: 'Ulica', podpowiedz: 'Zostaw puste, gdy w miejscowości nie ma ulic.' },
    { typ: 'tekst', klucz: 'nrDomu', etykieta: 'Numer domu', wymagane: true },
    { typ: 'tekst', klucz: 'nrLokalu', etykieta: 'Numer lokalu' },
    { typ: 'tekst', rodzaj: 'kod', klucz: 'kod', etykieta: 'Kod pocztowy', przyklad: '00-000', wymagane: true, widoczne: d => !adresZaGranica(d) },
    { typ: 'tekst', klucz: 'kodZagraniczny', etykieta: 'Kod pocztowy za granicą', widoczne: adresZaGranica },
    { typ: 'tekst', klucz: 'miejscowosc', etykieta: 'Miejscowość', wymagane: true },
    { typ: 'tekst', klucz: 'panstwo', etykieta: 'Państwo', podpowiedz: 'Tylko gdy adres jest poza Polską.' },
    { typ: 'tekst', klucz: 'telefon', etykieta: 'Telefon', podpowiedz: 'Dobrowolnie, ułatwia ZUS kontakt z Tobą.' },
  ];
}

export function wierszeAdresu(d: DaneKarty): string[] {
  const zagranica = adresZaGranica(d);
  return [
    ...wierszJesli('Ulica', d.ulica),
    wiersz('Numer domu', d.nrDomu),
    ...wierszJesli('Numer lokalu', d.nrLokalu),
    wiersz('Kod pocztowy', zagranica ? d.kodZagraniczny : d.kod),
    wiersz('Miejscowość', d.miejscowosc),
    ...wierszJesli('Nazwa państwa', d.panstwo),
    ...wierszJesli('Numer telefonu', d.telefon),
  ];
}

/** Płatnik składek: NIP, a gdy go nie ma, kolejno REGON, PESEL albo dokument (kolejność z druków ZUS). */
export function polaPlatnika(): Pole[] {
  return [
    { typ: 'tekst', klucz: 'platnikNazwa', etykieta: 'Nazwa albo imię i nazwisko płatnika', wymagane: true },
    {
      typ: 'wybor', klucz: 'platnikNumer', etykieta: 'Który numer ma płatnik?', wymagane: true, podpowiedz: 'Druk prosi o pierwszy z listy, który jest nadany.',
      opcje: [
        { wartosc: 'nip', etykieta: 'NIP' }, { wartosc: 'regon', etykieta: 'Tylko REGON' },
        { wartosc: 'pesel', etykieta: 'Tylko PESEL' }, { wartosc: 'dokument', etykieta: 'Tylko dokument tożsamości' },
      ],
    },
    { typ: 'tekst', rodzaj: 'nip', klucz: 'platnikNip', etykieta: 'NIP płatnika', przyklad: '10 cyfr', wymagane: true, widoczne: d => d.platnikNumer === 'nip' },
    { typ: 'tekst', rodzaj: 'regon', klucz: 'platnikRegon', etykieta: 'REGON płatnika', przyklad: '9 albo 14 cyfr', wymagane: true, widoczne: d => d.platnikNumer === 'regon' },
    { typ: 'tekst', rodzaj: 'pesel', klucz: 'platnikPesel', etykieta: 'PESEL płatnika', przyklad: '11 cyfr', wymagane: true, widoczne: d => d.platnikNumer === 'pesel' },
    { typ: 'tekst', klucz: 'platnikDokument', etykieta: 'Rodzaj, seria i numer dokumentu płatnika', wymagane: true, widoczne: d => d.platnikNumer === 'dokument' },
  ];
}

export function wierszePlatnika(d: DaneKarty): string[] {
  const numer: Record<string, string[]> = {
    nip: [wiersz('NIP', d.platnikNip)],
    regon: [wiersz('REGON', d.platnikRegon)],
    pesel: [wiersz('PESEL', d.platnikPesel)],
    dokument: [wiersz('Rodzaj, seria i numer dokumentu', d.platnikDokument)],
  };
  return [...(numer[d.platnikNumer ?? ''] ?? [wiersz('NIP', '')]), wiersz('Nazwa albo imię i nazwisko', d.platnikNazwa)];
}

export const POLE_RACHUNKU: PoleTekst = {
  typ: 'tekst', rodzaj: 'rachunek', klucz: 'rachunek', etykieta: 'Numer rachunku bankowego', przyklad: '26 cyfr',
  podpowiedz: 'Dobrowolnie. Bez numeru ZUS wyśle pieniądze przekazem pocztowym.',
};

export function wierszRachunku(d: DaneKarty): string {
  return wiersz('Rachunek bankowy', d.rachunek, '(brak, wypłata przekazem pocztowym)');
}

/** Treść karty: ten sam tekst w podglądzie, schowku i PDF. */
export function sekcjeKarty(k: Kreator, d: DaneKarty): SekcjaKarty[] {
  return [
    ...k.sekcje(d),
    { tytul: 'Jak złożyć', wiersze: k.jakZlozyc.map((t, i) => `${i + 1}. ${t}`) },
    { tytul: 'Linki', wiersze: k.linki.map(l => `${l.etykieta}: ${l.adres}`) },
    { tytul: 'O tej karcie', wiersze: ['To karta z Twoimi danymi, a nie druk ZUS. Przepisz je do druku albo do wniosku w eZUS.', `Przygotowano na wezmezadarmo.com/wnioski/${k.id}`] },
  ];
}

export function tekstKarty(k: Kreator, d: DaneKarty): string {
  const sekcje = sekcjeKarty(k, d).map(s => `${s.tytul.toLocaleUpperCase('pl-PL')}\n${s.wiersze.join('\n')}`);
  return `${k.tytulKarty}\n\n${sekcje.join('\n\n')}\n`;
}

export function nazwaPliku(k: Kreator, d: DaneKarty): string {
  const osoba = `${d.imie ?? ''}-${d.nazwisko ?? ''}`
    .replace(/ł/g, 'l').replace(/Ł/g, 'L').normalize('NFD').replace(/[^a-zA-Z0-9-]/g, '').replace(/^-+|-+$/g, '');
  return `${k.symbol}-${osoba || 'dane'}.pdf`;
}
