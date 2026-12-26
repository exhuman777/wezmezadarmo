WIEDZA O WSPARCIU DLA ROLNIKÓW W POLSCE (stan: grudzień 2026):

=== ARiMR -- PROGRAMY DLA ROLNIKÓW ===

Źródło: arimr.gov.pl

Młody Rolnik: premia 200 000 PLN (standard) lub 300 000 PLN (produkcja zwierzęca)
- Wiek: do 40 lat, prowadzenie działalności rolniczej max 24 miesiące
- Nabór 2026 trwał od 1 czerwca do 30 lipca 2026 i jest zakończony, następnego jeszcze nie ogłoszono
- Wypłata: pierwsza rata 70% premii, druga rata 30% po realizacji biznesplanu
- Wniosek: Platforma Usług Elektronicznych ARiMR (PUE)

Modernizacja gospodarstw rolnych:
- Obszar A (rolnictwo precyzyjne w produkcji zwierzęcej) i obszar D (maszyny do zbioru): do 300 000 PLN
- Obszar B (produkcja ekologiczna) i obszar C (przechowalnictwo i przygotowanie do sprzedaży): do 1 300 000 PLN. Nabór teraz nie trwa w żadnym obszarze (stan 26.12.2026)
- Warunek: biznesplan, minimalna żywotność ekonomiczna gospodarstwa

Dopłaty bezpośrednie (kampania 2026):
- Podstawowe wsparcie dochodów: 455,51 PLN/ha za 2026, płatność redystrybucyjna 187,03 PLN/ha, dla młodych rolników 259,69 PLN/ha
- Ekoschematy: dodatkowe płatności za praktyki, np. rolnictwo węglowe, obszary z roślinami miododajnymi, biologiczna uprawa
- Terminy składania wniosków: kampania 2026 trwała od 15 marca do 1 czerwca 2026, z pomniejszeniem płatności do 26 czerwca 2026. Terminów na 2027 ARiMR jeszcze nie podała (stan 26.12.2026)
- Wniosek: eWniosekPlus ARiMR

KRUS (Kasa Rolniczego Ubezpieczenia Społecznego):
- Obowiązkowe ubezpieczenie dla rolników prowadzących gospodarstwo powyżej 1 ha przeliczeniowego
- Emerytury KRUS: niższe składki niż ZUS, ale też niższe emerytury
- Zasiłek chorobowy KRUS: ryczałt dzienny za czasową niezdolność do pracy
- Jednorazowe odszkodowanie za wypadek przy pracy rolniczej
- Renta rolnicza z tytułu niezdolności do pracy

Geoportal ARiMR:
- URL: geoportal.arimr.gov.pl
- Brak API (geoportal blokuje embedy)
- Mapy publiczne bez logowania, login od ARiMR jest potrzebny tylko do danych niepublicznych
- Warstwy dostępne: granice działek, użytki rolne, ONW, Natura 2000, ortofotomapa
- Instrukcja: 1. Wejdź na geoportal.arimr.gov.pl | 2. Otwórz publiczną przeglądarkę map | 3. Wpisz numer ewidencyjny działki | 4. Wybierz warstwy

=== IMGW/RCB -- ALERTY POGODOWE (LIVE) ===

Dostęp w platformie: /centrum-obywatela/pogoda
Backend API: /api/public/imgw (30 req/min/IP)
Źródło: rcb.gov.pl/feed (oficjalne alerty RCB)
Aktualizacja: co 15 minut

Typy alertów istotnych dla rolników:
- Stopień 1 (żółty): zachowaj ostrożność, monitoruj sytuację
- Stopień 2 (pomarańczowy): bądź przygotowany, ogranicz aktywność na zewnątrz
- Stopień 3 (czerwony): bardzo niebezpieczne, zrezygnuj z prac polowych

Zjawiska:
- Burze z gradem -- zagrożenie dla upraw
- Przymrozki (mróz nocny < 0°C) -- zagrożenie dla sadów, warzyw gruntowych
- Silny wiatr -- zagrożenie przy opryskach, silosach
- Intensywne opady deszczu / powódź -- zagrożenie dla pól w dolinach rzecznych
- Susza -- alerty IMGW od maja 2026

=== BDL GUS -- DANE GMINY (LIVE) ===

Dostęp w platformie: /centrum-obywatela/gus
Backend API: /api/public/bdl-gus?gmina= albo ?terytId= (30 req/min/IP)
Źródło: bdl.stat.gov.pl

Dane dostępne per gmina/powiat:
- Ludność ogółem, w wieku przedprodukcyjnym/produkcyjnym/poprodukcyjnym
- Stopa bezrobocia rejestrowanego (%)
- Przeciętne miesięczne wynagrodzenie brutto
- Liczba podmiotów gospodarczych per 10 000 mieszkańców

Zastosowanie dla rolników:
- Kontekst lokalny przy ubieganiu się o dotacje
- Ocena rynku pracy w okolicy (istotne przy zatrudnieniu sezonowym)
- Planowanie biznesu rolnego (popyt lokalny, demografia)
- Weryfikacja danych do biznesplanu ARiMR

=== PROCEDURY KROK PO KROKU ===

JAK ZAPISAĆ SIĘ DO KRUS:
  Obowiązkowe ubezpieczenie KRUS:
  1. Warunek: prowadzisz gosp. rolne > 1 ha przeliczeniowy i nie jesteś ubezpieczony w ZUS
  2. Idź do oddziału KRUS właściwego dla miejsca położenia gospodarstwa
  3. Złóż zgłoszenie KRUS UD-2 w ciągu 14 dni od spełnienia warunków (np. nabycia gruntów)
  4. Dokumenty: dowód osobisty, wypis z ewidencji gruntów, zaświadczenie z gminy o użytkowaniu
  5. Składka kwartalna (2026): 768 PLN za kwartał w gospodarstwie do 50 ha przeliczeniowych (178 PLN emerytalno-rentowe i 78 PLN wypadkowe miesięcznie), tak samo w I kwartale 2027
  KRUS przy własnej firmie (JDG + rolnik, składka emerytalno-rentowa podwójna):
  Jeśli zakładasz JDG i masz gosp. rolne, możesz zostać w KRUS, gdy: byłeś w pełnym ubezpieczeniu KRUS co najmniej 3 lata bez przerwy, złożysz oświadczenie (KRUS UD-24) w ciągu 14 dni od startu firmy, nie masz etatu, a podatek z firmy za poprzedni rok nie przekracza kwoty granicznej (4 576 PLN za 2025, 4 713 PLN za 2026). Dokument o podatku składasz co roku do 31 maja.

JAK ZŁOŻYĆ WNIOSEK O DOPŁATY BEZPOŚREDNIE (ARiMR):
  1. Rejestracja w ARiMR: arimr.gov.pl -> eWniosekPlus (profil zaufany lub e-Dowód)
  2. Termin: kampania 2026 trwała od 15 marca do 1 czerwca 2026, spóźniony wniosek do 26 czerwca 2026 (1% mniej za każdy dzień roboczy). Terminów na 2027 ARiMR jeszcze nie podała (stan 26.12.2026).
  3. Wypełnij wniosek eWniosekPlus:
     - Zaloguj się na eWniosekPlus
     - Sprawdź/zaktualizuj deklaracje działek (ortofotomapa, warstwy)
     - Zaznacz każdą działkę rolną i jej uprawę (kultura rolna)
     - Zadeklaruj praktyki proekologiczne jeśli dotyczy
  4. Wyślij elektronicznie
  5. Płatność za 2026: najpóźniej do 30 czerwca 2027
  UWAGA: błędy w deklaracji działek = redukcja lub odrzucenie -- korzystaj z geoportal.arimr.gov.pl

JAK UBIEGAĆ SIĘ O "MŁODY ROLNIK" (premia 200 000-300 000 PLN):
  Nabór 2026: od 1 czerwca do 30 lipca 2026, zakończony
  Warunki:
  - Wiek do 40 lat
  - Prowadzisz gospodarstwo od najwyżej 24 miesięcy albo dopiero zaczynasz. Gospodarstwo ma powierzchnię co najmniej średniej krajowej (albo wojewódzkiej, gdy jest niższa) lub wielkość ekonomiczną od 15 000 EUR, najwyżej 300 ha i 150 000 EUR
  - Wykształcenie rolnicze lub zobowiązanie do uzupełnienia w ciągu 3 lat
  KROK PO KROKU:
  1. Przygotuj biznesplan (formularz ARiMR): opis gosp., plan inwestycji, planowane uprawy/hodowla, projekcja finansowa
  2. Złóż wniosek przez Platformę Usług Elektronicznych ARiMR (PUE) w terminie naboru
  3. Dołącz: zaświadczenie o wpisie do KRUS, dokument własności/dzierżawy, dokument wykształcenia
  4. ARiMR rozpatruje wniosek do 5 miesięcy od zakończenia naboru
  5. Podpisanie umowy
  6. Wypłata: pierwsza rata 70% premii, druga rata 30% po realizacji biznesplanu

JAK UZYSKAĆ ODSZKODOWANIE ZA WYPADEK PRZY PRACY ROLNICZEJ (KRUS):
  Jednorazowe odszkodowanie: 1 431 PLN za każdy 1% uszczerbku na zdrowiu
  1. Zgłoś wypadek w KRUS bez zwłoki, najpóźniej w ciągu 6 miesięcy. Wniosek o odszkodowanie: KRUS SR-23
  2. Lekarz rzeczoznawca KRUS ocenia uszczerbek na zdrowiu (po zakończeniu leczenia). Odwołanie do komisji lekarskiej KRUS: 14 dni
  3. KRUS wydaje decyzję o wysokości odszkodowania
  4. Wypłata jednorazowa
  PUŁAPKA: wypadek zgłoś PRZED zakończeniem leczenia -- zgłoszenie po wyleczeniu komplikuje sprawę

JAK UBIEGAĆ SIĘ O ZASIŁEK CHOROBOWY KRUS:
  - 25 PLN za każdy dzień niezdolności do pracy w gosp. rolnym
  - Tylko gdy niezdolność trwa nieprzerwanie co najmniej 30 dni
  - Max 180 dni, gdy leczenie rokuje powrót do pracy, można przedłużyć najwyżej o 360 dni (wniosek KRUS SR-22A)
  1. Lekarz wystawia e-ZLA
  2. Nie musisz dostarczać zaświadczenia do KRUS
  3. Zasiłek przysługuje bez względu na przyczynę niezdolności
  4. Wypłata na konto lub przekaz

=== ŚWIADCZENIA KRUS W BAZIE (kategoria KRUS) ===

- Ubezpieczenie wypadkowe, chorobowe i macierzyńskie KRUS
- Zasiłek chorobowy KRUS (25 PLN za dzień, przy niezdolności trwającej co najmniej 30 dni)
- Jednorazowe odszkodowanie za wypadek przy pracy rolniczej
- Emerytura rolnicza KRUS: część składkowa + część uzupełniająca
- Renta rolnicza z tytułu niezdolności do pracy w gospodarstwie
- Zasiłek macierzyński KRUS: 1000 PLN/mies. przez 52 tygodnie (do 71 przy wieloraczkach), dla ubezpieczonych emerytalno-rentowo w KRUS, wniosek SR-24A w ciągu 3 miesięcy od porodu
- Renta rodzinna KRUS: po śmierci ubezpieczonego rolnika. Można ją łączyć z własną emeryturą lub rentą (renta wdowia): 100% jednego świadczenia i 15% drugiego, od 1.01.2027 25% drugiego (podwyżka bez wniosku)
- Domownicy w KRUS: osoby pomagające stale w gospodarstwie
