export type BenefitCategory =
  | 'ZDROWIE'
  | 'RODZINA'
  | 'PODATKI'
  | 'BIZNES'
  | 'MIESZKANIE'
  | 'NIEPELNOSPRAWNOSC'
  | 'ENERGIA'
  | 'ZUS'
  | 'PRACA'
  | 'EDUKACJA'
  | 'SENIOR'
  | 'POMOC_SPOLECZNA'
  | 'EKOLOGIA';

export type BenefitStatus = 'PRZYSLUGUJE' | 'MOZLIWE' | 'NIE_PRZYSLUGUJE';
export type Confidence = 'WYSOKA' | 'SREDNIA' | 'NISKA';
export type Gender = 'K' | 'M';
export type ApplicationChannel = 'PUE_ZUS' | 'ZUS' | 'PRACODAWCA' | 'ePUAP' | 'EMPATIA' | 'BANK' | 'MOPS' | 'URZAD_GMINY' | 'POZ' | 'URZAD_SKARBOWY' | 'PUP' | 'PFRON' | 'KRUS' | 'UCZELNIA' | 'WFOSIGW' | 'NFZ' | 'ONLINE' | 'ARiMR' | 'BGK';

export interface BenefitRequirements {
  wiekMin?: number;
  wiekMax?: number;
  plec?: Gender | 'dowolna';
  dochodMax?: number;
  dochodMaxGospodarstwo?: number;
  stanCywilny?: string[];
  /** min = liczba dzieci, które spełniają warunek wieku; wiekMin i wiekMax w ukończonych latach (0 = przed pierwszymi urodzinami). */
  dzieci?: { min?: number; wiekMin?: number; wiekMax?: number };
  /** Wychowanie co najmniej czworga dzieci, także już dorosłych. */
  wychowaneCzworo?: boolean;
  /** Formy pracy tylko z kalkulatora: umowa_o_prace, dzialalnosc, umowa_zlecenie, bezrobotny, emeryt, rolnik (src/lib/kalkulator.ts). */
  zatrudnienie?: string[];
  niepelnosprawnosc?: string[];
  /** Wystarczy jedno z dwojga: podany wiek (osobno dla kobiety i mężczyzny) albo jeden ze stopni niepełnosprawności. */
  wiekLubOrzeczenie?: { wiekK: number; wiekM: number; stopnie: string[] };
  wlasnosc?: string[];
  prowadzDzialalnosc?: boolean;
  pierwszaDzialalnosc?: boolean;
  /** Pełne miesiące od rejestracji firmy; sprawdzane tylko, gdy znamy datę z CEIDG. */
  miesiaceDzialalnosci?: { min?: number; max?: number };
  pkd?: string[];
  wojewodztwo?: string[];
  ciaza?: boolean;
  /** Ciąża w domu albo dziecko przed pierwszymi urodzinami. */
  ciazaLubNiemowle?: boolean;
  student?: boolean;
  emeryt?: boolean;
  rolnik?: boolean;
  bezrobotnyZarejestrowany?: boolean;
  statusWdowiec?: boolean;
}

export interface Exclusion {
  opis: string;
  sprawdz: string;
}

export interface ApplicationGuide {
  kanal: ApplicationChannel[];
  formularz?: string;
  dokumenty: string[];
  kroki: string[];
  terminRealizacji: string;
  pulapki: string[];
  odwolanie: string;
}

export interface Benefit {
  id: string;
  nazwa: string;
  opis?: string;
  kategoria: BenefitCategory;
  kwota: string;
  kwotaMin?: number;
  kwotaMax?: number;
  czestotliwosc: string;
  wymagania: BenefitRequirements;
  /**
   * Ważny warunek, o który kalkulator nie pyta, jednym zdaniem. Takie świadczenie jest zawsze najwyżej „możliwe”,
   * pokazujemy przy nim ten warunek i nie wchodzi do sumy.
   */
  warunekDodatkowy?: string;
  wykluczenia: Exclusion[];
  wniosek: ApplicationGuide;
  zrodloUrl: string;
  zrodloNazwa: string;
  dataWeryfikacji: string;
  dataWaznosci: string;
  /** Program zakończony, zawieszony albo zlikwidowany: zostaje w bazie jako informacja, ale nie trafia do dopasowań. */
  zakonczony?: boolean;
}

export interface UserProfile {
  wiek: number;
  plec: Gender;
  stanCywilny: string;
  liczbaDzieci: number;
  /** Ukończone lata. Kalkulator pyta o przedziały: 0, 1 (rok lub 2 lata), 3, 5 (4-5 lat), 6 i 17 (7-17 lat), src/lib/kalkulator.ts. */
  wiekDzieci: number[];
  wychowaneCzworo?: boolean;
  dochodMiesiecznie: number;
  dochodNaOsobe: number;
  zatrudnienie: string;
  niepelnosprawnosc: string;
  wlasnosc: string;
  wojewodztwo: string;
  prowadzDzialalnosc: boolean;
  pierwszaDzialalnosc: boolean;
  dataDzialalnosci?: string;
  pkd?: string[];
  statusVat?: string;
  nazwaFirmy?: string;
  ciaza?: boolean;
  student?: boolean;
  emeryt?: boolean;
  rolnik?: boolean;
  bezrobotnyZarejestrowany?: boolean;
}

export interface MatchResult {
  benefit: Benefit;
  status: BenefitStatus;
  confidence: Confidence;
  matchedCriteria: string[];
  failedCriteria: string[];
  warnings: string[];
}

export interface PeselData {
  wiek: number;
  plec: Gender;
  dataUrodzenia: string;
  valid: boolean;
}
