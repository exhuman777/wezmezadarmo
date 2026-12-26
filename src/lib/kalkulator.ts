import type { UserProfile } from '@/engine/types';

/**
 * Pytania kalkulatora na stronie głównej i profil, który z nich powstaje. Wartości odpowiedzi muszą być te same,
 * których szukają wymagania świadczeń (src/engine/benefits): pilnuje tego src/lib/__tests__/kalkulator.test.ts.
 * Nowe pytanie albo odpowiedź = poprawka w polityce prywatności (tabela danych i punkt o AI).
 */
export interface QualifyingQuestion {
  id: string;
  question: string;
  /** Krótka informacja pod pytaniem, np. przy danych o zdrowiu (opis: /polityka-prywatnosci#ai-na-stronie). */
  uwaga?: string;
  options: { label: string; value: string }[];
  profileKey: keyof UserProfile;
  /** Można zaznaczyć kilka odpowiedzi (przycisk „Dalej”); zwraca, ile najwyżej. Bez tego pola pytanie ma jedną odpowiedź. */
  ileNajwyzej?: (profil: Partial<UserProfile>) => number;
  /** Pytanie tylko dla części osób; bez tego pola pytamy każdego. */
  gdy?: (profil: Partial<UserProfile>) => boolean;
}

/** Rodzicielskie świadczenie uzupełniające (Mama 4+): kobiety od 60, mężczyźni od 65 lat. Młodszych o to nie pytamy. */
const wiekMama4 = (p: Partial<UserProfile>) => (p.wiek ?? 0) >= (p.plec === 'M' ? 65 : 60);

/**
 * Przedziały wieku dzieci tak, jak dzielą je warunki świadczeń: do roku, 12-35 miesięcy, 3 lata (żłobek do końca roku
 * szkolnego), 6 lat (pierwsza klasa) i szkoła. Wartość to wiek wpisywany do profilu.
 */
const WIEK_DZIECKA = [
  { label: 'Poniżej roku', value: '0' },
  { label: 'Rok lub 2 lata', value: '1' },
  { label: '3 lata', value: '3' },
  { label: '4-5 lat', value: '5' },
  { label: '6 lat', value: '6' },
  { label: '7-17 lat', value: '17' },
];
/** Odpowiedź „4 lub więcej”: dzieci może być tyle, ile przedziałów, więc nie ograniczamy zaznaczania. */
const NAJWIECEJ_DZIECI = 4;

export const PYTANIA: QualifyingQuestion[] = [
  {
    id: 'stanCywilny',
    question: 'Jaki jest Twój stan cywilny?',
    options: [
      { label: 'Wolny/wolna', value: 'wolny' },
      { label: 'W związku małżeńskim', value: 'malzenstwo' },
      { label: 'Rozwiedziony/a', value: 'rozwiedziony' },
      { label: 'Wdowiec/wdowa', value: 'wdowiec' },
    ],
    profileKey: 'stanCywilny',
  },
  {
    id: 'liczbaDzieci',
    question: 'Ile masz dzieci poniżej 18 roku życia?',
    options: [
      { label: 'Brak', value: '0' },
      { label: '1', value: '1' },
      { label: '2', value: '2' },
      { label: '3', value: '3' },
      { label: '4 lub więcej', value: '4' },
    ],
    profileKey: 'liczbaDzieci',
  },
  {
    id: 'wiekDziecka',
    question: 'Ile lat ma Twoje dziecko?',
    options: WIEK_DZIECKA,
    profileKey: 'wiekDzieci',
    gdy: (p) => p.liczbaDzieci === 1,
  },
  {
    id: 'wiekDzieci',
    question: 'W jakim wieku są Twoje dzieci?',
    options: WIEK_DZIECKA,
    profileKey: 'wiekDzieci',
    ileNajwyzej: (p) => ((p.liczbaDzieci ?? 0) >= NAJWIECEJ_DZIECI ? WIEK_DZIECKA.length : p.liczbaDzieci ?? 1),
    gdy: (p) => (p.liczbaDzieci ?? 0) > 1,
  },
  {
    id: 'wychowaneCzworo',
    question: 'Czy wychowałeś/aś co najmniej czworo dzieci? Liczą się też dorosłe.',
    options: [
      { label: 'Nie', value: 'false' },
      { label: 'Tak', value: 'true' },
    ],
    profileKey: 'wychowaneCzworo',
    gdy: wiekMama4,
  },
  {
    id: 'dochodMiesiecznie',
    question: 'Jaki jest miesięczny dochód netto Twojego gospodarstwa domowego?',
    options: [
      { label: 'Poniżej 2000 PLN', value: '1500' },
      { label: '2000-4000 PLN', value: '3000' },
      { label: '4000-7000 PLN', value: '5500' },
      { label: 'Powyżej 7000 PLN', value: '9000' },
    ],
    profileKey: 'dochodMiesiecznie',
  },
  {
    id: 'zatrudnienie',
    question: 'Jaki jest Twój status zatrudnienia?',
    options: [
      { label: 'Umowa o pracę', value: 'umowa_o_prace' },
      { label: 'Działalność gospodarcza', value: 'dzialalnosc' },
      { label: 'Umowa zlecenie/dzieło', value: 'umowa_zlecenie' },
      { label: 'Bezrobotny/a', value: 'bezrobotny' },
      { label: 'Emeryt/rencista', value: 'emeryt' },
      { label: 'Gospodarstwo rolne', value: 'rolnik' },
    ],
    profileKey: 'zatrudnienie',
  },
  {
    id: 'niepelnosprawnosc',
    question: 'Czy posiadasz orzeczenie o niepełnosprawności?',
    uwaga: 'To dane o zdrowiu. Posłużą tylko do dopasowania świadczeń na naszym serwerze: nie wysyłamy ich do AI i nie zapisujemy. Podając stopień, zgadzasz się na to. Nie chcesz? Wybierz „Nie”.',
    options: [
      { label: 'Nie', value: 'brak' },
      { label: 'Lekki stopień', value: 'lekki' },
      { label: 'Umiarkowany stopień', value: 'umiarkowany' },
      { label: 'Znaczny stopień', value: 'znaczny' },
    ],
    profileKey: 'niepelnosprawnosc',
  },
  {
    id: 'wlasnosc',
    question: 'Jaka jest Twoja sytuacja mieszkaniowa?',
    options: [
      { label: 'Własne mieszkanie', value: 'mieszkanie' },
      { label: 'Własny dom', value: 'dom' },
      { label: 'Wynajem', value: 'wynajem' },
      { label: 'Zamieszkanie z rodziną', value: 'rodzina' },
    ],
    profileKey: 'wlasnosc',
  },
  {
    id: 'wojewodztwo',
    question: 'W jakim województwie mieszkasz?',
    options: [
      { label: 'Dolnośląskie', value: 'dolnoslaskie' },
      { label: 'Kujawsko-pomorskie', value: 'kujawsko-pomorskie' },
      { label: 'Lubelskie', value: 'lubelskie' },
      { label: 'Lubuskie', value: 'lubuskie' },
      { label: 'Łódzkie', value: 'lodzkie' },
      { label: 'Małopolskie', value: 'malopolskie' },
      { label: 'Mazowieckie', value: 'mazowieckie' },
      { label: 'Opolskie', value: 'opolskie' },
      { label: 'Podkarpackie', value: 'podkarpackie' },
      { label: 'Podlaskie', value: 'podlaskie' },
      { label: 'Pomorskie', value: 'pomorskie' },
      { label: 'Śląskie', value: 'slaskie' },
      { label: 'Świętokrzyskie', value: 'swietokrzyskie' },
      { label: 'Warmińsko-mazurskie', value: 'warminsko-mazurskie' },
      { label: 'Wielkopolskie', value: 'wielkopolskie' },
      { label: 'Zachodniopomorskie', value: 'zachodniopomorskie' },
    ],
    profileKey: 'wojewodztwo',
  },
  {
    id: 'ciaza',
    question: 'Czy ktoś w Twoim gospodarstwie domowym jest w ciąży?',
    uwaga: 'To dane o zdrowiu. Posłużą tylko do dopasowania świadczeń na naszym serwerze: nie wysyłamy ich do AI i nie zapisujemy. Wybierając „Tak”, zgadzasz się na to. Nie chcesz? Wybierz „Nie”.',
    options: [
      { label: 'Nie', value: 'false' },
      { label: 'Tak', value: 'true' },
    ],
    profileKey: 'ciaza',
  },
  {
    id: 'student',
    question: 'Czy jesteś studentem/studentką?',
    options: [
      { label: 'Nie', value: 'false' },
      { label: 'Tak', value: 'true' },
    ],
    profileKey: 'student',
  },
  {
    id: 'rolnik',
    question: 'Czy jesteś ubezpieczony/a w KRUS (rolnik)?',
    options: [
      { label: 'Nie', value: 'false' },
      { label: 'Tak', value: 'true' },
    ],
    profileKey: 'rolnik',
  },
  {
    id: 'bezrobotnyZarejestrowany',
    question: 'Czy jesteś zarejestrowany/a jako bezrobotny/a w urzędzie pracy (PUP)?',
    options: [
      { label: 'Nie', value: 'false' },
      { label: 'Tak', value: 'true' },
    ],
    profileKey: 'bezrobotnyZarejestrowany',
  },
];

/** Pytania dla tej osoby. Pytania warunkowe stoją za tymi, od których zależą, więc cofanie się nie zmienia kolejności. */
export function pytaniaDla(profil: Partial<UserProfile>): QualifyingQuestion[] {
  return PYTANIA.filter((q) => !q.gdy || q.gdy(profil));
}

/** Wiek każdego dziecka z zaznaczonych przedziałów. Dzieci więcej niż przedziałów: pozostałe są w którymś z tych samych, wpisujemy najstarszy. */
function wiekiDzieci(liczba: number, zaznaczone: number[] = [17]): number[] {
  const wieki = [...zaznaczone].sort((a, b) => a - b);
  return Array.from({ length: Math.max(liczba, wieki.length) }, (_, i) => wieki[Math.min(i, wieki.length - 1)]);
}

const LICZBY: ReadonlySet<keyof UserProfile> = new Set(['liczbaDzieci', 'dochodMiesiecznie']);
const TAK_NIE: ReadonlySet<keyof UserProfile> = new Set(['ciaza', 'student', 'rolnik', 'bezrobotnyZarejestrowany', 'wychowaneCzworo']);

/** Dopisuje odpowiedź do profilu (kilka zaznaczonych: wartości po przecinku) i przelicza to, co od niej zależy (wiek dzieci, dochód na osobę). */
export function zapiszOdpowiedz(profil: Partial<UserProfile>, klucz: keyof UserProfile, wartosc: string): Partial<UserProfile> {
  const nowy: Partial<UserProfile> = { ...profil };
  if (klucz === 'wiekDzieci') {
    nowy.wiekDzieci = wiekiDzieci(profil.liczbaDzieci ?? 1, wartosc.split(',').map(Number));
  } else {
    const odpowiedz = LICZBY.has(klucz) ? parseInt(wartosc, 10) : TAK_NIE.has(klucz) ? wartosc === 'true' : wartosc;
    Object.assign(nowy, { [klucz]: odpowiedz });
  }
  // nowa liczba dzieci unieważnia wiek podany wcześniej (powrót do poprzedniego pytania)
  if (klucz === 'liczbaDzieci') delete nowy.wiekDzieci;

  if (nowy.dochodMiesiecznie != null) {
    const osoby = 1 + (nowy.liczbaDzieci ?? 0) + (nowy.stanCywilny === 'malzenstwo' ? 1 : 0);
    nowy.dochodNaOsobe = Math.round(nowy.dochodMiesiecznie / osoby);
  }
  return nowy;
}

/** Profil z odpowiedzi do tej pory; brakujące pola dostają te same wartości domyślne co w pełnym sprawdzeniu. */
export function pelnyProfil(p: Partial<UserProfile>): UserProfile {
  const liczbaDzieci = p.liczbaDzieci ?? 0;
  return {
    wiek: p.wiek ?? 30,
    plec: p.plec ?? 'K',
    stanCywilny: p.stanCywilny ?? 'wolny',
    liczbaDzieci,
    wiekDzieci: liczbaDzieci === 0 ? [] : p.wiekDzieci?.length ? p.wiekDzieci : wiekiDzieci(liczbaDzieci),
    wychowaneCzworo: wiekMama4(p) && (p.wychowaneCzworo ?? false),
    dochodMiesiecznie: p.dochodMiesiecznie ?? 5000,
    dochodNaOsobe: p.dochodNaOsobe ?? 5000,
    zatrudnienie: p.zatrudnienie ?? 'umowa_o_prace',
    niepelnosprawnosc: p.niepelnosprawnosc ?? 'brak',
    wlasnosc: p.wlasnosc ?? 'mieszkanie',
    wojewodztwo: p.wojewodztwo ?? 'inne',
    // z CEIDG (NIP na starcie) albo z odpowiedzi o pracy
    prowadzDzialalnosc: Boolean(p.prowadzDzialalnosc) || p.zatrudnienie === 'dzialalnosc',
    pierwszaDzialalnosc: p.pierwszaDzialalnosc ?? false,
    dataDzialalnosci: p.dataDzialalnosci,
    pkd: p.pkd,
    ciaza: p.ciaza ?? false,
    student: p.student ?? false,
    emeryt: p.zatrudnienie === 'emeryt',
    rolnik: p.rolnik ?? false,
    bezrobotnyZarejestrowany: p.bezrobotnyZarejestrowany ?? false,
  };
}
