/**
 * Baza artykułów bloga. Wpisy o dotacjach dla firm: src/data/blog-dotacje-2026.ts.
 * Kazdy artykul = jeden eksport object z metadata + content (Markdown-like).
 *
 * Format: zostaw 'opis' krotki (do meta description SEO),
 * 'content' to surowy tekst (rendered jako paragraphs + headings).
 */
import { WPISY_DOTACJE_2026 } from './blog-dotacje-2026';

export interface BlogPost {
  slug: string;
  title: string;
  /** Krótszy tytuł do <title> (do ok. 60 znaków), gdy title jest dłuższy. */
  tytulSeo?: string;
  description: string;     // Meta description - max 160 chars
  date: string;            // ISO 'YYYY-MM-DD'
  author: string;
  readingMinutes: number;
  tags: string[];
  ogImage?: string;
  /** Data ostatniej zmiany treści (dateModified w JSON-LD, lastmod w sitemap). */
  zmiana?: string;
  /** Wpis dla firm: na końcu przyciski do wyszukiwarki dotacji i sprawdzenia po NIP zamiast kalkulatora. */
  dlaFirm?: boolean;
  /** Pytania i odpowiedzi widoczne na końcu wpisu; z nich FAQPage w JSON-LD. Odpowiedź może mieć linki [tekst](adres). */
  faq?: { pytanie: string; odpowiedz: string }[];
  /**
   * Treść: „## ” i „### ” to nagłówki, linia z „ • ” albo „- ” to punkt listy, [tekst](adres) to link w tekście.
   * Linia z samym linkiem wewnętrznym [tekst](/adres) to przycisk.
   */
  content: string;
}

export const POSTS: BlogPost[] = [
  ...WPISY_DOTACJE_2026,
  {
    slug: 'co-nowego-lipiec-2026-wyszukiwarka-audyt',
    title: 'Wyszukiwarka, która rozumie "kuroniówkę" i automatyczny audyt 133 źródeł: co nowego w serwisie',
    tytulSeo: 'Wyszukiwarka świadczeń i audyt 133 źródeł: co nowego',
    description: 'Nowa wyszukiwarka świadczeń działa bez polskich znaków i zna potoczne nazwy. Do tego automatyczny audyt 133 oficjalnych źródeł i szczelniejszy limit czatu AI.',
    date: '2026-07-05',
    author: 'Zespół wezmezadarmo',
    readingMinutes: 4,
    tags: ['aktualizacja', 'wyszukiwarka', 'świadczenia', 'za-kulisami'],
    content: `## Po co ten wpis

wezmezadarmo.com to projekt pro bono: baza 133 świadczeń, kalkulator dopasowania i asystent AI. Utrzymujemy go ze środków własnych i chcemy, żeby było widać, co się w nim dzieje. Poniżej zmiany z przełomu czerwca i lipca 2026.

## Wyszukiwarka, która mówi po ludzku

Największa zmiana dla Was. Dotychczasowa wyszukiwarka na stronie świadczeń wymagała wpisania dokładnej nazwy, z polskimi znakami. Teraz:

 • Piszesz bez ogonków i działa: "swiadczenie pielegnacyjne" znajdzie "Świadczenie pielęgnacyjne".
 • Zna potoczne nazwy: "kuroniówka" pokaże zasiłek dla bezrobotnych, "trzynastka" trzynastą emeryturę, "wyprawka" program Dobry Start, "800 plus" świadczenie wychowawcze.
 • Radzi sobie z odmianą: "leki seniorzy" trafi na bezpłatne leki dla osób 65+.
 • Przeszukuje też opisy, wymagane dokumenty i kroki wniosku, nie tylko nazwy. Wyniki układa według trafności.

Ta sama poprawka objęła czat: asystent AI lepiej rozpoznaje temat pytania niezależnie od tego, czy piszesz z polskimi znakami, czy bez.

## Automatyczny audyt 133 oficjalnych źródeł

Każde świadczenie w bazie linkuje do oficjalnego źródła: ZUS, gov.pl, NFZ, KRUS, PFRON. Problem w tym, że urzędy regularnie przebudowują swoje strony i linki umierają po cichu.

Dlatego co tydzień automat sprawdza wszystkie 133 adresy. Wykrywa:

 • zwykłe błędy 404, czyli strona przestała istnieć,
 • "miękkie 404", czyli podstępniejszy przypadek: urząd przekierowuje stary adres na stronę główną i niby wszystko działa, ale treści już nie ma,
 • strony, z których treść zniknęła, mimo że adres wciąż odpowiada.

W czerwcowym audycie wyłapaliśmy i naprawiliśmy sześć martwych linków, głównie po dużej przebudowie serwisu ZUS. Przy okazji zweryfikowaliśmy kwoty kilkunastu najbardziej zmiennych świadczeń po marcowej waloryzacji: wszystkie w bazie są aktualne, w tym zasiłek pogrzebowy 7000 zł od stycznia 2026 i najniższa emerytura 1978,49 zł od marca 2026.

## Drobniejsze, ale ważne

 • Limit czatu AI (3 pytania dziennie) jest teraz szczelny niezależnie od tego, jak serwis skaluje się w tle. Dbamy o prywatność: nie przechowujemy adresów IP, tylko ich nieodwracalne skróty.
 • Błędne zapytania do czatu nie zjadają już dziennego limitu.
 • Gdy logowanie ma awarię, zobaczysz zrozumiałą stronę z wyjaśnieniem zamiast technicznego błędu.
 • Strona główna ładuje się szybciej dzięki zoptymalizowanym zdjęciom, a nawigacja między podstronami nie przeładowuje całej strony.

## Co dalej

Pracujemy nad rozszerzeniem bazy świadczeń i lepszym dopasowaniem do profilu rodziny. Jeśli znajdziesz błąd albo nieaktualną kwotę, napisz: hello@wezmezadarmo.com. Każde zgłoszenie sprawdzamy ręcznie u źródła.`,
  },
  {
    slug: '10-swiadczen-o-ktorych-nie-wiesz',
    title: '10 świadczeń, o których nie wiesz, że Ci się należą w 2026',
    description: '10 najczęściej pomijanych świadczeń w 2026: bon ciepłowniczy, ulga IKZE, refundacja okularów NFZ, dodatek mieszkaniowy i inne. Sprawdź, co Ci się należy.',
    date: '2026-05-24',
    zmiana: '2027-01-01',
    author: 'Zespół wezmezadarmo',
    readingMinutes: 8,
    tags: ['świadczenia', 'ulgi-podatkowe', 'NFZ', 'ZUS', 'poradnik'],
    content: `## Dlaczego Polacy tracą tysiące złotych rocznie

W naszej bazie są 133 świadczenia, ulgi i dotacje. Większość z nich nie przychodzi sama: trzeba znać warunki i złożyć wniosek w terminie.

Powód jest prosty: świadczenia są rozproszone między 8 instytucji (ZUS, NFZ, PFRON, MOPS, US, KRUS, ARiMR, samorządy), wymagają znajomości terminów składania wniosków i nie są nigdzie zebrane w jednym miejscu. Aż do teraz - wezmezadarmo.com zbiera wszystkie 133 i pokazuje, co należy się Tobie.

Poniżej 10 najczęściej pomijanych świadczeń w 2026 roku.

## 1. Bon ciepłowniczy 2026 (nabór zakończony) - do 3 500 PLN

Jednorazowe wsparcie dla gospodarstw o niższych dochodach, które korzystają z ciepła systemowego (z miejskiej sieci ciepłowniczej). Próg dochodu: 3 272,69 PLN dla 1 osoby albo 2 454,52 PLN na osobę w większym gospodarstwie, powyżej progu bon malał o nadwyżkę. Kwota zależy od ceny ciepła w Twojej taryfie:

 • 1 000 PLN gdy cena ciepła to 170-200 PLN/GJ
 • 2 000 PLN gdy 200-230 PLN/GJ
 • 3 500 PLN gdy powyżej 230 PLN/GJ

Nabór zakończony. Wnioski za 2026 rok przyjmowano od 1 lipca do 31 sierpnia 2026.

Dlaczego ludzie tego nie znają: program działał krótko, wnioski przyjmowano tylko pod koniec 2025 roku i latem 2026.

## 2. Refundacja okularów z NFZ - do 700 PLN za parę szkieł

Dorosły ubezpieczony w NFZ raz na 2 lata ma prawo do refundacji szkieł okularowych, a dziecko do 18 lat nawet co 6 miesięcy, jeśli zaleci to lekarz. Soczewki kontaktowe NFZ refunduje raz na rok, tylko przy niektórych wadach wzroku:

 • Limit NFZ na jedno szkło: 25, 100 albo 350 PLN, zależnie od wady. Dziecko do 18 lat dostaje cały limit. Dorosły pokrywa z niego 30% (przy 25 PLN) albo 10% (przy 100 i 350 PLN). Oprawek NFZ nie refunduje
 • Limit 600 PLN na twardą soczewkę kontaktową (m.in. przy stożku rogówki)

Wymagane e-zlecenie od okulisty. Realizujesz je w salonie optycznym z umową z NFZ: podajesz PESEL i kod e-zlecenia, bez wizyty w oddziale NFZ.

Dlaczego pomijane: większość ludzi myśli, że NFZ płaci tylko za leczenie, i nie wie, że dopłaca też do okularów.

## 3. Ulga IKZE - do 12 039,60 PLN odliczenia rocznie

Indywidualne Konto Zabezpieczenia Emerytalnego pozwala odliczyć WPŁACONE składki od podstawy opodatkowania PIT. Limit 2027:

 • Osoba na umowie o pracę: do 12 039,60 PLN rocznie
 • JDG/samozatrudniony: do 18 059,40 PLN rocznie

Liczą się wpłaty zrobione do 31 grudnia (przelew wyślij kilka dni wcześniej), a odliczasz je w rocznym PIT. Realna oszczędność na podatku: ~1 445 PLN (przy stawce 12%) do 3 853 PLN (przy 32%).

Dlaczego pomijane: wymaga założenia IKZE w banku/TFI - dodatkowy krok, który zniechęca. A pieniądze wracają już przy pierwszym rozliczeniu PIT.

## 4. Dodatek mieszkaniowy - dopłata do czynszu co miesiąc

Dopłata do czynszu dla osób o niskich dochodach (do 40% przeciętnego wynagrodzenia dla gospodarstwa jednoosobowego, do 30% dla wieloosobowego). W praktyce: 3 561,42 PLN dla singla, 2 671,07 PLN na osobę w gospodarstwie wieloosobowym (5 342,14 PLN przy 2 osobach). Przy wyższym dochodzie dodatek jest pomniejszany o nadwyżkę.

Wymóg: dochód + odpowiednia powierzchnia mieszkania (35 m² na 1 osobę, 40 m² na 2 osoby, 45 m² na 3 itd.). Wniosek w MOPS lub urzędzie gminy. Świadczenie przyznawane na 6 miesięcy - można odnawiać.

Dlaczego pomijane: ludzie myślą "to dla osób w skrajnej biedzie". Faktycznie próg jest szerszy - emeryt z minimalną emeryturą 1 978 PLN może się załapać.

## 5. Ulga na internet - do 760 PLN rocznie

Odliczenie 760 PLN od dochodu (nie podatku) raz na życie - można korzystać przez 2 kolejne lata podatkowe. Wymóg: faktura za internet na Twoje nazwisko. Ostatni rok, od którego możesz zacząć, to 2026: kto odliczy ulgę pierwszy raz w zeznaniu za 2026, odliczy ją też za 2027.

Realna oszczędność: ~91 PLN przy stawce 12%, ~243 PLN przy 32%. Mało, ale za jeden formularz - czemu nie.

Dlaczego pomijane: limit "raz w życiu, 2 lata" jest mylący. Wiele osób nie wie, czy już z niej skorzystało.

## 6. Świadczenie wspierające - do 4 353 PLN miesięcznie

OD STYCZNIA 2026: próg punktowy WZON obniżony z 78 do 70 punktów - znacznie więcej osób kwalifikuje się. Kwoty zależą od punktacji:

 • 70-74 pkt: 792 PLN/mies.
 • 75-79 pkt: 1 188 PLN
 • 80-84 pkt: 1 583 PLN
 • 85-89 pkt: 2 375 PLN
 • 90-94 pkt: 3 562 PLN
 • 95-100 pkt: 4 353 PLN

Świadczenie wypłacane BEZPOŚREDNIO osobie z niepełnosprawnością, nie opiekunowi. Nie zależy od dochodu, można łączyć z rentą.

Najpierw wniosek PPW do WZON (wojewódzki zespół do spraw orzekania o niepełnosprawności) o ustalenie poziomu potrzeby wsparcia: na papierze albo przez portal Empatia. Potem wniosek SWN do ZUS, już tylko przez internet: eZUS (dawniej PUE ZUS), Empatia albo bank.

Dlaczego pomijane: nowość, próg się zmienił - osoby, którym wcześniej odmówiono, powinny złożyć ponowny wniosek.

## 7. Renta wdowia (zbieg świadczeń)

OD LIPCA 2025: wdowiec/wdowa może pobierać 100% własnej emerytury + 25% renty rodzinnej po zmarłym małżonku (do końca 2026 było 15%).

Limit łączny: 5 935,47 PLN brutto miesięcznie. W 2026 średnia dopłata wynosiła ~378 PLN na miesiąc. Od stycznia 2027 ZUS podwyższa ją sam, bez wniosku.

Warunki:
 • Co najmniej 60 lat (kobieta) / 65 lat (mężczyzna)
 • Małżeństwo trwało do dnia śmierci współmałżonka
 • Renta rodzinna nabyta nie wcześniej niż 5 lat przed wiekiem emerytalnym
 • Brak ponownego małżeństwa

Wniosek ERWD do ZUS. Korzysta już ok. 1 mln osób.

Dlaczego pomijane: nowość od 2025, wiele osób nie wie, że może złożyć wniosek.

## 8. Mały ZUS Plus (dla JDG) - do ok. 17 600 PLN oszczędności rocznie

Możliwość opłacania niższych składek społecznych ZUS, liczonych od dochodu z poprzedniego roku. Próg: przychód roczny do 120 000 PLN.

OD 2026 nowa zasada: 36 miesięcy obniżonych składek w każdym 60-miesięcznym okresie prowadzenia firmy. Po wykorzystaniu limitu ulga wraca w następnym takim okresie.

Oszczędność zależy od dochodu. Najwyższa, przy najniższej podstawie składek, to w 2026 roku ok. 17 600 PLN (1 926,76 PLN pełnych składek minus 456,18 PLN, razy 12 miesięcy). Wniosek elektronicznie przez PUE ZUS do 31 stycznia każdego roku.

Dlaczego pomijane: wiele jednoosobowych firm płaci pełny ZUS, bo nie wie o uldze albo myśli, że się nie kwalifikuje (limit to 120 000 PLN przychodu rocznie).

## 9. Wakacje składkowe (1 miesiąc wolny od ZUS)

Mikroprzedsiębiorca (do 10 ubezpieczonych razem z Tobą, przychód do 2 mln EUR) może raz w roku wybrać miesiąc, w którym państwo opłaca za niego składki społeczne ZUS. Oszczędność: do ~2 052 PLN jednorazowo (pełny ZUS w 2027).

WAŻNE: wniosek RWS składa się w miesiącu POPRZEDZAJĄCYM (np. dla grudnia - w listopadzie). To najczęstszy błąd.

Wymóg: PUE ZUS, podpis przez profil zaufany. Składkę zdrowotną opłacasz normalnie.

Dlaczego pomijane: program stosunkowo nowy (od 2024) i wymaga zaplanowania z miesięcznym wyprzedzeniem.

## 10. Czyste Powietrze - do 170 100 PLN

3 poziomy dofinansowania (zależne od dochodu). Najwyższe kwoty dotyczą gruntowej pompy ciepła razem z ociepleniem:

 • Podstawowy: do 68 040 PLN (40% kosztów) - dochód roczny do 135 000 PLN
 • Podwyższony: do 119 070 PLN (70%) - dochód do 2 250 PLN/os. (wieloosob.) lub 3 150 PLN (jednoosob.)
 • Najwyższy: do 170 100 PLN (100%) - najbiedniejsze rodziny

Co obejmuje: wymiana źródła ciepła (pompa ciepła, biomasa, podłączenie sieci ciepłowniczej) + ocieplenie + okna. Fotowoltaiki program nie obejmuje.

OD 2025: WYKLUCZONE kotły gazowe i olejowe. OD 2027: także ogrzewanie elektryczne inne niż pompa ciepła. Pompy ciepła oraz kotły na pellet i drewno muszą być na liście ZUM (lista zweryfikowanych urządzeń).

Wniosek przez czystepowietrze.gov.pl. Najpierw audyt energetyczny (też refundowany).

Dlaczego pomijane: ludzie myślą, że to "dla biedaków", a faktycznie poziom podstawowy obejmuje dochód do 135 000 PLN - czyli klasę średnią.

## Jak w 2 minuty sprawdzić, co Ci się należy

Zamiast czytać 133 opisy świadczeń i sprawdzać kryteria, wystarczy wypełnić nasz formularz (kilkanaście krótkich pytań, bez konta):

[Sprawdź teraz na stronie głównej →](/)

System przelicza Twoje dane (wiek, dochód, dzieci, zatrudnienie, województwo) z bazą 133 świadczeń i pokazuje co PEWNIE Ci przysługuje + co MOŻLIWE (warto sprawdzić).

Bez logowania i bez PESEL. Odpowiedzi nie zapisujemy. Czyta je też model AI Google, ale bez stopnia niepełnosprawności i ciąży.

## Źródła

Wpis z 24 maja 2026. Kwoty i terminy poprawione 26 grudnia 2026 według oficjalnych źródeł:

 • gov.pl, zus.pl, nfz.gov.pl, pfron.gov.pl, gov.pl/web/krus, gov.pl/web/arimr
 • podatki.gov.pl (Ministerstwo Finansów)
 • czystepowietrze.gov.pl (NFOŚiGW)
 • biznes.gov.pl

Data sprawdzenia jest przy każdym świadczeniu w bazie.`,
  },
];

export function getPostBySlug(slug: string): BlogPost | undefined {
  return POSTS.find(p => p.slug === slug);
}
