/**
 * Enriched per-benefit knowledge base.
 * Populated from official source pages (zus.pl, gov.pl, podatki.gov.pl, etc.)
 * Used to give the AI deeper context when user focuses on a specific benefit.
 *
 * Format per entry:
 *   - Formularz: field names, what to write, common mistakes
 *   - Szczegoly: additional eligibility nuance not in core benefit object
 *   - FAQ: common user questions answered from official sources
 *   - Zrodlo: which page this was fetched from + date
 */

export type BenefitKnowledge = {
  formularzOpis?: string;   // field-by-field form guidance
  szczegolyKwalifikacji?: string; // edge cases, exact rules
  faq?: string;             // Q&A from official pages
  zrodlo?: string;          // URL + fetch date
};

export const BENEFIT_KNOWLEDGE: Record<string, BenefitKnowledge> = {
  // ---- ZUS BATCH (zasilki) ----

  'zasilek-pogrzebowy': {
    formularzOpis: `
Formularz ZUS Z-12: wniosek o zasiłek pogrzebowy.

CZĘŚĆ I -- Dane osoby wnioskującej:
- Imię i nazwisko: pełne imię i nazwisko wnioskodawcy (osoby, która poniosła koszty pogrzebu)
- PESEL lub NIP: PESEL wnioskodawcy
- Adres zamieszkania: aktualny adres wnioskodawcy
- Numer konta bankowego: 26-cyfrowy IBAN, na które ma trafić zasiłek

CZĘŚĆ II -- Dane osoby zmarłej:
- Imię i nazwisko zmarłego
- PESEL zmarłego (lub data urodzenia jeśli brak PESEL)
- Data śmierci: dokładna data zgodna z aktem zgonu
- Stopień pokrewieństwa z wnioskodawcą (małżonek, dziecko, rodzic, etc.)

CZĘŚĆ III -- Informacje o ubezpieczeniu zmarłego:
- Czy zmarła osoba była ubezpieczona w ZUS? (pracownik, emeryt, rencista, etc.)
- Ostatnie miejsce pracy lub numer emerytury/renty

DOKUMENTY DOŁĄCZANE DO WNIOSKU:
1. Akt zgonu tylko wtedy, gdy sporządzono go za granicą
2. Dokumenty potwierdzające poniesione koszty (faktury VAT od zakładu pogrzebowego, za wieniec, urnę, itd.)
3. Aktów stanu cywilnego na potwierdzenie pokrewieństwa nie ma na liście dokumentów ZUS
4. Jeśli wnioskuje pracodawca lub instytucja: rachunki za poniesione koszty pogrzebu (zwrot najwyżej 7000 PLN)

TYPOWE BŁĘDY:
- Składanie wniosku po 12 miesiącach od dnia śmierci (prawo wygasa)
- Brak oryginałów rachunków (kopie tylko wtedy, gdy oryginały są w banku i bank potwierdził je za zgodność)
- Wpisanie zakładu pogrzebowego jako wnioskodawcy. Wnioskodawcą jest osoba, która zapłaciła za pogrzeb. Zakład może przekazać jej wniosek do ZUS i przyjąć wypłatę na swoje konto, jeśli go do tego upoważni
- Pomylenie daty śmierci z datą pogrzebu w formularzu
`,
    szczegolyKwalifikacji: `
Kwota od 1 stycznia 2026: 7000 PLN (wzrost z 4000 PLN). O kwocie decyduje DATA ŚMIERCI, nie data złożenia wniosku.

Kto może złożyć wniosek:
1. Członek rodziny (małżonek, dzieci, rodzice, dziadkowie, wnuki, rodzeństwo) -- dostaje 7000 PLN ryczałtem niezależnie od faktycznych kosztów
2. Pracodawca, gmina, dom pomocy społecznej, instytucja -- dostaje zwrot faktycznych kosztów, max 7000 PLN
3. Obca osoba która faktycznie poniosła koszty -- zwrot faktycznych kosztów, max 7000 PLN

Jeśli kilka osób poniosło koszty: zasiłek dzielony proporcjonalnie.

Jeśli zakład pogrzebowy organizował pogrzeb na zlecenie rodziny i rodzina zapłaciła: wniosek składa rodzina, dostaje 7000 PLN ryczałt.
`,
    faq: `
P: Czy mogę złożyć wniosek, jeśli pogrzeb był kilka lat temu?
O: NIE. Termin to 12 miesięcy od dnia śmierci. Po tym terminie prawo wygasa.

P: Jak liczyć 12 miesięcy -- od daty śmierci czy od daty pogrzebu?
O: Od DNIA ŚMIERCI. Od dnia pogrzebu tylko wtedy, gdy wniosku nie dało się złożyć wcześniej, bo zwłoki odnaleziono lub zidentyfikowano później albo z innych przyczyn niezależnych od wnioskodawcy (potrzebny dokument urzędowy).

P: Co jeśli rodzina częściowo opłaciła pogrzeb, a część opłacił zakład pogrzebowy na kredyt?
O: Zasiłek przysługuje temu, kto faktycznie poniósł koszty. Jeśli rodzina opłaciła część -- proporcjonalny zwrot.

P: Czy obowiązuje kryterium dochodowe?
O: NIE. Zasiłek pogrzebowy nie zależy od dochodu.

P: Ile dni trwa wypłata?
O: Najpóźniej 14 dni od wyjaśnienia ostatniej okoliczności potrzebnej do przyznania zasiłku.
`,
    zrodlo: 'https://www.zus.pl/swiadczenia/zasilki/zasilek-pogrzebowy -- pobrano 2026-05-13',
  },

  'zasilek-chorobowy': {
    formularzOpis: `
E-ZLA (elektroniczne zwolnienie lekarskie) -- wystawiany przez lekarza, trafia automatycznie do ZUS i pracodawcy. Ubezpieczony nie musi go samodzielnie dostarczać.

Formularz ZUS Z-3 -- wypełnia PRACODAWCA (nie pracownik) i przekazuje do ZUS:
- Dane pracownika: imię, nazwisko, PESEL, adres
- Wymiar etatu i wynagrodzenie brutto za ostatnie 12 miesięcy
- Informacja o przerwach w ubezpieczeniu
- Konto bankowe pracownika (jeśli ZUS wypłaca bezpośrednio)

ZUS Z-3a -- dla zleceniobiorców (wypełnia zleceniodawca)
ZUS ZAS-53: wniosek o zasiłek chorobowy dla samozatrudnionych (składa sam ubezpieczony). Formularz Z-3b został wycofany

PRACOWNIK I ZLECENIOBIORCA NIE SKŁADAJĄ WNIOSKU: e-ZLA wystawione przez lekarza uruchamia automatycznie procedurę. Wniosek ZAS-53 składa osoba prowadząca działalność i osoba, której zatrudnienie albo ubezpieczenie już ustało.
`,
    szczegolyKwalifikacji: `
Okres wyczekiwania:
- Pracownicy (umowa o pracę): 30 dni ciągłego ubezpieczenia chorobowego
- Zleceniobiorcy: 90 dni
- Dobrowolne ubezpieczenie (samozatrudnieni): 90 dni
- BEZ okresu wyczekiwania: ubezpieczeni obowiązkowo z co najmniej 10-letnim okresem obowiązkowego ubezpieczenia chorobowego, absolwenci ubezpieczeni w ciągu 90 dni od ukończenia szkoły lub uzyskania dyplomu studiów, wypadek w drodze do pracy lub z pracy

Wysokość:
- 80% podstawy (średnie wynagrodzenie z 12 mies.)
- 80% także za pobyt w szpitalu
- 100% w ciąży, przy wypadku przy pracy, chorobie zawodowej

Maksymalny okres: 182 dni (6 miesięcy), przy gruźlicy lub ciąży 270 dni. Od 1 stycznia 2027 r. jest jeden okres zasiłkowy, niezależnie od liczby tytułów ubezpieczenia.
Po wyczerpaniu -- świadczenie rehabilitacyjne (do 12 miesięcy).
`,
    faq: `
P: Czy mogę iść do lekarza pierwszego dnia choroby?
O: Tak, ale zwolnienie od lekarza może być wystawione "wstecz" tylko o 3 dni (tylko w wyjątkowych sytuacjach).

P: Co jeśli pracodawca sam wypłaca zasiłek?
O: Pracodawcy zatrudniający powyżej 20 ubezpieczonych sami wypłacają zasiłek i potem rozliczają z ZUS.

P: Czy zasiłek chorobowy podlega podatkowi?
O: TAK, jest opodatkowany PIT.
`,
    zrodlo: 'https://www.zus.pl/swiadczenia/zasilki/zasilek-chorobowy -- pobrano 2026-05-13',
  },

  'zasilek-macierzynski': {
    formularzOpis: `
PRACOWNICY: pracodawca składa ZUS Z-3 do ZUS. Pracownica składa do pracodawcy wniosek o urlop macierzyński z kopią aktu urodzenia dziecka.

ZLECENIOBIORCY / SAMOZATRUDNIENI: składają bezpośrednio do ZUS:
- ZUS Z-3a (tylko zleceniobiorcy, wypełnia zleceniodawca). Samozatrudnieni nie składają już Z-3b
- Wniosek o zasiłek macierzyński ZUS ZAM (jeden formularz na urlop macierzyński, rodzicielski i ojcowski)
- Odpis aktu urodzenia dziecka nie jest potrzebny, gdy zasiłek wypłaca ZUS (potrzebny, gdy wypłaca pracodawca)
- Oświadczenie o niepobraniu zasiłku przez drugiego rodzica

WNIOSEK O URLOP RODZICIELSKI (jeśli chcesz wydłużyć):
- Termin: nie później niż 21 dni po porodzie (jeśli chcesz ciągły urlop)
- Późniejszy wniosek: rodzicielski może być brany później, ale trzeba złożyć 21 dni przed planowanym początkiem
`,
    szczegolyKwalifikacji: `
ZASIŁEK MACIERZYŃSKI vs. ŚWIADCZENIE RODZICIELSKIE (kosiniakowe):
- Zasiłek macierzyński: dla osób ubezpieczonych w ZUS (pracownicy, zleceniobiorcy, samozatrudnieni)
- Kosiniakowe: dla tych, którzy NIE mają ubezpieczenia chorobowego (bezrobotni, studenci, etc.)
NIE MOŻNA POBIERAĆ OBU JEDNOCZEŚNIE.

Okresy:
- Urlop macierzyński: 20 tygodni (przy pojedynczym porodzie), do 37 tyg. przy pięcioraczkach
- Urlop rodzicielski: 41 tygodni (lub 43 przy wieloraczkach) -- może być podzielony między rodziców
- 9 tygodni urlopu rodzicielskiego jest NIEPRZENOSZALNE na drugiego rodzica (obowiązuje od 2023)

Wysokość:
- 81,5% podstawy za cały czas (jeśli wniosek o oba urlopy złożono do 21 dni po porodzie)
- 100% za urlop macierzyński i 70% za rodzicielski (bez takiego wniosku)
- 70% za 9 tygodni rodzicielskiego tylko dla drugiego rodzica
`,
    faq: `
P: Ojciec dziecka może wziąć urlop macierzyński?
O: Tak. Ojciec ma prawo do urlopu ojcowskiego (2 tygodnie do 12 mies. od porodu) i może przejąć część urlopu macierzyńskiego od matki po 14 tygodniach.

P: Czy zasiłek macierzyński przysługuje przy poronieniu?
O: Tak, za 8 tygodni, bez względu na czas trwania ciąży. Potrzebne jest zaświadczenie o martwym urodzeniu od lekarza położnika albo położnej, gdy nie sporządzono aktu urodzenia.
`,
    zrodlo: 'https://www.zus.pl/swiadczenia/zasilki/zasilek-macierzynski -- pobrano 2026-05-13',
  },

  'zasilek-opiekunczy': {
    formularzOpis: `
Formularz ZUS Z-15: jeden wniosek o zasiłek opiekuńczy (zastąpił Z-15A i Z-15B). Opieka nad dzieckiem:
- Dane ubezpieczonego (imię, nazwisko, PESEL, adres)
- Dane dziecka (imię, nazwisko, PESEL, stopień pokrewieństwa)
- Oświadczenie, że nie ma innego domownika, który mógłby zapewnić opiekę
- Powód (choroba dziecka, zamknięcie placówki, choroba niani, etc.)
- Podpis: własnoręcznie lub elektronicznie na PUE ZUS

Opieka nad chorym członkiem rodziny (małżonek, rodzic, etc.), ten sam formularz Z-15:
- Podobne dane jak przy dziecku
- Tutaj warunek "brak innego opiekuna" jest BEZWZGLĘDNY (nie jak przy dziecku do lat 2)

UWAGA: lekarz wystawia e-ZLA -- ubezpieczony nie musi już dostarczać zaświadczenia lekarskiego odrębnie.
`,
    szczegolyKwalifikacji: `
LIMITY ROCZNE:
- 60 dni na chore dziecko do 14 lat (łączy się limit obojga rodziców)
- 14 dni na innego chorego członka rodziny
- 30 dni na chore dziecko z niepełnosprawnością w wieku 14-18 lat. Razem na całą opiekę najwyżej 60 dni w roku

WARUNEK "BRAK INNEGO OPIEKUNA":
- Przy chorym dziecku do lat 2: warunek nie obowiązuje (zawsze przysługuje)
- Przy chorym dziecku 2-14 lat: jeśli inny członek rodziny może zapewnić opiekę, zasiłek nie przysługuje
- Przy chorym dorosłym członku rodziny: zawsze wymagane oświadczenie że nie ma innego opiekuna

ZAMKNIĘCIE PLACÓWKI:
- Szkoła, przedszkole, żłobek zamknięty z przyczyn nieprzewidzianych lub epidemicznych
- Limit 60 dni (wliczany do ogólnego limitu na dziecko)
`,
    zrodlo: 'https://www.zus.pl/swiadczenia/zasilki/zasilek-opiekunczy -- pobrano 2026-05-13',
  },

  'swiadczenie-rehabilitacyjne': {
    formularzOpis: `
Formularz ZUS ZNp-7: wniosek o świadczenie rehabilitacyjne.
Składa ubezpieczony (lub pracodawca w jego imieniu) do ZUS PRZED wyczerpaniem zasiłku chorobowego.

Część I -- dane ubezpieczonego: imię, nazwisko, PESEL, adres, konto bankowe
Część II -- informacje o chorobie: od kiedy na zwolnieniu, jaki jest powód (czy rokowanie na powrót do pracy jest pozytywne?)
Załączniki: zaświadczenie o stanie zdrowia OL-9 od lekarza leczącego (wystawione nie wcześniej niż miesiąc przed złożeniem wniosku) i wywiad zawodowy OL-10 od pracodawcy (na działalności niepotrzebny)

KROK OBOWIĄZKOWY: orzeczenie lekarza orzecznika ZUS -- ZUS wzywa ubezpieczonego na badanie.
Termin złożenia: co najmniej 6 tygodni przed końcem zasiłku chorobowego. Późniejszy wniosek ZUS też rozpatrzy, ale może to zrobić już po zakończeniu wypłaty zasiłku.
`,
    szczegolyKwalifikacji: `
Świadczenie rehabilitacyjne przysługuje, gdy po 182 dniach zwolnienia:
- Ubezpieczony jest nadal niezdolny do pracy
- Rokowania na powrót do pracy w ciągu kolejnych 12 miesięcy są pozytywne

Trwa: do 12 miesięcy (można wnioskować o kolejne okresy, każdy wymaga nowego orzeczenia)

Wysokość:
- 90% podstawy przez pierwsze 3 miesiące
- 75% podstawy przez kolejne miesiące
- 100% jeśli niezdolność wynikła z ciąży lub wypadku przy pracy

UWAGA: pracownik jest chroniony przed rozwiązaniem umowy bez wypowiedzenia z powodu choroby tylko przez pierwsze 3 miesiące pobierania świadczenia rehabilitacyjnego (gdy pracował u tego pracodawcy co najmniej 6 miesięcy albo niezdolność wynika z wypadku przy pracy lub choroby zawodowej). Potem pracodawca może rozwiązać umowę.
`,
    zrodlo: 'https://www.zus.pl/swiadczenia/zasilki/swiadczenie-rehabilitacyjne -- pobrano 2026-05-13',
  },

  'renta-socjalna': {
    formularzOpis: `
Wniosek o rentę socjalną (formularz ze strony ZUS).
Składa się w oddziale ZUS albo wysyła pocztą.

Część I -- dane wnioskodawcy: imię, nazwisko, PESEL, adres, konto bankowe
Część II -- historia choroby: kiedy została stwierdzona niezdolność, w jakim wieku, dokumentacja medyczna
Część III -- dokumenty:
- Zaświadczenie o stanie zdrowia OL-9 wystawione nie wcześniej niż miesiąc przed złożeniem wniosku (orzeczenie o niezdolności do pracy wydaje potem lekarz orzecznik ZUS)
- Dokumenty potwierdzające, że niezdolność powstała przed 18. rokiem życia (lub podczas studiów, lub w szkole)
- Dokumentacja medyczna (zaświadczenia lekarskie, historia choroby)

KLUCZOWE: trzeba udowodnić, że niezdolność do pracy POWSTAŁA w całości przed 18. urodzinami (lub do 25. roku życia podczas nauki).
`,
    szczegolyKwalifikacji: `
Komu przysługuje renta socjalna (bez wymogu posiadania stażu):
- Osobom całkowicie niezdolnym do pracy
- Niezdolność musi powstać przed 18. rokiem życia
  LUB w trakcie nauki w szkole/uczelni (do 25. roku życia)
  LUB w trakcie studiów doktoranckich

Kwota (od marca 2026): 1978,49 PLN brutto miesięcznie. Osoba całkowicie niezdolna do pracy i do samodzielnej egzystencji dostaje też dodatek dopełniający 2704,71 PLN brutto miesięcznie (wniosek EDD-SOC).

UWAGA: przychód powyżej 70% przeciętnego wynagrodzenia (6522 PLN brutto miesięcznie od grudnia 2026 do lutego 2027) zmniejsza rentę socjalną, a powyżej 130% (12 112,20 PLN) ją zawiesza.
Przychód do 6522 PLN: renta wypłacana normalnie.
`,
    faq: `
P: Czy można pracować będąc na rencie socjalnej?
O: Tak, do 70% przeciętnego wynagrodzenia (6522 PLN brutto miesięcznie od grudnia 2026 do lutego 2027). Powyżej tej kwoty renta jest zmniejszana, a powyżej 130% (12 112,20 PLN) zawieszana.

P: Czy renta socjalna jest na stałe?
O: Przyznawana na czas określony lub nieokreślony -- zależy od orzeczenia. Trzeba odnawiać orzeczenie lekarza orzecznika ZUS.
`,
    zrodlo: 'https://www.zus.pl/swiadczenia/renty/renta-socjalna -- pobrano 2026-05-13',
  },

  'mama-4-plus': {
    formularzOpis: `
Formularz ZUS ERSU -- wniosek o rodzicielskie świadczenie uzupełniające ("Mama 4+").
Składa się w oddziale ZUS, a przy ubezpieczeniu rolniczym w KRUS.

Część I -- dane wnioskodawcy: imię, nazwisko, PESEL, adres, konto bankowe
Część II -- informacja o dzieciach: liczba wychowanych dzieci, imiona, nazwiska, daty urodzenia, czy dzieci żyją
Część III -- historia zatrudnienia: czy wnioskodawca ma jakiekolwiek prawo do emerytury/renty z ZUS lub KRUS
Część IV -- dokumenty dołączane:
- Numery PESEL dzieci (akt urodzenia tylko zagraniczny, gdy dziecka nie ma w polskim rejestrze stanu cywilnego)
- Oświadczenie o sytuacji osobistej, rodzinnej, majątkowej i materialnej (ZUS ERU)
- Jeśli dzieci już dorosłe: może być potrzebne potwierdzenie, że to wnioskodawca je wychowywał
- Jeśli ojciec wnioskuje: akt zgonu matki lub wyrok sądu potwierdzający opiekę

WAŻNE: świadczenie UZUPEŁNIA emeryturę/rentę do kwoty minimalnej (1978,49 PLN brutto od marca 2026), nie zastępuje.
Jeśli masz już emeryturę powyżej minimalnej -- nie dostaniesz nic.
`,
    szczegolyKwalifikacji: `
Warunki:
- Matka: urodziła i wychowała albo wychowała co najmniej 4 dzieci
- Ojciec: wychował co najmniej 4 dzieci, tylko gdy matka zmarła, porzuciła dzieci albo długo ich nie wychowywała
- Wiek: kobieta 60+, mężczyzna 65+
- Zamieszkanie w Polsce i ośrodek interesów życiowych w Polsce przez co najmniej 10 lat po ukończeniu 16 lat
- Brak prawa do emerytury lub renty w wysokości co najmniej minimalnej emerytury

Kwota 2026: uzupełnienie do 1978,49 PLN brutto miesięcznie.
Jeśli masz emeryturę 1200 PLN -- dostaniesz dopełnienie 778,49 PLN.
Jeśli masz emeryturę 2000 PLN -- świadczenie ci nie przysługuje.

Świadczenie jest uznaniowe: Prezes ZUS (KRUS) może odmówić, nawet gdy warunki są spełnione.
`,
    zrodlo: 'https://www.zus.pl/swiadczenia/rodzicielskie-swiadczenie-uzupelniajace -- pobrano 2026-05-13',
  },

  'emerytura-pomostowa': {
    formularzOpis: `
Formularz ZUS EPOM -- wniosek o emeryturę pomostową.
Składa się w oddziale ZUS lub przez PUE ZUS.

Część I -- dane wnioskodawcy: imię, nazwisko, PESEL, adres, konto bankowe
Część II -- historia zatrudnienia w warunkach szczególnych lub o szczególnym charakterze:
  - Nazwy pracodawców
  - Okresy pracy w warunkach szczególnych
  - Stanowiska (muszą być na liście z Zał. 1 lub 2 do Ustawy z 2008)
Część III -- dokumenty:
  - Świadectwo pracy z określeniem rodzaju pracy (musi zawierać punkt o warunkach szczególnych)
  - Zaświadczenie pracodawcy (Zał. nr 1 do wniosku EPOM)
  - Dokumenty potwierdzające ubezpieczenie przed 1999 rokiem

UWAGA: świadectwo pracy MUSI potwierdzać pracę w warunkach szczególnych. Bez tego ZUS odmówi.
Pracodawca ma obowiązek wydać takie świadectwo -- jeśli odmawia, można go przymusić sądownie.
`,
    szczegolyKwalifikacji: `
Wymagania ŁĄCZNIE:
1. Urodzony po 31 grudnia 1948
2. Co najmniej 15 lat pracy w warunkach szczególnych lub o szczególnym charakterze (wykaz w Zał. 1 i 2 do Ustawy)
3. Staż ubezpieczeniowy: 20 lat kobiety / 25 lat mężczyźni
4. Wiek: co najmniej 55 lat (kobiety) lub 60 lat (mężczyźni). Rozwiązanie stosunku pracy nie jest warunkiem przyznania emerytury, ale jest potrzebne do jej wypłaty
5. Praca z nowego wykazu wykonywana także po 31 grudnia 2008. Wyjątek: ktoś miał już 1 stycznia 2009 wystarczający staż pracy wymienionej w nowym wykazie

Typowe zawody kwalifikujące: górnicy, kierowcy autobusów i tramwajów w transporcie publicznym, kierowcy pojazdów uprzywilejowanych i przewożących towary niebezpieczne, piloci, maszyniści, strażacy, ratownicy górscy i medyczni, hutnicy. Praca musi być wymieniona w wykazie, samo narażenie na hałas albo zapylenie nie wystarczy.

Świadczenie wypłaca ZUS (z Funduszu Emerytur Pomostowych, finansowanego ze składek pracodawców). Wniosek składa ubezpieczony do ZUS.
`,
    zrodlo: 'https://www.zus.pl/swiadczenia/emerytury/emerytury-pomostowe -- pobrano 2026-05-13',
  },

  'swiadczenie-przedemerytalne': {
    formularzOpis: `
Formularz ZUS ESP -- wniosek o świadczenie przedemerytalne.
Składa się w oddziale ZUS lub przez PUE ZUS po co najmniej 180 dniach pobierania zasiłku dla bezrobotnych.

Część I -- dane wnioskodawcy
Część II -- data rozwiązania stosunku pracy i powód (likwidacja, zwolnienie grupowe, zwolnienie z winy pracodawcy)
Część III -- historia rejestracji w Powiatowym Urzędzie Pracy (PUP):
  - Data rejestracji
  - Potwierdzenie, że przez co najmniej 180 dni pobierało się zasiłek dla bezrobotnych
  - Potwierdzenie z PUP, że nadal jest się zarejestrowanym jako bezrobotny
Część IV -- dokumenty:
  - Świadectwo pracy z podaniem przyczyny rozwiązania
  - Informacja o okresach składkowych i nieskładkowych (ERP-6) i dokumenty potwierdzające staż
  - Zaświadczenie z PUP o pobieraniu zasiłku przez co najmniej 180 dni

KLUCZOWY TERMIN: wniosek należy złożyć w ciągu 30 dni od daty wydania przez PUP zaświadczenia potwierdzającego co najmniej 180 dni pobierania zasiłku. Po terminie ZUS odmówi, chyba że w szczególnie uzasadnionym przypadku przywróci termin na wniosek.
`,
    szczegolyKwalifikacji: `
Warunki (muszą być spełnione ŁĄCZNIE):
1. Wiek i staż w dniu rozwiązania stosunku pracy: przy likwidacji lub niewypłacalności pracodawcy kobieta 56+ i 20 lat stażu, mężczyzna 61+ i 25 lat stażu; przy innych przyczynach po stronie zakładu pracy kobieta 55+ i 30 lat stażu, mężczyzna 60+ i 35 lat stażu albo bez względu na wiek 35 lat stażu (kobieta) lub 40 lat stażu (mężczyzna)
2. U ostatniego pracodawcy co najmniej 6 miesięcy zatrudnienia
3. Powód utraty pracy: likwidacja pracodawcy, zwolnienie grupowe, przyczyny leżące po stronie pracodawcy
4. Co najmniej 180 dni pobierania zasiłku dla bezrobotnych i nadal rejestracja w PUP

Kwota (od marca 2026): 1993,76 PLN brutto miesięcznie.
Trwa do osiągnięcia wieku emerytalnego (60/65 lat).
`,
    zrodlo: 'https://www.zus.pl/swiadczenia/swiadczenia-przedemerytalne -- pobrano 2026-05-13',
  },

  // ---- RODZINA BATCH ----

  '800-plus': {
    formularzOpis: `
Wniosek SW-R (rodzic) albo SW-O (opiekun), wyłącznie elektronicznie:
- eZUS, dawniej PUE ZUS (zus.pl/ezus): zaloguj się profilem zaufanym, e-Dowodem lub bankowością elektroniczną
- Bankowość elektroniczna: większość dużych banków (PKO, Pekao, mBank, Erste (dawniej Santander), ING, etc.)
- Portal Empatia (empatia.gov.pl)

POLA DO WYPEŁNIENIA:
1. Dane wnioskodawcy: imię, nazwisko, PESEL, adres, numer konta bankowego (IBAN)
2. Dane dziecka/dzieci: imię, nazwisko, PESEL każdego dziecka, data urodzenia
3. Przy opiece naprzemiennej: zaznaczyć i podać PESEL drugiego rodzica

WERYFIKACJA AUTOMATYCZNA:
ZUS weryfikuje dane z rejestru PESEL -- nie trzeba dołączać aktu urodzenia jeśli dziecko urodziło się w Polsce. Przy dzieciach urodzonych zagranicą -- akt urodzenia z tłumaczeniem.
`,
    szczegolyKwalifikacji: `
OKRESY ŚWIADCZENIOWE: zawsze od 1 czerwca do 31 maja.
Wnioski na nowy okres przyjmowane od 1 LUTEGO.
Jeśli złoży się wniosek:
- Od 1 lutego do 30 kwietnia: wypłata od 1 czerwca (bez opóźnienia)
- Od 1 maja do 31 maja: prawo od 1 czerwca, wypłata do 31 lipca
- W czerwcu: prawo od 1 czerwca, wypłata do 31 sierpnia
- Po 30 czerwca: wypłata od miesiąca złożenia wniosku (BRAK wyrównania wstecz)

OPIEKA NAPRZEMIENNA:
Jeśli rodzice rozwiedzeni z orzeczeniem o opiece naprzemiennej (co najmniej 50/50): każdy rodzic składa wniosek na pół świadczenia (400 PLN).

CUDZOZIEMCY:
Prawo do 800+ mają cudzoziemcy z prawem pobytu stałego lub czasowego, jeśli mieszkają w Polsce z dzieckiem. Spoza UE/EFTA muszą też być aktywni zawodowo w Polsce. Etat, zlecenie i firma liczą się, gdy podstawa składek to co najmniej 50% minimalnego wynagrodzenia (2403 PLN w 2026 r., 2475 PLN w 2027 r.). Bez tego progu liczą się m.in. KRUS, ulga na start, preferencyjne składki, Mały ZUS Plus, zasiłek dla bezrobotnych, urlop wychowawczy, emerytura i renta. Dziecko objęte obowiązkiem szkolnym musi uczyć się w polskiej placówce. Warunku aktywności nie ma, gdy dziecko jest obywatelem Polski albo ma orzeczenie o niepełnosprawności (po 16. urodzinach: stopień umiarkowany lub znaczny).
`,
    faq: `
P: Dziecko ukończyło 18 lat w sierpniu -- czy dostaje za sierpień?
O: Tylko do dnia 18. urodzin, za niepełny miesiąc kwota jest proporcjonalna.

P: Co jeśli urodziło się drugie dziecko w trakcie okresu świadczeniowego?
O: Należy złożyć nowy wniosek dla noworodka. Złożony w ciągu 3 miesięcy od porodu daje pieniądze od dnia urodzenia. ZUS automatycznie wlicza go do świadczenia.

P: Czy 800+ jest wliczane do dochodu przy innych świadczeniach?
O: NIE. Ustawa expressis verbis wyklucza 800+ z dochodu przy ocenie kryterium dochodowego innych świadczeń.
`,
    zrodlo: 'https://www.gov.pl/web/rodzina/800plus -- pobrano 2026-05-13',
  },

  'becikowe': {
    formularzOpis: `
Formularz SR-2 -- wniosek o ustalenie prawa do jednorazowej zapomogi z tytułu urodzenia się dziecka.
Składa się w MOPS lub urzędzie gminy (nie w ZUS) w miejscu zamieszkania albo przez internet na portalu Empatia (empatia.gov.pl).

POLA:
1. Dane wnioskodawcy: imię, nazwisko, PESEL, adres, konto bankowe
2. Dane dziecka: imię, nazwisko, PESEL, data urodzenia
3. Dochód rodziny: dochód netto za rok bazowy (rok poprzedzający okres zasiłkowy), na każdego członka rodziny
4. Oświadczenie o opiece medycznej: zaświadczenie lekarskie LUB od położnej że matka była pod opieką medyczną od max. 10 tygodnia ciąży

DOKUMENTY:
- Oryginalna kopia skróconego aktu urodzenia dziecka
- Zaświadczenie lekarskie o opiece medycznej od 10. tygodnia ciąży (wystawia lekarz prowadzący ciążę lub położna) -- BEZ TEGO WNIOSEK ZOSTANIE ODRZUCONY
- Dokumenty dochodowe: PIT za rok poprzedni lub zaświadczenie o dochodach z zakładu pracy
- Jeśli jest zmiana dochodu (np. utrata pracy): zaświadczenie z PUP, decyzja o zasiłku

TERMIN: 12 miesięcy od urodzenia dziecka. Po tym terminie becikowe przepada bezpowrotnie.
`,
    szczegolyKwalifikacji: `
Kryterium dochodowe 2026/2027: 1922 PLN netto na osobę w rodzinie miesięcznie.
Dochód liczony z roku bazowego. Przy zmianie dochodu (utrata/uzyskanie) stosuje się zasadę utraty/uzyskania dochodu.

CZĘSTO POMIJANE:
- Oboje rodzice mogą być wnioskodawcami -- jeśli matka nie złoży, może ojciec
- Opieka medyczna od 10. tygodnia ciąży jest wymogiem dla rodziców; nie dotyczy tylko opiekuna prawnego, opiekuna faktycznego i osoby, która przysposobiła dziecko
- Jeśli dziecko urodziło się martwe -- becikowe NIE przysługuje
- Przy adopcji: wniosek w ciągu 12 mies. od przysposobienia, wymóg opieki medycznej nie dotyczy
`,
    zrodlo: 'https://www.gov.pl/web/rodzina/becikowe -- pobrano 2026-05-13',
  },

  'kosiniakowe': {
    formularzOpis: `
Formularz SR-7 -- wniosek o świadczenie rodzicielskie.
Składa się w MOPS, urzędzie gminy albo przez internet na portalu Empatia (nie w ZUS).

POLA:
1. Dane wnioskodawcy: imię, nazwisko, PESEL, adres, konto bankowe
2. Dane dziecka/dzieci: imię, nazwisko, PESEL, data urodzenia
3. Oświadczenie: że wnioskodawca jest osobą uprawnioną (bezrobotny, student, zleceniobiorca bez ubezp. chorobowego, rolnik)
4. Oświadczenie, że nie pobiera się zasiłku macierzyńskiego z ZUS ani KRUS

TERMIN KRYTYCZNY:
- Wniosek złożony w ciągu 3 MIESIĘCY od porodu --> wypłata od dnia narodzin
- Wniosek złożony PO 3 MIESIĄCACH --> wypłata dopiero od miesiąca złożenia wniosku (tracisz pieniądze za poprzednie miesiące)

DOKUMENTY:
- Skrócony odpis aktu urodzenia dziecka
- Oświadczenie o nieuzyskiwaniu zasiłku macierzyńskiego z ZUS
- Zaświadczenie z uczelni (jeśli student)
`,
    szczegolyKwalifikacji: `
KOSINIAKOWE vs. ZASIŁEK MACIERZYŃSKI:
- Kosiniakowe: dla osób BEZ prawa do zasiłku macierzyńskiego (bezrobotni, studenci, umowy o dzieło, rolnicy)
- Zasiłek macierzyński: dla osób UBEZPIECZONYCH w ZUS (umowa o pracę, zlecenie z ubezpieczeniem, prowadzący działalność)

JEŚLI masz umowę zlecenie BEZ dobrowolnego ubezpieczenia chorobowego -- masz prawo do kosiniakowego.
JEŚLI masz umowę zlecenie Z dobrowolnym ubezpieczeniem chorobowym -- masz prawo do zasiłku macierzyńskiego (większe pieniądze).

Matka, która pobiera zasiłek dla bezrobotnych, dostaje różnicę między 1000 PLN a tym zasiłkiem, więc przy pełnym zasiłku może wyjść zero.
`,
    zrodlo: 'https://www.gov.pl/web/rodzina/swiadczenie-rodzicielskie -- pobrano 2026-05-13',
  },

  'ulga-prorodzinna': {
    formularzOpis: `
Formularz PIT/O -- załącznik do PIT-36 lub PIT-37 (rozliczenie roczne).
Dostępny na podatki.gov.pl lub w usługach podatki.gov.pl (e-PIT).

POLA W PIT/O dotyczące ulgi na dziecko:
Część C, wiersz 3 (Ulga na dzieci): liczba dzieci i kwota odliczenia.
Część E, osobno dla każdego dziecka:
- PESEL (gdy dziecko go nie ma: imię, nazwisko i data urodzenia)
- Liczba miesięcy, za które przysługuje ulga (max. 12)
- Kwota odliczenia na to dziecko

KWOTY ULGI (za 2026, wykazywane w PIT za 2026):
- Na 1 dziecko: 1112,04 PLN rocznie (92,67 PLN/mies.)
- Na 2 dzieci: łącznie 2224,08 PLN (po 1112,04 na każde)
- Na 3. dziecko: 2000,04 PLN rocznie (166,67 PLN/mies.)
- Na 4. i kolejne dziecko: 2700 PLN rocznie (225 PLN/mies.)
- Przy jednym dziecku: tylko gdy dochód w roku nie przekroczył 112.000 PLN (małżonkowie łącznie albo osoba samotnie wychowująca dziecko) lub 56.000 PLN (pozostali)

PRZY OPIECE NAPRZEMIENNEJ: każdy rodzic odlicza połowę ulgi.
JEŚLI ULGA WIĘKSZA OD PODATKU: urząd zwraca niewykorzystaną część ulgi do wysokości zapłaconych składek ZUS i zdrowotnej (część J w PIT-37 albo część M w PIT-36).
`,
    szczegolyKwalifikacji: `
Ulga na dziecko NIE przysługuje:
- Jeśli dziecko ukończyło 18 lat i nie uczy się (w szkole albo na studiach), chyba że dostaje zasiłek (dodatek) pielęgnacyjny albo rentę socjalną
- Jeśli dziecko studiuje, ale ukończyło 25 lat, chyba że dostaje zasiłek (dodatek) pielęgnacyjny albo rentę socjalną
- Jeśli dziecko wstąpiło w związek małżeński
- Jeśli pełnoletnie dziecko miało dochody powyżej 23.741,88 PLN w 2026 r. (12-krotność renty socjalnej, bez renty rodzinnej)

Przy JEDNYM dziecku: ulga tylko wtedy, gdy dochód nie przekroczył 112.000 PLN (małżonkowie łącznie albo osoba samotnie wychowująca dziecko) lub 56.000 PLN (pozostali). Przy wyższym dochodzie ulga nie przysługuje, chyba że dziecko ma orzeczenie o niepełnosprawności.

Przy dwojgu i więcej dzieci: brak limitu dochodowego.
`,
    faq: `
P: Dziecko ukończyło 25 lat w maju -- czy mam ulgę za styczeń-kwiecień?
O: TAK, za miesiące od stycznia do maja (5 miesięcy). Podajesz 5 w polu "liczba miesięcy".

P: Gdzie wykazać nadwyżkę ulgi nad podatkiem?
O: W części J w PIT-37 albo w części M w PIT-36 (dodatkowy zwrot ulgi na dzieci). Urząd zwraca nadwyżkę najwyżej do wysokości zapłaconych składek ZUS i zdrowotnej.
`,
    zrodlo: 'https://podatki.gov.pl/ulgi-i-odliczenia/ulga-na-dziecko-pit, sprawdzono 2026-12-26',
  },

  // ---- NIEPELNOSPRAWNOSC ----

  'swiadczenie-wspierajace': {
    formularzOpis: `
Formularz SWN: wniosek o świadczenie wspierające.
Składa się wyłącznie elektronicznie: przez PUE ZUS (eZUS), portal Empatia lub bankowość elektroniczną. Pracownik ZUS może pomóc w założeniu konta i złożeniu wniosku.

KROK 1: Uzyskanie decyzji ustalającej poziom potrzeby wsparcia.
Wniosek o ustalenie poziomu wsparcia składa się do WOJEWÓDZKIEGO ZESPOŁU ds. Orzekania o Niepełnosprawności (WZON).
Formularz WZON (PPW): dane osoby, orzeczenie o niepełnosprawności i kwestionariusz samooceny PPW-K. Dokumentacja medyczna nie jest brana pod uwagę.
Wynik: liczba punktów. Świadczenie należy się od 70 do 100 punktów.

KROK 2: Wniosek o świadczenie do ZUS (formularz SWN):
- Dane wnioskodawcy: imię, nazwisko, PESEL, adres, konto bankowe
- Numer decyzji WZON określający poziom potrzeby wsparcia

POZIOMY I KWOTY (2026):
- 95-100 pkt: 4353 PLN
- 90-94 pkt: 3562 PLN
- 85-89 pkt: 2375 PLN
- 80-84 pkt: 1583 PLN
- 75-79 pkt: 1188 PLN
- 70-74 pkt: 792 PLN
`,
    szczegolyKwalifikacji: `
Świadczenie wspierające działa od 2024 r. i nie zastępuje zasiłku pielęgnacyjnego: można z niego korzystać niezależnie od innych form wsparcia. Opiekun osoby, która je pobiera, traci jednak prawo do świadczenia pielęgnacyjnego, specjalnego zasiłku opiekuńczego i zasiłku dla opiekuna.

KLUCZOWE RÓŻNICE:
- Świadczenie wspierające: dla DOROSŁYCH (18+), wypłata ZUS bezpośrednio do osoby niepełnosprawnej
- Zasiłek pielęgnacyjny: dla dzieci i dorosłych, wypłaca gmina/MOPS, niższa kwota (215,84 PLN)

HARMONOGRAM WDRAŻANIA:
- 2024: osoby z decyzją na poziomie 87-100 pkt
- 2025: osoby z decyzją 78-86 pkt
- 2026: osoby z decyzją 70-77 pkt

Wniosek może złożyć sama osoba z niepełnosprawnością, jej pełnomocnik albo przedstawiciel ustawowy, np. opiekun prawny.
`,
    zrodlo: 'https://www.gov.pl/web/rodzina/swiadczenie-wspierajace -- pobrano 2026-05-13',
  },

  // ---- EKOLOGIA ----

  'bon-energetyczny': {
    formularzOpis: `
Wniosek o bon energetyczny -- składało się w gminie (urząd gminy lub MOPS) od 1 sierpnia do 30 września 2024.
UWAGA: była tylko edycja 2024, program jest zakończony i wniosków już nie można składać.

Pola wniosku:
- Dane wnioskodawcy: imię, nazwisko, PESEL, adres zameldowania
- Dane członków gospodarstwa domowego (wszyscy mieszkający pod tym samym adresem)
- Główne źródło ogrzewania (np. prąd, gaz, biomasa). Wpis do CEEB był potrzebny tylko do wyższej kwoty przy ogrzewaniu prądem
- Kryterium dochodowe: dochód za 2023 rok, zaświadczenie z US lub ZUS
- Numer konta bankowego do wypłaty

KWOTY:
- Jednoosobowe: 300 PLN (lub 600 PLN przy ogrzewaniu prądem zgłoszonym do CEEB)
- 2-3 osoby: 400 PLN (lub 800 PLN)
- 4-5 osob: 500 PLN (lub 1000 PLN)
- 6 i wiecej: 600 PLN (lub 1200 PLN)
`,
    szczegolyKwalifikacji: `
Kryterium dochodowe (za 2023):
- Jednoosobowe: do 2500 PLN netto miesięcznie
- Wieloosobowe: do 1700 PLN netto na osobę miesięcznie

WYŻSZE KWOTY (2x) są dla gospodarstw gdzie główne źródło ogrzewania jest zasilane prądem. Musi być wpisane do CEEB (Centralna Ewidencja Emisyjności Budynków).
`,
    zrodlo: 'https://www.gov.pl/web/gov/zloz-wniosek-o-wyplate-bonu-energetycznego, odczyt 2026-12-26',
  },

  // ---- BATCH B ----

  'zasilek-dla-bezrobotnych': {
    formularzOpis: `
Wniosek o zasiłek składany osobiście w Powiatowym Urzędzie Pracy (PUP) właściwym dla miejsca zamieszkania.
Można też przez portal praca.gov.pl (potrzebny podpis zaufany, osobisty albo kwalifikowany).

DOKUMENTY PRZY REJESTRACJI W PUP:
- Dowód osobisty lub paszport
- Świadectwa pracy (oryginały lub kopie potwierdzone przez pracodawcę) -- wszystkie potrzebne do ustalenia uprawnień (przy 20 latach stażu także starsze)
- Świadectwa ukończenia szkoły, dyplomy i inne dokumenty potwierdzające kwalifikacje (także przy stażu pracy)
- Dokumenty potwierdzające inne okresy ubezpieczenia (zaświadczenia z ZUS, KRUS)
- Po zamknięciu firmy: zaświadczenie z ZUS o okresie opłacania składek na ubezpieczenia społeczne i Fundusz Pracy, z podstawą ich wymiaru

PRZY REJESTRACJI PRZEZ INTERNET (praca.gov.pl):
- Wniosek o rejestrację jako osoba bezrobotna wypełniany online
- Skany dokumentów (świadectwa pracy, dyplom)
- Podpis zaufany, osobisty albo kwalifikowany

UWAGA: przy rejestracji przez internet status bezrobotnego masz od dnia złożenia kompletnego wniosku. Potem kontaktuj się z PUP co najmniej raz na 90 dni, inaczej stracisz status.
`,
    szczegolyKwalifikacji: `
Warunki do zasiłku:
1. Rejestracja w PUP jako bezrobotny
2. Przepracowanie co najmniej 365 dni w ciągu 18 miesięcy przed zarejestrowaniem (na umowie o pracę lub zlecenie z pełnym ZUS)
3. Ostatnia umowa nie skończyła się Twoim wypowiedzeniem (wyjątki: przeprowadzka, art. 55 KP) ani zwolnieniem dyscyplinarnym. Po porozumieniu stron zasiłek przysługuje po 90 dniach od rejestracji, chyba że powodem była przeprowadzka, upadłość, likwidacja pracodawcy albo zmniejszenie zatrudnienia

UWAGA -- kiedy zasiłek NIE przysługuje:
- Wypowiedzenie umowy przez pracownika (chyba że z powodu przeprowadzki albo umowę rozwiązano w trybie art. 55 KP)
- Zwolnienie dyscyplinarne (art. 52 KP)
- W ciągu 18 miesięcy przepracowanie mniej niż 365 dni

WYSOKOŚĆ 2026:
- Staż poniżej 20 lat (100%): 1783,90 PLN brutto przez pierwsze 90 dni, potem 1400,90 PLN (od 1.06.2026)
- Staż co najmniej 20 lat (120%): 2140,70 PLN brutto przez pierwsze 90 dni, potem 1681,10 PLN (od 1.06.2026)

OKRES POBIERANIA:
- 180 dni (standardowo, bez względu na stopę bezrobocia w powiecie)
- 365 dni: osoby z niepełnosprawnością, członkowie rodzin z Kartą Dużej Rodziny, osoby po 50. roku życia z co najmniej 20-letnim stażem, samotnie wychowujący dziecko do 18 lat, rodzice dziecka do 18 lat, gdy małżonek też jest bezrobotny i skończył mu się okres zasiłku
`,
    faq: `
P: Czy mogę pobierać zasiłek i jednocześnie szukać pracy w innym mieście?
O: Tak, ale musisz kontaktować się z PUP co najmniej raz na 90 dni. Brak kontaktu oznacza utratę statusu bezrobotnego i zasiłku.

P: Rozwiązałem umowę za porozumieniem stron -- czy dostanę zasiłek?
O: W większości przypadków TAK, ale z 90-dniowym odroczeniem wypłaty. Zasiłek zacznie się po 90 dniach od rejestracji.

P: Czy zasiłek dla bezrobotnych podlega podatkowi?
O: TAK, jest opodatkowany PIT i odprowadzana składka zdrowotna.
`,
    zrodlo: 'https://psz.praca.gov.pl/dla-bezrobotnych-i-poszukujacych-pracy/swiadczenia-pieniezne/zasilek-dla-osob-bezrobotnych -- pobrano 2026-05-13',
  },

  'karta-duzej-rodziny': {
    formularzOpis: `
Wniosek o Kartę Dużej Rodziny (KDR) -- przez portal Emp@tia (empatia.gov.pl) lub w gminie/urzędzie.

WNIOSEK ONLINE (Emp@tia):
1. Zaloguj się profilem zaufanym
2. Wybierz "Karta Dużej Rodziny" --> "Złóż wniosek"
3. Wypełnij dane wszystkich członków rodziny (imiona, PESEL, daty urodzenia)
4. Dla dzieci powyżej 18 lat -- dołącz oświadczenie o planowanym terminie ukończenia nauki (do 25 roku życia)
5. Karta elektroniczna jest w aplikacji mObywatel, plastikową odbierasz w gminie. Obie są bezpłatne, tylko późniejsze domówienie plastikowej kosztuje 10 PLN

POLA WNIOSKU:
- Dane małżonków/rodziców: imię, nazwisko, PESEL, adres
- Dane dzieci: imię, nazwisko, PESEL, data urodzenia, typ (biolog., adoptowane, w rodzinie zastępczej)
- Jeśli dziecko niepełnosprawne: numer orzeczenia o niepełnosprawności (brak wiekowego limitu)

DOKUMENTY (rzadko potrzebne, system weryfikuje automatycznie z PESEL):
- Oświadczenie o planowanym terminie ukończenia nauki (dla dzieci 18-25 lat)
- Orzeczenie o niepełnosprawności (dla dorosłych dzieci bez limitu wieku)
`,
    szczegolyKwalifikacji: `
Karta przysługuje rodzicom (lub opiekunom) z co najmniej 3 dzieci:
- Dzieci do 18 lat (bez kryterium dochodowego)
- Dzieci do 25 lat jeśli się uczą
- Dzieci z umiarkowanym lub znacznym stopniem niepełnosprawności bez limitu wieku, na czas ważności orzeczenia
- Rodziny zastępcze i adopcyjne również się kwalifikują

ZBIOROWE RABATY 2026 -- przykładowe:
- Kolej: rodzice i ich małżonkowie 37% na bilety jednorazowe, 49% na miesięczne
- Paszport: 50% ulgi dla rodziców, 75% dla dzieci
- Muzea: zniżki tylko u partnerów programu
- Parki narodowe: bezpłatny wstęp
- Kina, baseny, stacje paliw, sklepy: rabaty u partnerów, aktualna lista w wyszukiwarce na empatia.gov.pl

Karta jest BEZPŁATNA (wersja elektroniczna w mObywatelu i plastikowa, późniejsze domówienie plastikowej 10 PLN).
`,
    zrodlo: 'https://www.gov.pl/web/rodzina/karta-duzej-rodziny-ogolne -- pobrano 2026-05-13',
  },

  'dobry-start': {
    formularzOpis: `
Wniosek o świadczenie Dobry Start (300 PLN) -- wyłącznie elektronicznie:
- eZUS, dawniej PUE ZUS (zus.pl/ezus)
- Bankowość elektroniczna (większość banków)
- Portal Empatia

TERMIN SKŁADANIA: od 1 lipca do 30 listopada każdego roku.
Wypłata: wniosek z lipca lub sierpnia do 30 września, późniejszy do 2 miesięcy od złożenia.

POLA:
- Dane rodzica/opiekuna: imię, nazwisko, PESEL, numer konta bankowego
- Dane dziecka: imię, nazwisko, PESEL, rok szkolny do którego idzie
- Potwierdzenie, że dziecko będzie uczestniczyło w zajęciach szkolnych w nowym roku szkolnym
`,
    szczegolyKwalifikacji: `
300 PLN raz w roku na każde dziecko uczące się w szkole (nie w przedszkolu ani zerówce).
Wiek: do ukończenia 20 roku życia, lub 24 lata jeśli dziecko niepełnosprawne.
Brak kryterium dochodowego.

NIE PRZYSŁUGUJE:
- Na dzieci w zerówce (roczne przygotowanie przedszkolne)
- Na studentów wyższych uczelni

PRZYSŁUGUJE też uczniom szkół dla dorosłych i policealnych, jeśli mieszczą się w limicie wieku (20 lat, z orzeczeniem 24 lata).

UWAGA: wniosek do 30 listopada -- po tym terminie prawa się nie nabywa w tym roku szkolnym.
`,
    zrodlo: 'https://www.gov.pl/web/rodzina/dobry-start -- pobrano 2026-05-13',
  },

  'ulga-dla-mlodych': {
    formularzOpis: `
BRAK OSOBNEGO FORMULARZA -- ulga działa automatycznie.
Pracodawca NIE pobiera zaliczki na PIT od wynagrodzenia osoby do 26 lat (do limitu 85.528 PLN rocznie).

Przy rocznym rozliczeniu (PIT-36 lub PIT-37):
- W części D zeznania (przychody zwolnione z opodatkowania) wpisuje się przychody objęte ulgą do limitu
- e-PIT (usługa podatki.gov.pl) wypełnia to automatycznie na podstawie danych od pracodawcy

JEŚLI MASZ KILKU PRACODAWCÓW: każdy aplikuje ulgę osobno, można przekroczyć limit.
Przy przekroczeniu 85.528 PLN -- nadwyżka jest opodatkowana według skali, z kwotą wolną 30.000 PLN, więc w rocznym PIT może wyjść dopłata.
`,
    szczegolyKwalifikacji: `
Ulga dla młodych (art. 21 ust. 1 pkt 148 ustawy PIT):
- Dotyczy: umowy o pracę, umowy zlecenie, staże uczniowskie, praktyki absolwenckie, zasiłek macierzyński
- NIE dotyczy: działalności gospodarczej, umów o dzieło, najmu, kapitałów

Limit 2026: 85.528 PLN rocznie.
Zwolnione są: podatek PIT (12%/32%).
NIE są zwolnione: składki ZUS i NFZ (nadal pobierane).

Przy ukończeniu 26 lat w trakcie roku: ulga obejmuje przychody uzyskane do dnia 26. urodzin włącznie.
Przychody uzyskane od następnego dnia po 26. urodzinach są już opodatkowane.
`,
    faq: `
P: Mam 25 lat i pracuje na B2B -- czy dostane ulge?
O: NIE. Ulga dla mlodych dotyczy wylacznie umow o prace i zlecenie, nie dzialalnosci gospodarczej.

P: Zarabiam 90.000 PLN rocznie i mam 24 lata -- ile zaplace podatku?
O: Od 85.528 PLN: 0 PLN podatku. Nadwyżka 4.472 PLN mieści się w kwocie wolnej 30.000 PLN, więc bez innych dochodów w rozliczeniu rocznym też wychodzi 0 PLN, a pobrane od niej zaliczki urząd zwraca.
`,
    zrodlo: 'https://podatki.gov.pl/ulgi-i-odliczenia/ulga-dla-mlodych-pit, sprawdzono 2026-12-26',
  },

  'wspolne-rozliczenie': {
    formularzOpis: `
WSPOLNE ROZLICZENIE MALZONKOW -- w PIT-36 lub PIT-37 zaznacza sie opcje "Wspolne rozliczenie malzonkow".

POLA DO WYPELNIENIA:
- Dane obojga malzonkow: imie, nazwisko, PESEL
- Przychody kazdego z malzonkow osobno (w odpowiednich rubrykach)
- Ulgi i odliczenia (laczone)
- Wniosek może złożyć jedno z małżonków albo oboje

KIEDY SIE OPLACA:
- Gdy jedno z malzonkow zarabia znacznie wiecej niz drugie (duza roznica dochodow)
- Gdy jedno z malzonkow nie osiaga zadnych dochodow lub ma bardzo niskie dochody
- Gdy jedno z małżonków przekracza 120.000 PLN dochodu, a połowa łącznego dochodu mieści się w progu 12% (razem do 240.000 PLN)
`,
    szczegolyKwalifikacji: `
Warunki wspolnego rozliczenia:
- Zwiazek malzenski przez caly rok podatkowy (lub od slubu do konca roku, przy slubie w ciagu roku)
- Wspólność majątkowa przez cały ten czas (przy rozdzielności majątkowej nie można rozliczyć się wspólnie)
- Oboje mają nieograniczony obowiązek podatkowy w Polsce. Wyjątek: jedno albo oboje mieszkają dla celów podatkowych w innym kraju UE, EOG lub w Szwajcarii, co najmniej 75% ich łącznych przychodów podlega opodatkowaniu w Polsce i mają certyfikat rezydencji
- Żadne z małżonków nie może rozliczać firmy podatkiem liniowym, ryczałtem ani kartą podatkową (najem prywatny na ryczałcie nie przeszkadza)

MECHANIZM:
Lacza sie dochody, dziela na pol, od kazdej polowy liczy sie podatek, mnozy x 2.
Efekt: jesli jedno zarabia 0, a drugie 200.000 PLN -- podatek jak od dwojga po 100.000 PLN (tylko 12% zamiast 32% od nadwyzki).

Mozna rozliczac sie wspolnie rowniez jako:
- Wdowiec/wdowa: jeśli małżonek zmarł w trakcie roku podatkowego albo po jego końcu, ale przed złożeniem zeznania
`,
    zrodlo: 'https://podatki.gov.pl/poradniki-i-informatory/wspolne-rozliczenie-malzonkow, sprawdzono 2026-12-26',
  },

  'opp-1-5-procent': {
    formularzOpis: `
1,5% PODATKU DLA OPP -- w zeznaniu rocznym, bez osobnego formularza. Emeryci i renciści z PIT-40A, którzy nie składają zeznania: oświadczenie PIT-OP do 30 kwietnia.
W PIT-36 lub PIT-37 (lub e-PIT) wypelnia sie pole "Wniosek o przekazanie 1,5% podatku naleznego":
- Numer KRS wybranej Organizacji Pozytku Publicznego (OPP)
- Kwota: system oblicza automatycznie (1,5% podatku naleznego)
- Opcjonalnie: cel szczegolowy (np. imie podopiecznego lub konkretny projekt)
- Opcjonalnie: zgoda na udostepnienie danych OPP (imie, nazwisko, kwota)

WAZNE: mozna podac wylacznie OPP ktora ma status OPP nadany przez sad. Wykaz: niw.gov.pl/opp/wykaz-opp.
`,
    szczegolyKwalifikacji: `
1,5% nie zmniejsza TWOJEGO zobowiazania podatkowego -- to pieniadze ktore i tak trafi do budzetu, a ty decydujesz gdzie.
Jesli zaplaciles za duzy podatek w ciagu roku (zaliczki), US zwraca nadplate + przekazuje 1,5% wybranej OPP.

Termin zlozenia wniosku: do 30 KWETNIA (razem z PIT). Potem OPP można wskazać lub zmienić tylko w korekcie zeznania złożonej w ciągu miesiąca od końca terminu.

Zeznanie złożone po terminie albo korekta później niż miesiąc po terminie: 1,5% zostaje w budżecie.
`,
    zrodlo: 'https://podatki.gov.pl/poradniki-i-informatory/jak-przekazac-1-5-podatku-na-rzecz-opp-pit, sprawdzono 2026-12-26',
  },

  'ulga-termomodernizacyjna': {
    formularzOpis: `
Formularz PIT/O, załącznik do PIT-36, PIT-37, PIT-36L albo PIT-28 (ryczałt).
Wpisujesz kwotę wydatków na termomodernizację, najwyżej 53 000 PLN na podatnika.

DOKUMENTY DO ZACHOWANIA (nie dołącza się ich do PIT, ale urząd może o nie poprosić):
- Faktury od czynnego podatnika VAT

Trzeba być WŁAŚCICIELEM albo WSPÓŁWŁAŚCICIELEM domu jednorodzinnego (także w zabudowie szeregowej i bliźniaczej).
Mieszkanie w bloku i najem: ulga nie przysługuje.
`,
    szczegolyKwalifikacji: `
Limit: 53 000 PLN na podatnika na wszystkie takie inwestycje łącznie (małżonkowie razem do 106 000 PLN).

Można odliczyć m.in.: ocieplenie, wymianę okien, drzwi i bram garażowych, pompę ciepła, kocioł na biomasę,
przyłącze do sieci ciepłowniczej, panele fotowoltaiczne, magazyn energii, kolektory słoneczne, wentylację z odzyskiem ciepła.

NIE można odliczyć: kotłów gazowych i olejowych (od 2025 r.), kotłów węglowych, klimatyzatora,
remontu bez związku z termomodernizacją oraz części zapłaconej z dotacji.

Inwestycję trzeba zakończyć w ciągu 3 lat od końca roku pierwszego wydatku.
Czego nie odliczysz od razu, odliczysz w kolejnych latach, najdłużej przez 6 lat od końca roku pierwszego wydatku.
`,
    zrodlo: 'https://www.podatki.gov.pl/ulgi-i-odliczenia/ulga-termomodernizacyjna-pit-kto-i-ile-moze-odliczyc -- sprawdzono 2026-12-26',
  },

  'ulga-rehabilitacyjna': {
    formularzOpis: `
Formularz PIT/O -- załącznik do PIT-36, PIT-37 albo PIT-28.
Część B (odliczenia od dochodu), wiersz 3: "Ulga rehabilitacyjna".

KATEGORIE WYDATKOW (wybrane najwazniejsze):
A) Limitowane (max 2280 PLN rocznie na każdy wydatek):
- Używanie samochodu osobowego (własność albo współwłasność)
- Utrzymanie psa asystującego
- Opłacenie przewodnika
- Pieluchomajtki, podkłady i wkłady anatomiczne
Leki liczy się inaczej: nadwyżka ponad 100 PLN w miesiącu, bez limitu 2280 PLN.

B) Nielimitowane (cala kwota):
- Zakup i naprawa sprzetu rehabilitacyjnego (wzki, lozka, aparaty sluchowe)
- Pobyt na turnusie rehabilitacyjnym
- Własna dopłata do protezy, ortezy, wózka (bez części, którą ktoś dofinansował lub zwrócił)
- Adaptacja mieszkania na potrzeby niepelnosprawnosci (podjazd, uchwyt)
- Tłumacz języka migowego
- Kolonie i obozy dla dzieci i młodzieży z niepełnosprawnością

DOKUMENTY: faktury VAT ze swoim imieniem i nazwiskiem (lub PESEL). Wystarczy też rachunek albo potwierdzenie przelewu, jeśli wynika z nich, kto, kiedy, komu, ile i za co zapłacił. Dla leków potrzebne jest też zalecenie lekarza specjalisty.
`,
    szczegolyKwalifikacji: `
Ulga przyslugi:
- Osobie z orzeczeniem o niepelnosprawnosci (lub rencie z tytulu niezdolnosci do pracy)
- Podatnikowi, ktory utrzymuje finansowo osobe niepelnosprawna (malzonek, dzieci, rodzice, rodzenstwo) pod warunkiem ze roczny dochod tej osoby nie przekroczył 23.741,88 PLN w 2026 r.

Przy lekach: odlicza sie tylko nadwyzke ponad 100 PLN MIESIECZNE (jesli w danym miesiacu wydales 80 PLN -- nic nie odliczasz; jesli 250 PLN -- odliczasz 150 PLN).

Samochód: do 2280 PLN rocznie. Paragonów za paliwo nie trzeba zbierać, ale wydatek trzeba uprawdopodobnić. Auto musi być własnością albo współwłasnością osoby z niepełnosprawnością lub podatnika, który ją utrzymuje.
`,
    zrodlo: 'https://podatki.gov.pl/ulgi-i-odliczenia/ulga-rehabilitacyjna-pit, sprawdzono 2026-12-26',
  },

  'ulga-internetowa': {
    formularzOpis: `
Formularz PIT/O -- część B, wiersz 5: "Ulga internetowa".
Limit: 760 PLN rocznie (staly, nie zmieniany od lat).

DOKUMENTY: faktury za internet od dostawcy (imie/nazwisko lub PESEL podatnika musi byc na fakturze).
Przy faktuurze na malzonka/rodzica -- trudniej udowodnic prawo do odliczenia. Lepiej miec umowe na siebie.

UWAGA: ulge mozna stosowac tylko przez 2 KOLEJNE lata podatkowe (rok po roku, bez przerwy). Pierwszy raz można ją odliczyć najpóźniej w zeznaniu za 2026 r., potem jeszcze za 2027 r. Od 2027 r. nie można już zacząć z niej korzystać.
`,
    szczegolyKwalifikacji: `
Ograniczenie "2 kolejne lata" -- interpretacja:
Z ulgi internetowej można skorzystać tylko w 2 latach, które następują po sobie, a pierwszy raz najpóźniej w zeznaniu za 2026 r. Jesli w 2020 i 2021 juz z niej skorzystales -- w 2022 juz nie mozesz. Jeśli skorzystałeś tylko w 2020, a w 2021 już nie, drugi rok przepadł. Jeśli pierwszy raz odliczyłeś ją za 2025 r., możesz jeszcze za 2026 r.

Warto sprawdzic PIT z lat ubieglych czy ulga byla stosowana.
`,
    zrodlo: 'https://podatki.gov.pl/ulgi-i-odliczenia/ulga-na-internet-pit, sprawdzono 2026-12-26',
  },

  'ulga-ikze': {
    formularzOpis: `
Formularz PIT/O -- czesc B -- "Wplaty na Indywidualne Konto Zabezpieczenia Emerytalnego (IKZE)".

POLA:
- Kwota wplacona na IKZE w roku podatkowym (potwierdzona przez instytucje finansowa)
- Limit odliczenia: 11.304 PLN za 2026 r. (lub 16.956 PLN dla prowadzących DG), 12.039,60 PLN za 2027 r. (lub 18.059,40 PLN dla prowadzących DG)

DOKUMENT: potwierdzenie wpłat na IKZE, np. potwierdzenie przelewu (kto, komu, ile i za co wpłacił).
`,
    szczegolyKwalifikacji: `
IKZE vs. IKE:
- IKZE: wplaty odlicza sie od dochodu TERAZ (oszczednosc podatkowa), przy wyplacie po 65. roku zycia placi sie 10% podatku zryczaltowanego
- IKE: brak odliczenia na wejsciu, wyplata po 60 latach CALKOWICIE zwolniona z podatku

Limit wpłat na IKZE w 2026 r.: 11.304 PLN, dla prowadzących DG 16.956 PLN. W 2027 r.: 12.039,60 PLN, dla prowadzących DG 18.059,40 PLN.
Limit wpłat na IKE: 28.260 PLN w 2026 r., 30.099 PLN w 2027 r.

Mozna miec jednoczesnie IKE i IKZE (i PPK i PPE).
`,
    zrodlo: 'https://podatki.gov.pl/ulgi-i-odliczenia/ulga-na-ikze-pit, sprawdzono 2026-12-26',
  },

  'ulga-na-start': {
    formularzOpis: `
ULGA NA START -- brak osobnego formularza, dziala automatycznie przez pierwsze 6 miesiecy dzialalnosci.

Rejestracja ubezpieczenia: tylko ZUS ZZA (ubezpieczenie zdrowotne, kod od 05 40) w ciagu 7 dni od startu firmy, BEZ spolecznych.

PRZY PRZEJSCIU NA PREFERENCYJNY ZUS (po 6 mies.):
- Najpierw wyrejestrowanie ZUS ZWUA (kod od 05 40), potem formularz ZUS ZUA (kod od 05 70) -- zgloszenie do ubezpieczen spolecznych na preferencyjnych skladkach
- Termin: w ciagu 7 dni od zakonczenia 6-miesecznego okresu ulgi na start

UWAGA: dlugosc okresu ulgi na start liczy sie w MIESIACACH od dnia rozpoczecia dzialalnosci, nie od rejestracji w CEIDG.
`,
    szczegolyKwalifikacji: `
Ulga na start -- 6 pelnych miesiecy calendarowych od rozpoczecia dzialalnosci:
- Brak skladek spolecznych ZUS (emerytalnej, rentowej, wypadkowej, chorobowej)
- Tylko skladka zdrowotna (9% dochodu, min. 445,50 PLN od lutego 2027, za styczeń 2027 min. 432,54 PLN)
- Brak ubezpieczenia chorobowego = brak prawa do zasilku chorobowego i macierzynskiego

Po 6 mies.: przejscie na preferencyjny ZUS (nizsze skladki przez kolejne 24 miesiace).

Ulga NIE przyslugi jesli:
- Przynajmniej w ciagu ostatnich 60 miesiecy prowadzilo sie DG
- Nowa DG jest swiadczeniem uslug na rzecz bylego pracodawcy (w tym samym zakresie)
`,
    zrodlo: 'https://www.biznes.gov.pl/pl/portal/00285 (sprawdzono 2026-12-26)',
  },

  'preferencyjny-zus': {
    formularzOpis: `
Formularz ZUS ZUA -- zgloszenie do ubezpieczen spolecznych (preferencyjne skladki).
Sklada sie w ZUS (oddzial, PUE ZUS) w ciagu 7 dni od rozpoczecia preferencyjnego okresu.

POLA ZUS ZUA:
- Dane platnika (przedsiebiorcy): NIP, REGON, imie, nazwisko, PESEL, adres
- Kod tytulu ubezpieczenia: 05 70 (preferencyjny ZUS -- pierwszy)
- Daty ubezpieczenia: od kiedy stosuje sie preferencyjne skladki
- Wymiar ubezpieczenia: pelne ubezpieczenie spoleczne

Dodatkowo ZUS DRA -- deklaracja rozliczeniowa: skladana co miesiac do 20. dnia kolejnego miesiaca.
`,
    szczegolyKwalifikacji: `
PREFERENCYJNY ZUS -- przez 24 miesiace (po 6 mies. ulgi na start LUB od razu po zarejestrowaniu DG jesli nie korzystalo sie z ulgi na start):

Podstawa wymiaru 2027: 1485 PLN (30% minimalnego wynagrodzenia 4950 PLN)
Skladki spoleczne razem z chorobowa (2027): ok. 470 PLN/mies.
- Zdrowotna: 9% dochodu (min. 445,50 PLN od lutego 2027, za styczeń 2027 min. 432,54 PLN)

Po 24 mies.: pelny ZUS (podstawa 6019,80 PLN w 2027, składki społeczne z chorobową ok. 2052 PLN/mies.).
Mozliwosci dalej: Maly ZUS Plus (jesli przychod do 120.000 PLN rocznie).
`,
    zrodlo: 'https://www.biznes.gov.pl/pl/portal/00286 (sprawdzono 2026-12-26)',
  },

  'maly-zus-plus': {
    formularzOpis: `
Zgłoszenie: ZUS ZWUA i ZUS ZUA z kodem od 05 90 albo 05 92, potem ZUS DRA część II z przychodem i dochodem.

TERMIN: do 31 stycznia danego roku. Kto spełni warunki w trakcie roku (np. po preferencyjnym ZUS), zgłasza się w ciągu 7 dni.

DOKUMENTY: przychód i dochód firmy z poprzedniego roku kalendarzowego.
`,
    szczegolyKwalifikacji: `
Warunek: w poprzednim roku firma działała co najmniej 60 dni i miała przychód do 120 000 PLN.

PODSTAWA SKŁADEK SPOŁECZNYCH: połowa przeciętnego miesięcznego DOCHODU z poprzedniego roku, w 2027 r. od 1485 PLN do 6019,80 PLN.
Przychód służy tylko do sprawdzenia limitu 120 000 PLN (przy ryczałcie za dochód uznaje się 50% przychodu).

Limit: 36 miesięcy w ciągu 60 miesięcy prowadzenia firmy. Od 2026 r. wszyscy liczą limit od nowa.

Nie skorzysta osoba, która robi dla byłego pracodawcy to samo, co na etacie w tym lub zeszłym roku, i osoba na karcie podatkowej ze zwolnieniem z VAT.
Mały ZUS Plus nie dotyczy składki zdrowotnej (liczy się ją osobno).
`,
    zrodlo: 'https://www.biznes.gov.pl/pl/portal/00284 -- sprawdzono 2026-12-26',
  },

  'emerytura-rolnicza': {
    formularzOpis: `
Formularz KRUS SR-20 -- wniosek o emeryture rolnicza.
Sklada sie w oddziale KRUS wlasciwym dla miejsca zamieszkania.

POLA:
- Dane wnioskodawcy: imie, nazwisko, PESEL, numer ewidencyjny KRUS, adres
- Okresy ubezpieczenia rolniczego: daty od-do, nazwy gospodarstw
- Ewentualne okresy ubezpieczenia w ZUS (do stażu 25 lat liczą się tylko osobom urodzonym przed 1.01.1949)
- Konto bankowe do wyplaty
- Oswiadczenie o zaprzestaniu (lub niezaprzestaniu) prowadzenia dzialalnosci rolniczej

DOKUMENTY:
- Dowod osobisty
- Zaswiadczenia o pracy w rolnictwie (z KRUS lub zaswiadczenia z gmin)
- Zaswiadczenie z ZUS o ewentualnych okresach ubezpieczenia spolecznego
- Dokumenty dot. dzialalnosci rolniczej (akt wlasnosci gruntu, dzierzawa)
`,
    szczegolyKwalifikacji: `
Wiek emerytalny KRUS 2026:
- Kobiety: 60 lat
- Mezczyzni: 65 lat

Wymagany staz ubezpieczenia rolniczego: 25 lat wyłącznie w KRUS. Okresy z ZUS liczą się tylko osobom urodzonym przed 1.01.1949.

Emerytura rolnicza sklada sie z:
1. Czesc skladkowa: 1% emerytury podstawowej za kazdy rok ubezpieczenia (1780,64 PLN x 1%)
2. Część uzupełniająca: 95% emerytury podstawowej, a powyżej 20 lat stażu o 0,5% mniej za każdy rok, najmniej 85%

Minimalna emerytura rolnicza (2026): 1978,49 PLN brutto.

WAZNE: jesli rolnik prowadzi dzialalnosc rolnicza po osiagnieciu wieku emerytalnego -- dostaje pełną emeryturę. Od 15.06.2022 prowadzenie gospodarstwa nie zmniejsza emerytury rolniczej.
`,
    zrodlo: 'https://www.gov.pl/web/krus/waloryzacja-emerytur-i-rent-rolniczych-od-1-marca-2026-r -- pobrano 2026-05-13',
  },

  'stypendium-socjalne': {
    formularzOpis: `
Wniosek o stypendium socjalne -- sklada sie na uczelni (dziekanat lub system USOS/wirtualna uczelnia).
Formularz jest UCZELNIANY (kazda uczelnia ma wlasny), ale pola sa podobne.

TYPOWE POLA:
- Dane studenta: imie, nazwisko, PESEL, numer albumu, adres zamieszkania
- Sklad rodziny: wszystkie osoby we wspolnym gospodarstwie domowym (imiona, stopien pokrewienstwa)
- Dochody kazdego czlonka rodziny: ze wszystkich zrodel za poprzedni rok rozliczeniowy
- Konto bankowe studenta

DOKUMENTY:
- Zaswiadczenia o dochodach (PIT, zaswiadczenie z ZUS o emeryturze, zaswiadczenie z US)
- Przy utracie dochodu: swiadectwo pracy, decyzja PUP o zasilku
- Zaswiadczenie ze szkoly dla niepelnoletniego rodzenstwa
- Jesli student samodzielnie finansowo: oswiadczenie + dokumentacja (trudniejsze do udowodnienia)
`,
    szczegolyKwalifikacji: `
Kryterium dochodowe jest ustawowe: 45% minimalnego wynagrodzenia z 1 stycznia roku poprzedzajacego rok akademicki. 2025/2026: 1908,90 PLN, 2026/2027: 2099,70 PLN netto na osobe w rodzinie. Uczelnia nie moze go podwyzszyc.
Uczelnia ustala w regulaminie wysokość stypendium, nie próg dochodu.

W szczególnie uzasadnionych przypadkach (np. koszty studiów poza miejscem stałego zamieszkania, choroba lub niepełnosprawność w rodzinie) można dostać stypendium socjalne w zwiększonej wysokości, według regulaminu uczelni. Łącznie ze stypendium rektora najwyżej 3777,20 PLN miesięcznie (38% wynagrodzenia profesora, od 1.01.2027).

Stypendium moze byc laczone z: stypendium rektora, stypendium ministra, zapomoga.
NIE MOZE byc laczone z: jednolitym stypendium socjalnym z innej uczelni (nie mozna pobierac z dwoch uczelni jednoczesnie).

Termin skladania: zwykle wrzesien-pazdziernik na nowy rok akademicki. Sprawdz harmonogram swojej uczelni.
`,
    zrodlo: 'https://www.gov.pl/web/nauka/swiadczenia-dla-studentow-w-roku-akademickim-20262027 (sprawdzono 2026-12-26)',
  },

  'refundacja-okularow-nfz': {
    formularzOpis: `
Wniosek o refundacje wyrobu medycznego (okulary korekcyjne) -- nie składasz osobnego wniosku. Zlecenie na wyrób medyczny wystawia okulista PRZED zakupem okularów. Optyk z umową z NFZ odlicza refundację od ceny i sam rozlicza się z NFZ.

PROCEDURA:
1. Wizyta u okulisty (optometrysta nie wystawia zleceń, może dać skierowanie do okulisty)
2. Okulista wystawia elektroniczne zlecenie na wyrób medyczny
3. Udaj sie do optyka MAJACEGO UMOWE Z NFZ (sprawdz na nfz.gov.pl --> znajdz swiadczeniodawce)
4. Optyk realizuje zlecenie i wystawia fakture
5. NFZ refunduje cześć kosztow bezposrednio optykowi (pacjent placi tylko doplata)

WAZNE: jesli poidziesz do optyka BEZ umowy z NFZ, pieniadze stracisz. Sprawdz liste kontraktowanych punktow.
`,
    szczegolyKwalifikacji: `
Limity refundacji NFZ (2026):
- Limit za jedno szkło: 25 PLN (sfera do 6,00 D i cylinder do 2,00 D), 100 PLN (sfera od 6,25 D albo cylinder od 2,25 D), 350 PLN (sfera od 10,00 D)
- Dorośli: wkład własny 30% przy limicie 25 PLN i 10% przy wyższych, czyli najwyżej 35, 180 albo 630 PLN za parę
- Dzieci do 18 lat: bez wkładu własnego, najwyżej 50, 200 albo 700 PLN za parę, nie częściej niż raz na 6 miesięcy
- Oprawki: bez refundacji
- Soczewki kontaktowe: raz na rok, tylko stożek rogówki, różnica wady powyżej 4 D albo brak soczewki w oku; twarde do 600 PLN, miękkie do 150 PLN, wkład własny 10%

Czestotliwosc: dorosli -- refundacja raz na 2 lata.

Badanie okulistyczne NFZ: bezplatne (do okulisty potrzebne jest skierowanie, np. od lekarza POZ albo optometrysty z umową z NFZ; do optometrysty idziesz bez skierowania).
`,
    zrodlo: 'https://www.nfz.gov.pl/dla-pacjenta/ubezpieczenia-w-nfz/zaopatrzenie-w-wyroby-medyczne/ -- pobrano 2026-05-25',
  },

  'karta-ekuz': {
    formularzOpis: `
Wniosek o EKUZ (Europejska Karta Ubezpieczenia Zdrowotnego) -- przez internet na pacjent.gov.pl.
LUB: oddzial NFZ wlasciwy dla miejsca zamieszkania.

WNIOSEK ONLINE (pacjent.gov.pl):
1. Zaloguj sie profilem zaufanym
2. Wybierz "EKUZ"
3. Wypelnij: dane osobowe, cel wyjazdu (turystyczny/zawodowy/studyjny)
4. Karta wysylana pocztą na adres zamieszkania w ciągu 5 dni roboczych, a od czerwca do września 10 dni roboczych (lub odbiór osobisty w NFZ)

UWAGA: gdy nie masz karty, a potrzebujesz leczenia za granicą, możesz złożyć do NFZ wniosek o certyfikat tymczasowo zastępujący EKUZ. Na przyszły okres dostaniesz go najwyżej na 30 dni, wstecz najwyżej na 90 dni.
`,
    szczegolyKwalifikacji: `
EKUZ uprawnia do niezbednej pomocy medycznej w krajach EU/EOG/Szwajcarii na takich samych warunkach jak obywatel danego kraju.

NIE OBEJMUJE:
- Leczenia planowego (czyli celowo jadac na operacje za granice)
- Leczenia prywatnego (tylko publiczna sluzba zdrowia w danym kraju)
- Transportu powrotnego do Polski (to ubezpieczenie turystyczne)

WAŻNOŚĆ zależy od statusu: pracujący 3 lata, emeryci w wieku emerytalnym 20 lat, młodsi emeryci 5 lat, dzieci do 18. roku życia, studenci i renciści 18 miesięcy, osoby na zleceniu 6 miesięcy, bezrobotni 2 miesiące. Po wygasnieciu mozna odnowic bezplatnie (bez limitu odnowen).

UWAGA: EKUZ to nie ubezpieczenie turystyczne. Na wyjazdy wakacyjne zaleca sie rowniez wykupienie ubezpieczenia turystycznego (m.in. na transport medyczny powrotny).
`,
    zrodlo: 'https://pacjent.gov.pl/ekuz -- pobrano 2026-05-13',
  },

  // ---- BATCH C ----

  'stypendium-rektora': {
    formularzOpis: `
Wniosek o stypendium rektora -- sklada sie na uczelni (dziekanat lub system USOS/wirtualna uczelnia).
Formularz uczelniany. Termin: zwykle pazdziernik (sprawdz harmonogram swojej uczelni).

DOKUMENTY:
- Zaswiadczenia o osiagnieciach naukowych (publikacje, patenty, nagrody naukowe)
- Zaswiadczenia o osiagnieciach artystycznych (nagrody, wystawy, spektakle)
- Dokumenty potwierdzajace osiagniecia sportowe (współzawodnictwo co najmniej na poziomie krajowym)
- Srednia ocen za poprzedni rok akademicki (lub semestr) -- zwykle wyciagana z USOS automatycznie
`,
    szczegolyKwalifikacji: `
Stypendium rektora przyznawane najlepszym studentom (zwykle top 10% studentow na kierunku):
- Kryterium naukowe: wysokie osiagniecia naukowe (publikacje, udział w konferencjach, nagrody)
- Kryterium artystyczne: wybitne osiagniecia artystyczne potwierdzone konkursami/nagrodami
- Kryterium sportowe: osiągnięcia we współzawodnictwie co najmniej na poziomie krajowym
- Wyróżniające wyniki w nauce (średnia ocen) to osobna podstawa, ustawa nie wymaga do nich dodatkowych osiągnięć. Szczegółowe kryteria ustala regulamin uczelni

Brak kryterium dochodowego.
Mozna laczyc ze stypendium socjalnym.
Na I roku studiów I stopnia: stypendium gwarantowane dla osób przyjętych w roku matury, które są laureatami olimpiady międzynarodowej, laureatami lub finalistami olimpiady stopnia centralnego albo medalistami mistrzostw Polski. Pozostali według regulaminu uczelni.
`,
    zrodlo: 'https://www.gov.pl/web/nauka/swiadczenia-dla-studentow-w-roku-akademickim-20262027 (sprawdzono 2026-12-26)',
  },

  'stypendium-szkolne': {
    formularzOpis: `
Wniosek o stypendium szkolne -- sklada sie w urzedzie gminy lub MOPS w ciagu 15 dni od poczatku roku szkolnego.
Formularz gminny (rozny w kazdej gminie).

TYPOWE POLA:
- Dane ucznia: imie, nazwisko, PESEL, klasa, szkola
- Dane rodzicow/opiekunow: imie, nazwisko, PESEL, adres
- Sklad rodziny: wszyscy zamieszkali wspolnie
- Dochody netto: ze wszystkich zrodel, za ostatni miesiac przed zlozeniem wniosku
- Podpis rodzica/opiekuna lub pelnoletni ucznia

TERMIN: do 15 wrzesnia (rok szkolny 1 wrzesnia - 31 sierpnia).
Wyjątek: w szkołach, w których zajęcia zaczynają się w lutym, do 15 lutego, a w kolegiach pracowników służb społecznych do 15 października.
`,
    szczegolyKwalifikacji: `
Kryterium dochodowe: 823 PLN netto na osobę w rodzinie miesięcznie (kryterium z pomocy społecznej).

Stypendium szkolne przeznaczone na:
- Zakup podreczinikow, pizornikow, materialy edukacyjne
- Oplaaty za zajeecia pozaszkolne (muzyczna szkola, jezyki obce)
- Komputer/tablet do nauki (przy odpowiednim udokumentowaniu)
- Stroj sportowy na WF

Forma wyplaty: zwykle REFUNDACJA faktur/paragonow (nie gotowka). Trzeba zbierac dokumenty zakupow.
Niektore gminy wyplacaja jako zapomoga pieniezna lub bony towarowe.
`,
    zrodlo: 'https://www.gov.pl/web/edukacja/stypendium-szkolne-oraz-zasilek-szkolny -- pobrano 2026-05-13',
  },

  'zasilek-szkolny': {
    formularzOpis: `
Wniosek o zasilek szkolny -- sklada sie w urzedzie gminy lub MOPS.
W ciagu 2 MIESIECY od zdarzenia losowego uprawniajacego do zasilku.

POLA: podobne do stypendium szkolnego.
KLUCZOWE ROZNICE: trzeba opisac zdarzenie losowe (pozar, powodz, wypadek, smiesc w rodzinie, etc.) i dolac dokumentacje (np. zaswiadczenie z policji o poarze, akt zgonu, etc.).
`,
    szczegolyKwalifikacji: `
Zasilek szkolny to jednorazowe swiadczenie (max. 620 PLN) dla uczniow, ktorych sytuacja zyciowa pogorszyła sie z powodu zdarzenia losowego:
- Pozar, powodz, zdarzenie losowe
- Smiesc rodzica lub opiekuna
- Nagla choroba czlonka rodziny

Brak kryterium dochodowego (zdarzenie losowe jest kluczowe, nie dochod).
Mozna laczyc ze stypendium szkolnym.
`,
    zrodlo: 'https://www.gov.pl/web/edukacja/stypendium-szkolne-oraz-zasilek-szkolny -- pobrano 2026-05-13',
  },

  'zasilek-macierzynski-krus': {
    formularzOpis: `
Formularz SR-24A -- wniosek o zasilek macierzynski z KRUS.
Sklada sie w oddziale KRUS wlasciwym dla miejsca zamieszkania.

POLA:
- Dane wnioskodawcy: imie, nazwisko, PESEL, numer ewidencyjny KRUS, adres, konto bankowe
- Data urodzenia dziecka lub data przysposobieniu
- Oswiadczenie ze wnioskodawca podlega ubezpieczeniu w KRUS i nie pobiera zasilku z ZUS

DOKUMENTY:
- Skrocony odpis aktu urodzenia dziecka
`,
    szczegolyKwalifikacji: `
Zasilek macierzynski z KRUS przyslugi ubezpieczonym rolnikom:
- Matka: podlega ubezpieczeniu emerytalno-rentowemu w KRUS (roczny staż nie jest wymagany)
- Ojciec: może przejąć zasiłek po co najmniej 14 tygodniach albo gdy matka zmarła lub porzuciła dziecko. Po zakończeniu zasiłku matki ma też własny zasiłek przez 9 tygodni (wniosek SR-24B w ciągu 3 miesięcy od końca zasiłku matki)

Wysokosc (2026): 1000 PLN miesiecznie (jednolita kwota, niezalezna od dochodow).
Czas wyplaty: 52 tygodnie przy jednym dziecku, 65 przy dwojgu, 67 przy trojgu, 69 przy czworgu, 71 przy pięciorgu i więcej.

UWAGA: rolnik pobierajacy zasilek macierzynski z KRUS NIE MOZE jednoczesnie pobierac kosiniakowego z gminy. Oba świadczenia wynoszą po 1000 PLN miesięcznie.
`,
    zrodlo: 'https://www.gov.pl/web/krus/zasilek-macierzynski -- pobrano 2026-05-13',
  },

  'wakacje-skladkowe': {
    formularzOpis: `
Wniosek RWS przez PUE ZUS (eZUS).

TERMIN: w miesiącu POPRZEDZAJĄCYM wybrany miesiąc zwolnienia. Wniosek złożony w wybranym miesiącu jest spóźniony.
Przykład: wakacje we wrześniu, wniosek od 1 do 31 sierpnia.
`,
    szczegolyKwalifikacji: `
Kto może skorzystać:
- Firma zgłasza do ubezpieczeń najwyżej 10 osób razem z właścicielem (w miesiącu przed wnioskiem)
- Przychód do 2 mln EUR w co najmniej jednym z dwóch ostatnich lat
- W miesiącu przed wnioskiem opłacasz z firmy składki społeczne (sama Ulga na Start nie wystarczy)
- Od początku zeszłego roku nie robisz dla byłego pracodawcy tego samego, co na etacie

Zasady:
- RAZ w roku kalendarzowym, dowolnie wybrany miesiąc
- W tym miesiącu nie płacisz składek społecznych za siebie, składkę zdrowotną płacisz normalnie
- Oszczędność w 2027: ok. 2052 PLN przy pełnym ZUS, ok. 470 PLN przy preferencyjnym
`,
    zrodlo: 'https://www.zus.pl/-/zwolnienie-z-opłacania-składek-zus-wakacje-składkowe -- sprawdzono 2026-12-26',
  },

  'opieka-75-plus': {
    formularzOpis: `
Wniosek o uslugi opiekuncze w ramach programu Opieka 75+ -- sklada sie w MOPS lub GOPS.
Formularz gminny/gops (rozny w kazdej jednostce).

POLA:
- Dane seniora: imie, nazwisko, PESEL, adres, stan zdrowia (krotki opis potrzeb)
- Dane opiekuna faktycznego (jesli jest): imie, nazwisko, stosunek do seniora
- Opis potrzeb: jakie czynnosci wymagaja pomocy (toaleta, gotowanie, sprzatanie, zakupy, etc.)
- Dochod seniora: emerytura/renta (podstawa do ustalenia odplatnosci)

KROK 1: Pracownik MOPS przeprowadza wywiad srodowiskowy w domu seniora.
KROK 2: Decyzja o przyznaniu uslug i o odplatnosci (lub bezplatnosci).
`,
    szczegolyKwalifikacji: `
Program Opieka 75+ (finansowany z budzetu panstwa, realizowany przez gminy).
Skierowany do osób w wieku 75+: samotnych, samotnie gospodarujących, a także mieszkających z rodziną.
Uslugi opiekuncze: pomoc w codziennych czynnosci (sprzatanie, gotowanie, zakupy, higiena) + specjalistyczne uslugi opiekuncze (pielegnacja medyczna).

Program zaleca gminom brak opłat przy dochodzie do 250% kryterium dochodowego: 2525 PLN osoba samotnie gospodarująca, 2057,50 PLN na osobę w rodzinie.
Powyżej tego progu opłatę ustala gmina w swojej uchwale.
Edycja 2026 zakończyła się 31 grudnia 2026, edycji 2027 do 28 grudnia 2026 nie ogłoszono.
`,
    zrodlo: 'https://www.gov.pl/web/rodzina/program-opieka-75-na-rok-2026 -- pobrano 2026-05-13',
  },

  'renta-rolnicza': {
    formularzOpis: `
Formularz KRUS SR-20 -- wniosek o rente rolnicza (ten sam co dla emerytury rolniczej).
Sklada sie w oddziale KRUS.

POLA: analogiczne jak przy emeryturze rolniczej (SR-20), z roznica:
- Zaznaczenie ze wniosek dotyczy RENTY (nie emerytury)
- Dokumentacja medyczna: zaswiadczenia lekarskie, historia choroby, orzeczenia o niepelnosprawnosci

DOKUMENTY DODATKOWE:
- Dokumentacja medyczna potwierdzajaca całkowitą niezdolność do pracy w gospodarstwie rolnym (zaświadczenie KRUS N-14, ważne miesiąc)
- Zaswiadczenia z KRUS o okresach ubezpieczenia
`,
    szczegolyKwalifikacji: `
Renta rolnicza z tytulu niezdolnosci do pracy:
- Całkowita niezdolność do pracy w gospodarstwie: renta przysługuje. Jeśli dalej prowadzisz gospodarstwo, KRUS może zawiesić część uzupełniającą renty w całości albo w części
- Częściowa niezdolność: KRUS nie przyznaje renty

Wymagany staz ubezpieczenia KRUS: zalez od wieku w chwili powstania niezdolnosci:
- Do 20 lat: 1 rok ubezpieczenia
- 20-22 lat: 2 lata
- 22-25 lat: 3 lata
- 25-30 lat: 4 lata
- Powyżej 30 lat: 5 lat w ciagu ostatnich 10 lat

Kwota minimalna renty rolniczej (2026): 1978,49 PLN brutto (zblizona do minimalnej emerytury).
`,
    zrodlo: 'https://www.gov.pl/web/krus -- pobrano 2026-05-13',
  },

  'kredyt-studencki': {
    formularzOpis: `
Wniosek o kredyt studencki -- sklada sie w BANKU (nie na uczelni ani nie w Ministerstwie).
Banki udzielajace kredytow studenckich z doplata panstwa: PKO BP, Pekao, Bank Polskiej Spoldzielczosci (BPS).

PROCEDURA:
1. Wybierz bank z oferta kredytu studenckiego
2. Zloz wniosek w banku (osobiscie lub online)
3. Uczelnia powiadza: student dostarcza zaswiadczenie o studiach z uczelni
4. Bank sprawdza: status studenta, rokowanie na ukonczenie studiow
5. Umowa kredytowa -- decyzja w ciagu ok. 30 dni

DOKUMENTY:
- Zaswiadczenie o statusie studenta (z dziekanatu)
- Dowod osobisty
- Oświadczenie o wysokości dochodów rodziny
`,
    szczegolyKwalifikacji: `
Transza: wyplacana co miesiac w czasie studiow (max. 1000 PLN/mies. z reguły).
Splata: zaczyna sie 2 lata po ukonczeniu studiow, przez czas rowny dwukrotnemu okresowi korzystania z kredytu.

Korzysci:
- Oprocentowanie dotowane przez panstwo (znacznie ponizej rynkowego)
- Przy bezrobociu: mozna zawiesic splate
- Przy bardzo niskich dochodach: mozna umorzyc czesc kredytu

Limit dochodowy rodziny: 4000 PLN netto na osobę w rodzinie (rok akademicki 2026/2027).

Termin składania wniosków: przez cały rok.
`,
    zrodlo: 'https://www.gov.pl/web/nauka/kredyty-studenckie -- pobrano 2026-05-13',
  },

  'czyste-powietrze': {
    formularzOpis: `
Wniosek o dofinansowanie sklada sie:
1. ELEKTRONICZNIE: przez portal czystepowietrze.gov.pl
2. W WFOSIGW (Wojewodzki Fundusz Ochrony Srodowiska i Gospodarki Wodnej) -- papierowo
3. Przez Gminy partnerskie -- gmina pomaga wypełnić wniosek. Najwyższy poziom i dotacja z zaliczką: tylko przez operatora programu

POLA WNIOSKU (wersja podstawowa):
- Dane wnioskodawcy: imie, nazwisko, PESEL, adres budynku (nie musi byc adresem zameldowania)
- Numer dzialki i numer ksiegi wieczystej
- Dane o budynku: rok budowy, powierzchnia ogrzewana, obecne zrodlo ciepla (do wymiany)
- Planowane prace: nowe zrodlo ciepla (pompa ciepła, kocioł na biomasę, sieć ciepłownicza; bez kotłów gazowych i olejowych), ocieplenie, okna, etc.
- Dochod: PIT za rok poprzedni lub zaswiadczenie ze gminy (dla najnizszych dochodow)
- Kosztorys: oferty od wykonawcow lub faktury (koszty najwcześniej z 6 miesięcy przed wnioskiem)
`,
    szczegolyKwalifikacji: `
TRZY POZIOMY DOFINANSOWANIA (program od 20.07.2026, procenty od kosztów netto):
1. Podstawowy (dochod do 135.000 PLN rocznie): do 68 040 PLN dofinansowania, do 40% kosztów
2. Podwyzszony (dochód do 2250 PLN/os. miesięcznie, a dla osoby samotnej do 3150 PLN): do 119 070 PLN, do 70% kosztów
3. Najwyzszy (dochód do 1300 PLN/os. miesięcznie, a dla osoby samotnej do 1800 PLN, albo prawo do zasiłku stałego, okresowego, rodzinnego lub specjalnego zasiłku opiekuńczego; tylko dom powyżej 140 kWh/m2 rocznie): do 170 100 PLN, do 100% kosztów

Mozna finansowac: wymiane kotla (na pompę ciepła, kocioł na biomasę, sieć ciepłowniczą), ocieplenie scian/dachu, okna/drzwi, wentylacja z rekuperacją.

NIE MOŻNA finansować: kotły gazowe i olejowe, fotowoltaika, od 2027 r. ogrzewanie elektryczne inne niż pompa ciepła, kotły węglowe (nawet nowe), samo ocieplenie, gdy dom nadal ma tylko stary piec na paliwo stałe.
`,
    zrodlo: 'https://czystepowietrze.gov.pl -- pobrano 2026-05-13',
  },

  // ---- KRUS -- nowe swiadczenia dla rolnikow ----

  'zwrot-akcyzy-paliwa-rolniczego': {
    szczegolyKwalifikacji: `
Zwrot akcyzy za paliwo rolnicze 2027, kluczowe fakty (stawka taka sama jak w 2026):

STAWKA: 1,48 PLN za litr oleju napedowego (ON)

LIMITY ROCZNE (lacznie z I i II polrocza):
- 162,80 PLN za hektar uzytków rolnych
- 5,92 PLN na 1 sztuke trzody chlewnej (srednia roczna liczba swini)
- 59,20 PLN na 1 DJP (duza jednostka przeliczeniowa) bydla, owiec, koz, koni

PRZYKLADOWE KWOTY:
- 50 ha grunty orne bez zwierzat: 50 x 162,80 = 8140 PLN rocznie
- 100 ha + 100 krow mlecznych (ok. 100 DJP): 100 x 162,80 + 100 x 59,20 = 22 200 PLN

TERMINY SKLADANIA WNIOSKOW:
I termin: od 1 lutego do ostatniego dnia lutego (wnioski za polrocze sierpien-styczen) -- wyplata do 30 kwietnia
II termin: od 1 sierpnia do 31 sierpnia (wnioski za polrocze luty-lipiec) -- wyplata do 31 pazdziernika

GDZIE ZLOZYC: Urząd gminy, na której terenie leżą grunty (NIE do ARiMR)

CO JEST WYMAGANE:
- Faktury VAT albo ich kopie za olej napędowy z wlasciwego okresu (faktura z nazwiskiem/firma rolnika)
- Zaswiadczenie o sredniej rocznej liczbie zwierzat (generuj sam z IRZplus lub pobierz z ARiMR)

CZEGO NIE OBEJMUJE:
- Benzyna, LPG, AdBlue
- Olej napedowy do transportu/samochodow osobowych
- Zakupy bez faktury VAT (paragony nie wystarczaja)
`,
    faq: `
P: Kupilem paliwo na paragon, czy dostane zwrot?
O: NIE. Wymagane sa FAKTURY VAT. Same paragony nie uprawniaja do zwrotu. Zadbaj o wystawianie faktur przy zakupie paliwa.

P: Czy moge zlozyc jeden wniosek za caly rok?
O: NIE. Sa dwa odrebne nabory rocznie. Mozesz zlozyc oba lub tylko jeden -- zwrot obejmuje faktury z danego polrocza.

P: Czy zwrot akcyzy jest opodatkowany?
O: Co do zasady NIE. Przychody z działalności rolniczej, poza działami specjalnymi produkcji rolnej, nie podlegają podatkowi dochodowemu.

P: Jak wygenerowalem zaswiadczenie o zwierzetach z IRZplus?
O: Zaloguj sie na www.irz.arimr.gov.pl, przejdz do raportow i wygeneruj "Zaswiadczenie do zwrotu podatku akcyzowego".

P: Czy moge zlozyc wniosek przez internet?
O: Zalezy od gminy. Wiele gmin przyjmuje wnioski elektronicznie przez ePUAP, ale warto zapytac w urzedzie.
`,
    zrodlo: 'https://www.gov.pl/web/rolnictwo/zwrot-podatku-akcyzowego -- pobrano 2026-05-14',
  },

  'premia-dla-mlodego-rolnika': {
    szczegolyKwalifikacji: `
Premia dla mlodego rolnika ARiMR 2026 -- szczegoly:

KWOTY:
- 200 000 PLN dla gospodarstw bez produkcji zwierzecej lub z produkcja roslinno-zwierzeca
- 300 000 PLN dla gospodarstw z produkcja zwierzeca jako glownym kierunkiem (NOWOSC 2026)
Wyplata: 70% po podpisaniu umowy (I transza), 30% po realizacji biznesplanu (II transza)

WARUNKI WIEKOWE:
- Minimum 18 lat w dniu zlozenia wniosku
- Maksimum 40 lat (nieukonczone 41 lat) w dniu zlozenia wniosku
- Data urodzenia: jesli skonczysz 41 lat w trakcie naboru, juz sie NIE kwalifikujesz

WARUNKI DOTYCZACE DZIALALNOSCI:
- Nie mozes prowadzic dzialalnosci rolniczej dluzej niz 24 miesiace przed zlozeniem wniosku
- Albo mozesz jeszcze nie prowadzic dzialalnosci, ale musisz ja rozpoczac w ciagu 12 miesiecy od przyznania premii
- Ubezpieczenie w KRUS nie jest wymagane

WYMOGI DOTYCZACE GOSPODARSTWA:
- Powierzchnia co najmniej minimalna z regulaminu ARiMR albo wielkość ekonomiczna co najmniej 15 000 EUR
- Maksymalna powierzchnia: 300 ha
- Wielkość ekonomiczna 15 000 EUR na starcie nie jest konieczna, jeśli gospodarstwo ma minimalną powierzchnię z regulaminu
- Maksymalna wartosc ekonomiczna: 150 000 EUR

BIZNESPLAN:
- Obowiązkowy, realizacja najdłużej 3 pełne lata po roku wyjściowym
- Musi wykazać wzrost wielkości ekonomicznej o 10-30% (im mniejsze gospodarstwo, tym więcej), a gdy na starcie było poniżej 15 000 EUR, do co najmniej 19 500 EUR
- Minimum 60% przychodów z rolnictwa najpóźniej w ostatnim roku biznesplanu, utrzymane do końca 5 lat od wypłaty pierwszej raty

KWALIFIKACJE:
- Wyksztalcenie rolnicze (rolnicza szkola srednia lub wyzsze) LUB
- Minimum 3 lata stazu pracy w rolnictwie (potwierdzone dokumentami) LUB
- Zobowiazanie do uzupelnienia kwalifikacji w ciągu 3 lat od wypłaty pierwszej raty

NABÓR 2026: 1 czerwca - 30 lipca 2026, ZAKOŃCZONY. Nowe wnioski nie są przyjmowane
UWAGA: to był ostatni nabór w planie 2023-2027. Młody rolnik może nadal dostać dopłatę dla młodych rolników w dopłatach bezpośrednich
`,
    faq: `
P: Mam 41 lat, czy moge zlozyc wniosek?
O: NIE. Musisz miec nieukonczone 41 lat w DNIU ZLOZENIA wniosku.

P: Prowadze mala dzialalnosc rolnicza od 3 lat. Czy sie kwalifikuje?
O: NIE. Dzialalnosc rolnicza nie moze byc prowadzona dluzej niz 24 miesiace przed zlozeniem wniosku.

P: Czy moge dostac wiecej niz 200 000 PLN?
O: TAK, jesli Twoje gospodarstwo zajmuje sie glownie produkcja zwierzeca, kwota wynosi 300 000 PLN (nowos od 2026).

P: Kiedy beda wyplate?
O: Pierwsza transza (70%) wyplacana po podpisaniu umowy z ARiMR (kilka miesiecy po naborze). Druga transza (30%) po zrealizowaniu biznesplanu.

P: Co sie stanie jesli nie zrealizuje biznesplanu?
O: Mozesz byc zobowiazany do zwrotu calej lub czesci premii, plus odsetki. ARiMR ma prawo kontrolowac realizacje biznesplanu.
`,
    zrodlo: 'https://www.arimr.gov.pl -- pobrano 2026-05-14',
  },

  'doplaty-bezposrednie-arimr': {
    szczegolyKwalifikacji: `
Dopłaty bezpośrednie ARiMR, ostateczne stawki za 2026 r.:

PODSTAWOWE PLATNOSCI:
- Podstawowe wsparcie dochodow (BISS): 455,51 PLN/ha
- Platnosc redystrybucyjna (pierwsze 30 ha): 187,03 PLN/ha
  >> Lacznie za pierwsze 30 ha: 642,54 PLN/ha
- Platnosc dla malych gospodarstw (do 5 ha): 983,02 PLN/ha (zamiast BISS + redystrybucji)
- Platnosc dla mlodych rolnikow (do 40 lat, bez limitu hektarów): 259,69 PLN/ha dodatkowe

EKOSCHEMATY (dodatkowe, dobrowolne):
- Zakres stawek za 2026 r.: od 96,86 PLN/ha (wymieszanie słomy z glebą) do 1477,26 PLN/ha (integrowana produkcja sadownicza)
- Kwoty 581, 627 i 2387 PLN/ha za ochronę torfowisk (GAEC 2) to osobna interwencja rolno-środowiskowo-klimatyczna, nie ekoschemat
- Za międzyplony ozime / wsiewki: 484,30 PLN/ha

PLATNOSCI DO ZWIERZAT:
- Bydło: 332,91 PLN/sztukę
- Krowy: 425,93 PLN/sztukę
- Owce: 113,72 PLN/sztukę
- Kozy: 49,67 PLN/sztukę

WARUNEK "AKTYWNY ROLNIK":
- Kto za poprzedni rok dostał do 5000 EUR dopłat bezpośrednich, jest uznany za aktywnego zawodowo
- Ustawa z progiem 1125 EUR nie weszła w życie (weto Prezydenta)

NABÓR za 2026 r.: od 15 marca do 1 czerwca 2026, ZAKOŃCZONY. Kolejny wiosną 2027, termin ogłosi ARiMR

GAEC 7: obowiązek różnorodności upraw na gruntach ornych powyżej 10 ha. Gospodarstwa do 30 ha użytków rolnych są od 2026 r. zwolnione z kontroli i kar w tym zakresie
`,
    faq: `
P: Kiedy dostane wyplate doplat?
O: Zaliczki za 2026 r. ARiMR wypłacała do 30 listopada 2026. Płatności końcowe trwają od 1 grudnia 2026, najpóźniej do 30 czerwca 2027.

P: Jak zlozyc wniosek o doplaty?
O: Przez system eWniosekPlus na stronie epue.arimr.gov.pl. Mozesz tez przez agenta ARiMR (biuro powiatowe).

P: Czy mogę złożyć wniosek po terminie?
O: Za 2026 r. już nie, ostatni dzień minął 26 czerwca 2026. W czasie naboru: tak, ale z opóźnieniem, za każdy dzień roboczy po terminie ARiMR odlicza 1% dopłaty (do 25 dni po terminie). Po 25 dniach wniosek nie jest przyjmowany.

P: Czym jest GAEC 7 i czy mnie dotyczy?
O: GAEC 7 to wymog roznorodnosci upraw na gruntach ornych o powierzchni ponad 10 ha. Od 2026 gospodarstwa do 30 ha użytków rolnych są zwolnione z kontroli i kar w tym zakresie. Sprawdz czy Twoje uprawy spelniaja wymogi.

P: Czy powinienem wnioskowac o ekoschematy?
O: Tak, jezeli spelniasz warunki. Ekoschematy zwieksza dochod z hektara o ok. 97-1477 PLN/ha (stawki za 2026 r.). Warto sprawdzic ktory ekoschema spełniasz juz teraz (np. miedzyplony).
`,
    zrodlo: 'https://www.arimr.gov.pl/dla-beneficjenta/platnosci-bezposrednie.html -- pobrano 2026-05-14',
  },

  'zasilek-opiekunczy-krus': {
    szczegolyKwalifikacji: `
Zasiłek opiekuńczy w KRUS -- stan na 1.11.2026:

KRUS NIE wypłaca stałego zasiłku opiekuńczego (takiego jak w ZUS za opiekę nad chorym dzieckiem).
Rolnik ubezpieczony w KRUS ma: zasiłek chorobowy 25 PLN/dzień (od 1.01.2025) i zasiłek macierzyński 1000 PLN/mies.

Zasiłek opiekuńczy w KRUS był przyznawany tylko czasowo z przepisów szczególnych:
- w czasie pandemii COVID-19 (zamknięcie żłobków, przedszkoli, szkół),
- dla rodzin dotkniętych powodzią z 2024 r. (osobny wniosek o zasiłek opiekuńczy na dziecko z powodu powodzi).

NIE podawaj stawki dziennej ani limitu 60 dni dla KRUS: takie świadczenie nie istnieje.
`,
    faq: `
P: Czy rolnik z KRUS dostanie zasiłek za opiekę nad chorym dzieckiem?
O: Nie. W KRUS nie ma stałego zasiłku opiekuńczego. Wyjątki były tylko w przepisach szczególnych (COVID-19, powódź 2024).

P: Mój małżonek jest w ZUS, ja w KRUS. Co z opieką nad chorym dzieckiem?
O: Zasiłek opiekuńczy z ZUS (80% podstawy, do 60 dni w roku na dziecko do 14 lat) może wziąć rodzic ubezpieczony w ZUS.
`,
    zrodlo: 'https://www.gov.pl/web/krus/kwoty-swiadczen oraz https://www.gov.pl/web/krus/zasilki-z-tytulu-urodzenia-i-opieki-nad-dzieckiem -- sprawdzono 2026-11-01',
  },

  'bon-senioralny': {
    szczegolyKwalifikacji: `
Bon senioralny 2026 -- szczegoly:

KWOTY:
- Usługi o wartości do 2500 PLN miesięcznie na seniora, bez opłat dla seniora
- Zakres i liczbę godzin określa umowa z gminą, według potrzeb seniora
- Nie jest to gotowka -- gmina organizuje opiekuna

KRYTERIUM DOCHODOWE:
- Średni miesięczny dochód seniora z 3 miesięcy przed złożeniem wniosku nie wyższy niż 3410 PLN, po odjęciu podatku i składek
- Nie liczy się dochodu małżonka ani innych domowników
- Podlega corocznej waloryzacji

WYMOGI:
- Ukończone 65 lat
- Senior ze względu na wiek lub zdrowie nie radzi sobie z podstawowymi codziennymi czynnościami
- Senior nie ma opiekuna faktycznego, który może mu pomóc
- Orzeczenie o niepełnosprawności nie jest wymagane

KIEDY BON NIE PRZYSŁUGUJE:
- Senior ma świadczenie wspierające
- Na seniora ustalono świadczenie pielęgnacyjne, specjalny zasiłek opiekuńczy lub zasiłek dla opiekuna
- Senior korzysta z usług opiekuńczych lub asystencji z programów rządowych, z dziennej opieki instytucjonalnej albo mieszka w domu pomocy społecznej

USLUGI OBEJETE BONEM:
- Pomoc w codziennych czynnościach
- Opieka higieniczno-pielęgnacyjna
- Wsparcie w korzystaniu ze świadczeń zdrowotnych
- Podtrzymywanie kontaktów z otoczeniem

HARMONOGRAM WDROZENIA:
- Program działa od IV kwartału 2026 w gminach, które się zgłosiły (na starcie 1026 gmin)
- Umowa z gminą trwa najdłużej do końca roku kalendarzowego
- Na 2027 rok gminy prowadzą osobne nabory, termin ustala gmina

UWAGA: gmina, która nie realizuje bonu, nadal organizuje zwykłe usługi opiekuńcze z pomocy społecznej.
`,
    faq: `
P: Czy bede musial sam placic za opiekuna?
O: NIE. Bon senioralny pokrywa koszty uslug opiekuńczych, senior nie placi bezposrednio. Usluga jest finansowana ze srodkow publicznych do wysokosci bonu.

P: Co jeśli moja gmina nie realizuje bonu?
O: Zapytaj w MOPS lub GOPS o zwykłe usługi opiekuńcze z pomocy społecznej. Działają niezależnie od bonu, a opłata zależy od dochodu i uchwały gminy.

P: Czy dochod 3410 PLN to brutto czy netto?
O: Liczy się dochód po odjęciu podatku i składek (tak jak przy świadczeniach rodzinnych), średnia z 3 miesięcy przed złożeniem wniosku. Do dochodu wlicza się też część świadczeń zwolnionych z podatku, więc sprawdź formularz gminy.

P: Czy mozna laczyc bon z innymi swiadczeniami?
O: NIE zawsze. Bon nie przysługuje, gdy senior ma świadczenie wspierające, gdy na seniora ustalono świadczenie pielęgnacyjne, specjalny zasiłek opiekuńczy lub zasiłek dla opiekuna, albo gdy senior korzysta z usług opiekuńczych z programów rządowych. Zasiłek pielęgnacyjny i 13. lub 14. emerytura nie są na liście wykluczeń.
`,
    zrodlo: 'https://www.gov.pl/web/senior/program-bonu-senioralnego oraz Dz.U. 2026 poz. 986 i poz. 1277, sprawdzono 2026-12-26',
  },

  'fundusz-wsparcia-kredytobiorcow': {
    szczegolyKwalifikacji: `
Fundusz Wsparcia Kredytobiorcow (FWK) 2026 -- szczegoly:

KWOTA I CZAS TRWANIA:
- Do 3000 PLN miesiecznie
- Maksymalnie 40 miesiecy (lacznie do 120 000 PLN)
- Kwota ustalana indywidualnie (nie zawsze 3000 PLN)

WARUNKI (wystarczy JEDEN z trzech):
1. Bezrobocie: wnioskodawca jest zarejestrowany jako bezrobotny
2. Rata > 40% dochodu: miesieczny koszt obslugi kredytu przekracza 40% miesiecznych dochodow gosp. domowego
3. Niski dochod po racie:
   - Gospodarstwo 1-osobowe: dochod netto po odjecia raty < 2525 PLN/mies.
   - Gospodarstwo wieloosobowe: dochod netto po odjecia raty / liczba czlonkow < 2057,50 PLN/os.

SPOSOB WYPLATY: Pieniadze trafia BEZPOSREDNIO do banku jako czesc raty -- nie na konto wnioskodawcy

SPLACANIE WSPARCIA:
- Spłata zaczyna sie po 2 latach od ostatniej wyplaty wsparcia
- 200 rownych, nieoprocentowanych rat
- Jesli splacisz 134 z 200 rat bez opoznienia --> POZOSTALE RATY UMORZONE (ok. 33% kwoty)
- Przyklad: Wsparcie 60 000 PLN. Spłata = 200 x 300 PLN = 60 000 PLN, ale po 134 ratach umorzenie --> placisz ok. 40 200 PLN

GDZIE SKLADAC WNIOSEK: W banku, ktory udzielil Ci kredytu hipotecznego (nie w BGK bezposrednio)
Bank kredytujący sprawdza wniosek w 21 dni i podpisuje umowę, a BGK (Bank Gospodarstwa Krajowego) przekazuje pieniądze. Po odrzuceniu wniosku kredytobiorca ma 14 dni, żeby przez bank poprosić o dodatkową weryfikację w Radzie Funduszu Wsparcia Kredytobiorców (gdy warunki nie są spełnione, płaci 100 PLN).

WYMOGI:
- Kredyt hipoteczny na mieszkanie lub dom na wlasne potrzeby
- Nie dotyczy kredytow inwestycyjnych ani na wynajem
- Wsparcia nie ma, gdy kredytobiorca ma inne mieszkanie lub dom (także w ostatnich 6 miesiącach), sam wypowiedział umowę o pracę lub stracił ją ze swojej winy albo gdy umowa kredytu została wypowiedziana przed złożeniem wniosku
`,
    faq: `
P: Czy moge dostac wsparcie jesli mam chwilowe problemy z praca?
O: TAK, jezeli jestes zarejestrowany jako bezrobotny LUB rata przekracza 40% dochodu.

P: Czy wystarczy ze jeden z malzonkow jest bezrobotny?
O: Tak, jeżeli ta osoba jest jednym z kredytobiorców i ma status bezrobotnego w dniu złożenia wniosku.

P: Czy wsparcie z FWK to pozyczka?
O: Tak, ale specjalnego rodzaju: bez oprocentowania, a 33% mozna umorzyc przy terminowej splacie.

P: Czy bank moze odmowic zlozenia wniosku do FWK?
O: Bank przyjmuje wniosek i sam go ocenia. Gdy go odrzuci, musi podać powody na piśmie. Masz wtedy 14 dni, żeby przez bank poprosić o dodatkową weryfikację w Radzie Funduszu Wsparcia Kredytobiorców.

P: Co jesli po otrzymaniu wsparcia moja sytuacja sie poprawie?
O: Poinformuj bank -- wsparcie moze zostac wstrzymane, jesli przyczyna jego przyznania ustala.
`,
    zrodlo: 'https://www.bgk.pl/produkty/fundusz-wsparcia-kredytobiorcow/ -- pobrano 2026-05-14',
  },

  'opieka-wytchnieniowa': {
    szczegolyKwalifikacji: `
Opieka wytchnieniowa -- szczegoly programu:

KTO MOZE SKORZYSTAC:
- Czlonkowie rodziny lub opiekunowie faktyczni osob z orzeczeniem o znacznym stopniu niepelnosprawnosci
- Opiekunowie dzieci do 16 roku życia z orzeczeniem o niepełnosprawności (bez wskazania stopnia)
- Opiekun musi mieszkać z osobą, którą się opiekuje. Praca zawodowa opiekuna nie wyklucza pomocy

LIMIT GODZIN/DNI:
- Pobyt dzienny: do 240 godzin w roku kalendarzowym
- Pobyt calodobowy: do 14 dni (336 godzin) w roku kalendarzowym
- Mozna laczyc obie formy

KOSZT: BEZPLATNY dla uczestnikow -- finansowany z Funduszu Solidarnosciowego (budzetowe)

KOGO MOZNA ZASTEPIC:
- Opiekuna, ktory sprawuje bezposrednia opieke nad osoba ze znacznym stopniem niepelnosprawnosci
- Opiekunem moze byc malzonek, rodzic, dziecko, opiekun prawny

FORMY REALIZACJI:
- Przez dom pomocy spolecznej, osrodek wsparcia (form. dzienna)
- Przez organizacje pozarzadowe (NGO) z umowa z MOPS
- Przez asystenta osoby niepelnosprawnej
- W miejscu zamieszkania lub w placowce

WAZNA UWAGA: Nie kazda gmina przystepuje do programu. Gminy sa wybierane przez Ministerstwo Rodziny w ramach naboru.
`,
    faq: `
P: Czy podczas opieki wytchnieniowej moge gdzies wyjechac?
O: TAK. Celem programu jest wlasnie danie opiekunowi czasu dla siebie -- na odpoczynek, wizyte u lekarza, sprawy osobiste.

P: Czy moje dziecko niepelnosprawne musi miec stopien "znaczny"?
O: Nie. Dla dzieci do 16 roku życia wystarczy orzeczenie o niepełnosprawności, bez stopnia.

P: Co jesli MOPS powie ze nie ma programu?
O: Zapytaj czy gmina planuje przystapic w nastepnym roku. Mozesz tez sprawdzic inne formy wsparcia: świadczenie pielęgnacyjne (3488 PLN/mies.) lub zasilek dla opiekuna.

P: Czy opieka wytchnieniowa wyklucza swiadczenie pielegnacyjne?
O: NIE, mozna korzystac z obu. Sa to odrebne programy.
`,
    zrodlo: 'https://www.gov.pl/web/rodzina/opieka-wytchnieniowa -- pobrano 2026-05-14',
  },

  // ---- PRAWA OBYWATELSKIE ----

  'fundusz-alimentacyjny': {
    szczegolyKwalifikacji: `
Fundusz alimentacyjny -- szczegoly 2026:

KWOTA:
- Max 1000 PLN miesieczne na dziecko
- Ale nie wiecej niz kwota zasadzonych alimentow (jesli alimenty = 600 PLN, dostaniesz 600 PLN, nie 1000)

KRYTERIUM DOCHODOWE:
- Od 1 października 2026 r.: 1665 PLN netto na osobę w rodzinie

ZASADA "ZLOTOWKA ZA ZLOTOWKE":
Jesli przekroczysz prog np. o 100 PLN, swiadczenie zmniejszy sie o 100 PLN (nie do zera)
Przyklad: dochód na osobę = 1765 PLN (przekroczenie o 100 PLN) --> swiadczenie = 1000 - 100 = 900 PLN

WARUNKI OBOWIAZKOWE:
1. Zasadzone alimenty: wyrok sadu lub ugoda sadowa
2. Bezskuteczna egzekucja: zaświadczenie komornika, że nie może ściągnąć alimentów od dłużnika, albo własne oświadczenie

UPRAWNIONE DZIECI:
- Do 18 roku zycia
- Do 25 roku zycia jezeli sie ucza (szkola lub uczelnia)
- Bez ograniczen wieku jezeli maja orzeczenie o znacznym stopniu niepelnosprawnosci

TERMINY:
- Elektronicznie (tylko portal Empatia): od 1 lipca
- W MOPS: od 1 sierpnia
- Nowy okres swiadczeniowy: od 1 pazdziernika do 30 wrzesnia nastepnego roku
`,
    faq: `
P: Mam alimenty, ale eks czasem placi a czasem nie. Czy moge wniaskowac?
O: TAK, jeśli w ostatnich dwóch miesiącach komornik nie ściągnął pełnej kwoty bieżących i zaległych alimentów. Wpłacanie tylko części nie odbiera prawa do świadczenia.

P: Co jesli moj dochod jest tuz powyzej progu 1665 PLN?
O: Zasada "zlotowka za zlotowke" -- swiadczenie jest pomniejszane o nadwyzke, nie zerowane. Warto wniaskowac nawet przy niewielkim przekroczeniu progu.

P: Czy fundusz bedzie sciagal pieniadze od mojego eks?
O: TAK. Panstwo wyplaci Ci swiadczenie, ale jednoczesnie fundusz dochodzi od dluznika zwrotu tych kwot. Twoje alimenty nie znikaja, fundusz je przejmuje.

P: Moje dziecko ma 19 lat i studiuje. Czy moge wniaskowac?
O: TAK. Dziecko do 25 roku zycia pod warunkiem ze sie uczy (szkola, uczelnia). Wymagane zaswiadczenie z uczelni.

P: Alimenty wynosza 2000 PLN, ale fundusz wyplaca max 1000 PLN. Co z reszta?
O: Fundusz wyplaca max 1000 PLN. Pozostale 1000 PLN to nadal Twoje alimenty -- mozesz egzekwowac je przez komornika rownolegle.
`,
    zrodlo: 'https://www.gov.pl/web/rodzina -- pobrano 2026-05-14',
  },

  'nieodplatna-pomoc-prawna': {
    szczegolyKwalifikacji: `
Nieodplatna pomoc prawna 2026 -- szczegoly:

DOSTEPNOSC:
- Każdy, kto złoży oświadczenie, że nie może ponieść kosztów płatnej pomocy prawnej
- Oswiadczenie jest samocertyfikowane -- nikt nie weryfikuje dokumentow dochodowych
- Około 1500 punktów w Polsce (co najmniej 1 na każdy powiat), lista i zapisy: zapisy-np.ms.gov.pl
- Możesz korzystać z DOWOLNEGO punktu w całym kraju
- Porady są po umówieniu terminu

ZAKRES POMOCY:
1. Porada prawna (co mi przysluguje, jak postapic, co grozi)
2. Pomoc w sporzadzeniu pisma (odwolanie, wniosek do urzedu, skarga)
3. Wyjasnienie przepisow (umowy, prawa, obowiazki)
4. Nieodplatne poradnictwo obywatelskie (w tych samych punktach)

CZEGO NIE OBEJMUJE:
- Zastępstwo procesowe w sądzie (nie pójdzie za Ciebie do sądu)
- Pisma procesowe w sprawie, która już toczy się w sądzie, prokuraturze lub na policji
- Sporzadzanie umow handlowych
- Pomoc prawna dla firm (wyjatkiem jest jednoosobowy przedsiebiorca bez pracownikow)

PRZEDSIEBIORCY:
- Jednoosobowa dzialalnosc gospodarcza bez pracownikow: moze korzystac z pomocy
- Firmy zatrudniajace pracownikow: nie sa uprawnione

POMOC ZDALNA:
- Od 1 stycznia 2026 r. każda uprawniona osoba może wybrać poradę zdalną (telefon, internet) zamiast wizyty
- Przy poradzie zdalnej oświadczenie składa się ustnie
`,
    faq: `
P: Czy moge poprosic o pomoc w sporze z pracodawca?
O: TAK. Prawnik doradzi Ci co Ci przysluguje (odprawa, zwolnienie niezgodne z prawem, mobbing), pomoze sporzadzic pismo do PIP lub pismo przedsadowe.

P: Czy mozna prosic o pomoc w sprawie komornika?
O: TAK. To jeden z najczestszych tematow w punktach NPP -- prawa dluznika, co komornik moze zajac, jak zaprotestowac.

P: Jak znalezc najblizszy punkt?
O: Wejdź na zapisy-np.ms.gov.pl i wybierz województwo, powiat i punkt. Mozna tez zadzwonic do starostwa powiatowego.

P: Czy moge przyjsc bez umowienia?
O: Porady są po umówieniu terminu, według kolejności zgłoszeń. Zapisz się na zapisy-np.ms.gov.pl albo zadzwoń do starostwa.

P: Ile razy moge korzystac?
O: Nie ma limitu wizyt. Mozesz korzystac z pomocy prawnej wielokrotnie w roznych sprawach.
`,
    zrodlo: 'https://www.gov.pl/web/nieodplatna-pomoc -- pobrano 2026-05-14',
  },

  'prawo-do-dokumentacji-medycznej': {
    szczegolyKwalifikacji: `
Prawo do dokumentacji medycznej -- szczegoly:

CO JEST OBJETE:
- Historia choroby (ambulatoryjna i szpitalna)
- Karty leczenia szpitalnego i wypisowe
- Wyniki badan laboratoryjnych i obrazowych (RTG, USG, MRI, CT)
- Opisy zabiegow i operacji
- Zaswiadczenia lekarskie
- Recepty i skierowania (historia)
- Dokumentacja stomatologiczna

BEZPLATNA PIERWSZA KOPIA:
- Pierwsza kopia kazdego rodzaju dokumentu = BEZPLATNA
- Podstawa prawna: RODO (art. 15) + ustawa o prawach pacjenta
- Dotyczy wylacznie KOPII (oryginaly zostaja w placowce)

KOLEJNE KOPIE TEGO SAMEGO DOKUMENTU:
- Moga byc odplatne
- Maksymalna stawka uregulowana ustawowo (nie moze byc dowolna)

TERMIN:
- Bez zbędnej zwłoki, czyli możliwie jak najszybciej (stanowisko Rzecznika Praw Pacjenta)
- W pilnych przypadkach mozna prosic o przyspieszenie

FORMA WNIOSKU:
- USTNA (np. telefoniczne) -- jest wazna
- Pisemna
- Elektroniczna
- Placowka NIE MOZE zadac pisemnej formy jesli wolisz ustna

ODMOWA:
- Placowka nie ma prawa odmowic
- Jesli odmawia: skarga do Rzecznika Praw Pacjenta, tel. 800 190 590 (bezplatna infolinia)
- RPP moze nalozyc kare finansowa na placowke
`,
    faq: `
P: Szpital chce pobrac oplate za wydanie dokumentacji. Czy musi?
O: Za PIERWSZA kopie kazdego rodzaju dokumentu -- NIE. Pierwsza kopia jest bezplatna z mocy prawa. Mozna zlozyc skarge do RPP jesli szpital odmawia lub pobiera oplate.

P: Lekarz mowi ze musi wiedziec "po co" potrzebuje dokumentow. Czy musi uzasadniac?
O: NIE. Placowka nie ma prawa pytac o cel. Wniosek nie wymaga uzasadnienia.

P: Chce uzyskac dokumentacje po smierci mamy. Czy moge?
O: TAK. Po smierci pacjenta dokumentacje moga uzyskac: malzonek, dzieci, rodzice, rodzeństwo lub osoba upoważniona przez pacjenta za życia. Wyjątek: sprzeciw pacjenta złożony za życia albo sprzeciw innej osoby bliskiej. Osoba bliska może zapłacić za kopię, bo bezpłatna pierwsza kopia przysługuje pacjentowi.

P: Jak dlugo placowka musi przechowywac dokumentacje?
O: Co do zasady 20 lat, licząc od końca roku, w którym był ostatni wpis. 30 lat, gdy pacjent zmarł na skutek uszkodzenia ciała lub zatrucia. Dokumentacja dzieci do ukończenia 2. roku życia: 22 lata.

P: Czy moge dostac dokumentacje z zamknietej przychodni?
O: TAK. Dokumentację ma podmiot, który przejął zadania zamkniętej placówki, albo podmiot, z którym podpisała umowę o przechowywanie. Po śmierci lekarza z własną praktyką: okręgowa izba lekarska. Gdy nie da się ustalić, kto ją ma, odpowiada wojewoda.
`,
    zrodlo: 'https://www.gov.pl/web/rpp/prawo-do-dokumentacji-medycznej -- pobrano 2026-05-14',
  },

  'fundusz-kompensacyjny-zdarzen-medycznych': {
    szczegolyKwalifikacji: `
Fundusz Kompensacyjny Zdarzen Medycznych -- szczegóły (działa od 6 września 2023 r.):

WAZNA ZMIANA: Komisje Wojewodzkie zlikwidowane od 1 lipca 2024 r.
Zastąpił je Fundusz Kompensacyjny Zdarzeń Medycznych przy Rzeczniku Praw Pacjenta.

KWOTY (od 6 września 2026 r., waloryzacja co roku 6 września):
- Zakażenie, uszkodzenie ciała, rozstrój zdrowia: od 2393 do 239 131 PLN
- Śmierć pacjenta: od 23 914 do 119 566 PLN dla każdej uprawnionej osoby

OPŁATA ZA WNIOSEK: 361 PLN (można prosić o zwolnienie)
- Zwracana gdy Fundusz uzna zdarzenie medyczne
- Zatrzymywana gdy odmowi

TERMIN:
- Rok od dowiedzenia sie o zdarzeniu
- Nie pozniej niz 3 lata od samego zdarzenia medycznego
- Po uplywaniu tych terminow prawo wygasa bezpowrotnie

CO TO JEST "ZDARZENIE MEDYCZNE":
- Zakazenie pacjenta biologicznym czynnikiem chorobotworzym
- Uszkodzenie ciala lub rozstroj zdrowia pacjenta
- Śmierć pacjenta
- Warunek: skutku z wysokim prawdopodobieństwem można było uniknąć przy leczeniu zgodnym z aktualną wiedzą medyczną. Winy szpitala nie trzeba udowadniać

CZAS POSTĘPOWANIA: 3 miesiące od otrzymania kompletnego i opłaconego wniosku

PO POZYTYWNEJ DECYZJI:
- Fundusz proponuje kwote odszkodowania
- W ciągu 30 dni od uprawomocnienia decyzji składasz oświadczenie o przyjęciu świadczenia albo o rezygnacji
- Przyjęcie oznacza zrzeczenie się dalszych roszczeń za szkody ujawnione do dnia złożenia wniosku, wypłata w 14 dni
- Rezygnacja zostawia otwartą drogę do sądu

DOTYCZY:
- Zdarzeń w szpitalach przy leczeniu finansowanym ze środków publicznych (np. NFZ)
- Zdarzeń od 6 września 2023 r. albo wcześniejszych, o których pacjent dowiedział się po tej dacie
- Nie dotyczy przychodni i prywatnych gabinetów
`,
    faq: `
P: Chce zlozyc wniosek do Komisji Wojewodzkiej. Gdzie to jest?
O: Komisje Wojewodzkie zostaly ZLIKWIDOWANE od 1 lipca 2024 r. Teraz zglaszasz sie do Funduszu Kompensacyjnego Zdarzen Medycznych przy Rzeczniku Praw Pacjenta (rpp.gov.pl).

P: Leczono mnie w 2022 r. i teraz mam problemy zdrowotne z tym zwiazane. Czy moge wniaskowac?
O: Nie. Wniosek składa się w ciągu roku od dowiedzenia się o zdarzeniu i nie później niż 3 lata od zdarzenia. Jeśli zdarzenie było w 2022 r., 3 lata już minęły i termin przepadł. Fundusz obejmuje zdarzenia od 6 września 2023 r. oraz wcześniejsze, o których pacjent dowiedział się po tej dacie.

P: Jak wysokie odszkodowanie moge dostac?
O: Od 2393 do 239 131 PLN za zakażenie, uszkodzenie ciała lub rozstrój zdrowia, od 23 914 do 119 566 PLN dla każdej uprawnionej osoby przy śmierci pacjenta (kwoty od 6 września 2026 r.). Konkretną kwotę ustala Rzecznik Praw Pacjenta.

P: Co jesli propozycja funduszu jest za niska?
O: Mozesz odrzucic propozycje i wytoczyc proces sadowy. Uwaga: przyjęcie świadczenia oznacza zrzeczenie się dalszych roszczeń za szkody ujawnione do dnia złożenia wniosku.

P: Czy musze miec adwokata?
O: Nie jest wymagany, ale przy skomplikowanych sprawach lub wyzszych kwotach warto. Mozesz najpierw skonsultowac sie bezplatnie w punkcie nieodplatnej pomocy prawnej.
`,
    zrodlo: 'https://www.gov.pl/web/rpp/fundusz-kompensacyjny-zdarzen-medycznych -- pobrano 2026-05-14',
  },

  'odprawa-pracownicza': {
    szczegolyKwalifikacji: `
Odprawa pracownicza -- szczegoly 2026:

PODSTAWA PRAWNA: Ustawa z 13 marca 2003 r. o szczegolnych zasadach rozwiazywania stosunkow pracy z przyczyn niedotyczacych pracownikow

WARUNKI:
1. Firma zatrudnia CO NAJMNIEJ 20 pracownikow
2. Rozwiazanie umowy z PRZYCZYN NIEDOTYCZACYCH PRACOWNIKA:
   - Likwidacja stanowiska pracy
   - Restrukturyzacja / redukcja etatow
   - Trudna sytuacja ekonomiczna pracodawcy
   - Likwidacja lub upadlosc firmy
3. NIE przysluguje przy: zwolnieniu dyscyplinarnym, rezygnacji pracownika, uplywie umowy terminowej

WYSOKOSC:
- Staz < 2 lata: 1x miesieczne wynagrodzenie
- Staz 2-8 lat: 2x miesieczne wynagrodzenie
- Staz > 8 lat: 3x miesieczne wynagrodzenie
Staz liczony u TEGO pracodawcy (nie calkowity staz pracy w zyciu)

MAKSIMUM:
- 15-krotnosc minimalnego wynagrodzenia
- W 2026 r.: 15 x 4806 PLN = 72 090 PLN brutto, od 1 stycznia 2027: 15 x 4950 PLN = 74 250 PLN (liczy sie dzien rozwiazania umowy)

KIEDY WYPLACANA:
- Przy rozwiazaniu umowy, bez wniosku pracownika

ODPRAWA A OPODATKOWANIE:
- Odprawa jest opodatkowana PIT (wlaczana do dochodu)
`,
    faq: `
P: Pracodawca powiedzial ze jestem zwolniony "za porozumieniem stron". Czy dostane odprawa?
O: TAK, jesli rozwiazanie umowy nastepuje Z PRZYCZYN LEZACYCH PO STRONIE PRACODAWCY i firma ma min. 20 pracownikow. Forma rozwiazania (wypowiedzenie vs. porozumienie) nie wyklucza odprawy -- liczy sie przyczyna.

P: Pracodawca twierdzi ze mnie zwalniam "z winy pracownika". Czy moge sie odwolac?
O: TAK. Mozesz zaprotestowac do sadu pracy lub zlozyc skarge do PIP. Pracodawca musi udowodnic ze przyczyna lezala po Twojej stronie.

P: Firma ma 15 pracownikow. Czy moge dostac odprawa?
O: NIE. Odprawa z tej ustawy przysluguje tylko przy firmach zatrudniajacych minimum 20 pracownikow.

P: Pracodawca nie chce wyplacic odprawy. Co robic?
O: Zloz skarge do Panstwowej Inspekcji Pracy (pip.gov.pl) -- bezplatna, a inspekcja nie ujawni pracodawcy, kto ja zlozyl, bez Twojej pisemnej zgody. Alternatywnie: pozew do sadu pracy.

P: Czy odprawa wlicza sie do dochodu przy innych swiadczeniach?
O: TAK, odprawa jest opodatkowanym przychodem ze stosunku pracy i wlicza sie do dochodu.
`,
    zrodlo: 'https://www.pip.gov.pl -- pobrano 2026-05-14',
  },
};
