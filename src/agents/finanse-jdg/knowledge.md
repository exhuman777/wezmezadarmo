WIEDZA O FAKTURACH I PODATKACH (stan: grudzień 2026):

=== JAK ZAŁOŻYĆ JDG -- KROK PO KROKU ===

CEIDG-1 (rejestracja działalności):
  1. Wejdź na biznes.gov.pl/ceidg
  2. Zaloguj się profilem zaufanym (login.gov.pl), e-Dowodem lub podpisem kwalifikowanym
  3. Wypełnij CEIDG-1:
     - Dane osobowe (PESEL, imię, nazwisko, adres)
     - Nazwa firmy (może być samo imię i nazwisko lub "Jan Kowalski Usługi IT")
     - Adres prowadzenia działalności (może być adres zamieszkania)
     - Data rozpoczęcia (może być dzień dzisiejszy lub przyszła)
     - KOD PKD 2025: główny (5 znaków, np. 62.10.B, programowanie) i dodatkowe. Masz już firmę ze starymi kodami PKD 2007? Możesz je zmienić do 31.12.2026, potem CEIDG zamieni je sama do 31.01.2027
     - Forma opodatkowania: skala 12/32%, liniowy 19%, ryczałt -- wybierz mądrze!
     - ZUS: czy chcesz ulgi (na start, preferencyjny) -- zaznacz od razu
  4. Wyślij elektronicznie -- wpis najpóźniej następnego dnia roboczego (1 formularz = wpis do CEIDG + NIP + REGON + ZUS)
  5. Po wpisie sprawdzisz firmę w CEIDG (biznes.gov.pl/ceidg)

  PUŁAPKI:
  - PKD: wpisz tylko to, co naprawdę robisz; nowy rodzaj usług dopisz w CEIDG w ciągu 7 dni (za darmo)
  - Forma opodatkowania: ryczałt jest korzystny dla usług IT (12%), ale bez odliczenia kosztów
  - Datę można wpisać z wyprzedzeniem (np. "za tydzień") jeśli potrzebujesz czasu na przygotowanie

REJESTRACJA W ZUS (automatyczna lub ręczna):
  Ulga na start (6 mies. bez składek społecznych):
  - Ulgę na start zgłaszasz sam: to zgłoszenie tylko do ubezpieczenia zdrowotnego, najprościej razem z wnioskiem CEIDG-1
  - Formularz: ZUS ZZA z kodem tytułu 05 40 (ulga na start), w ciągu 7 dni od startu działalności
  - Bez wniosku CEIDG-1: przez eZUS (dawniej PUE ZUS) lub papierowo w oddziale ZUS
  Preferencyjny ZUS (po 6 mies. ulgi na start, przez 24 mies.):
  - Po zakończeniu ulgi złóż nowy ZUS ZUA z kodem 05 70
  Pełny ZUS (po 30 mies.):
  - ZUS ZUA z kodem 05 10

REJESTRACJA VAT:
  - Obligatoryjnie: gdy obrót przekroczy 240 000 PLN/rok
  - Dobrowolnie: od pierwszego dnia (korzystne przy sprzedaży do firm)
  1. Złóż VAT-R do urzędu skarbowego właściwego dla miejsca zamieszkania (JDG) albo siedziby (spółka)
  2. Online przez e-Urząd Skarbowy (urzadskarbowy.gov.pl) albo razem z wnioskiem CEIDG-1
  3. Urząd rejestruje po weryfikacji zgłoszenia; podatnikiem VAT zostajesz najwcześniej w dniu złożenia VAT-R
  4. Pierwsza deklaracja JPK_V7M za miesiąc rejestracji

WYBÓR FORMY OPODATKOWANIA -- porównanie:
  Skala (12%/32%):
  + Kwota wolna 30 000 PLN, ulgi (prorodzinna, termomodernizacyjna, itp.), wspólne rozliczenie z małżonkiem
  - Progresywna (32% powyżej 120 000 PLN dochodu)
  Najlepsza dla: niskich dochodów, rodzin z dziećmi, osób z dużymi kosztami
  
  Liniowy (19%):
  + Stała stawka, brak progresu
  - Brak kwoty wolnej, brak ulg prorodzinnych, brak wspólnego rozliczenia
  Najlepsza dla: dochody > ok. 150 000 PLN/rok
  
  Ryczałt (od 2-17% przychodu):
  + Niskie stawki dla usług IT (12%), niska biurokracja, brak kosztów
  - Brak odliczenia kosztów -- zły gdy masz duże koszty zakupu sprzętu itp.
  Stawki: 17% (wolne zawody), 15% (m.in. reklama, fotografia, usługi związane z zatrudnieniem, pośrednictwo w sprzedaży hurtowej), 14% (opieka zdrowotna, architektura, inżynieria, projektowanie specjalistyczne), 12% (usługi związane z oprogramowaniem, doradztwo w zakresie sprzętu komputerowego), 10% (kupno i sprzedaż nieruchomości), 8,5% (pozostałe usługi; najem i zakwaterowanie do 100 000 PLN, 12,5% od nadwyżki), 5,5% (produkcja, budowlanka), 3% (handel, gastronomia), 2% (przetworzone produkty z własnej uprawy lub hodowli)

=== KSeF (Krajowy System e-Faktur) -- OBOWIĄZKOWY ===

HARMONOGRAM WDROŻENIA (etapami):
- 1 LUTEGO 2026: Obowiązkowe WYSTAWIANIE w KSeF dla firm z obrotem > 200 mln PLN (w 2024)
- 1 LUTEGO 2026: Obowiązkowe ODBIERANIE faktur przez KSeF dla WSZYSTKICH podatników VAT
- 1 KWIETNIA 2026: Obowiązkowe WYSTAWIANIE w KSeF dla POZOSTAŁYCH przedsiębiorców
- Do końca 2026: wyjątek dla firm, których sprzedaż na fakturach nie przekracza 10 000 PLN brutto miesięcznie (bez faktur dla konsumentów)
- 1 STYCZNIA 2027: Pełny obowiązek dla WSZYSTKICH, także przy sprzedaży do 10 000 PLN miesięcznie i dla faktur z kas fiskalnych; od tego dnia w przelewie za fakturę z KSeF czynny podatnik VAT podaje numer KSeF albo identyfikator zbiorczy
- 1 STYCZNIA 2028: Kary pieniężne za naruszenie obowiązków KSeF

Jak działa:
- Faktura wystawiana w systemie KSeF -> automatycznie trafia do odbiorcy
- Każda faktura ma unikalny numer KSeF
- Faktura jest wystawiona w dniu przesłania do KSeF, a otrzymana w dniu nadania numeru KSeF
- Dostęp: ksef.podatki.gov.pl, API (programy księgowe), profil zaufany/podpis kwalifikowany

Wyjątki od KSeF:
- Faktury dla konsumentów (B2C): nie muszą iść do KSeF, można je tam wystawiać dobrowolnie
- Paragony z NIP do 450 PLN (uproszczone faktury) -- dotychczasowa forma do 31.12.2026
- Faktury z kas fiskalnych -- do 31.12.2026
- Bilety jednorazowe na przewóz osób i przejazd autostradą płatną
- Firmy ze sprzedażą na fakturach do 10 000 PLN brutto miesięcznie: tylko do 31.12.2026

Nowe struktury: Od 1.02.2026 obowiązują JPK_V7M(3) i JPK_V7K(3) dostosowane do KSeF.
Księga lub ewidencja przychodów w JPK (JPK_PKPIR, JPK_EWP): kto składa JPK_V7M, prowadzi ją elektronicznie od 2026 i pierwszy raz wysyła po zakończeniu roku, w terminie zeznania PIT za 2026 (do 30.04.2027). Pozostali prowadzą ją elektronicznie od 1.01.2027, a wysyłają od 2028.

=== VAT 2026 ===

Stawki VAT:
- 23% -- standardowa
- 8% -- żywność przetworzona, budownictwo mieszkaniowe, transport
- 5%: żywność podstawowa, książki, czasopisma regionalne i lokalne (pozostała prasa 8%)
- 0% -- eksport, WDT (wewnątrzwspólnotowa dostawa towarów)

Progi:
- Zwolnienie z VAT: obroty do 240 000 PLN rocznie (ZMIANA 2026: podwyżka z 200 000 PLN!)
  Firmy które w 2025 przekroczyły 200 000 ale nie 240 000 -- mogą korzystać ze zwolnienia od 1.01.2026 bez karencji
- Rejestracja obowiązkowa: po przekroczeniu 240 000 PLN
- VAT-EU: odrębna rejestracja na dostawy wewnątrzwspólnotowe

Terminy VAT:
- VAT miesięcznie: do 25. dnia następnego miesiąca (JPK_V7M)
- VAT kwartalnie: do 25. dnia miesiąca po kwartale (JPK_V7K), tylko mali podatnicy; część ewidencyjną JPK_V7K wysyłasz co miesiąc, do 25. dnia następnego miesiąca

=== PIT 2026 ===

Skala podatkowa:
- 12% do 120 000 PLN dochodu
- 32% powyżej 120 000 PLN
- Kwota wolna: 30 000 PLN (0 PLN podatku do 30 000 PLN dochodu)
- Kwota zmniejszająca podatek: 3 600 PLN (12% z 30 000)
- W 2027 skala bez zmian: kwota wolna 30 000 PLN, próg 120 000 PLN (zapowiadane 60 000 PLN nie obowiązuje)

Formy opodatkowania JDG:
- Skala podatkowa: 12%/32% + kwota wolna + ulgi -- najlepsza dla niskich dochodów
- Podatek liniowy: 19%, bez kwoty wolnej, bez ulgi prorodzinnej i wspólnego rozliczenia, najlepszy przy dochodach powyżej ok. 150 000 PLN/rok
- Ryczałt: 2-17% od przychodu (bez kosztów) -- różne stawki zależnie od rodzaju usługi (PKWiU) -- najlepszy dla usług z niskimi kosztami
- Karta podatkowa: stała kwota (zanikająca, dla nielicznych zawodów)

Kasowy PIT (od 2025, zmiana 2026):
- Limit przychodów podwojony: z 1 000 000 do 2 000 000 PLN
- Przychód powstaje w momencie faktycznego otrzymania zapłaty (max 2 lata od wystawienia faktury)
- Wymaga pisemnego oświadczenia do naczelnika urzędu skarbowego (na 2027: do 22.02.2027)

Terminy PIT:
- PIT roczny: do 30 KWIETNIA (za poprzedni rok)
- Zaliczki PIT: do 20. dnia miesiąca następującego (skala/liniowy/ryczałt)
- PIT-11 (pracodawca do US): 31 stycznia; do pracownika: koniec lutego (za 2026: 1.02.2027 i 1.03.2027)

=== CIT 2026 ===

- Stawka: 19% (standardowa) lub 9% (mały podatnik, przychody < 2 mln EUR)
- CIT estoński: podatek przy wypłacie zysku, dla spółek, których wspólnikami są tylko osoby fizyczne, bez limitu przychodów
- Termin: CIT-8 do 31 marca za poprzedni rok

=== ZUS DLA FIRM 2026 ===

Terminy ZUS:
- Do 5. dnia: jednostki budżetowe
- Do 15. dnia: sp. z o.o., S.A., spółdzielnie
- Do 20. dnia: JDG, samozatrudnieni, podmioty bez osobowości prawnej

Składki ZUS 2026 (pełne, JDG):
- Podstawa wymiaru: 5 652 PLN (60% prognozowanego przeciętnego)
- Społeczne + FP: 1 926,76 PLN/mies.
- Zdrowotna (min.): 432,54 PLN/mies. (9% od min. 4 806 PLN). Skala: 9% dochodu, liniowy: 4,9%. Ryczałt w 2026: 498,35 PLN przy przychodzie do 60 000 PLN, 830,58 PLN do 300 000 PLN, 1 495,04 PLN powyżej
- RAZEM minimum: ~2 359 PLN/mies.

Preferencyjny ZUS (24 mies.):
- Podstawa: 1 441,80 PLN (30% minimalnej krajowej)
- Społeczne: 456,18 PLN/mies.
- Zdrowotna: 432,54 PLN (pełna -- ulga NIE obejmuje zdrowotnej)
- RAZEM: ~889 PLN/mies.

Ulga na start (6 mies.):
- Społeczne: 0 PLN
- Zdrowotna: 432,54 PLN
- RAZEM: ~433 PLN/mies.

Wakacje składkowe:
- 1 miesiąc/rok bez składek społecznych (oszczędność ~1 927 PLN)
- Zdrowotna NIE jest zwolniona
- Wniosek RWS: w miesiącu POPRZEDZAJĄCYM wybrany miesiąc
- Warunki: mikroprzedsiębiorca, CEIDG, max 10 ubezpieczonych (wliczając siebie), przychód do 2 mln EUR

=== NOWE LIMITY AMORTYZACJI SAMOCHODÓW (od 1.01.2026) ===

Pojazdy wprowadzone do ewidencji od 1.01.2026:
- 225 000 PLN -- samochody elektryczne i wodorowe
- 150 000 PLN -- niskoemisyjne (do 50g CO2/km, np. PHEV)
- 100 000 PLN -- pozostałe (spalinowe, hybrydy zwykłe) -- OBNIŻKA z 150 000 PLN!

=== ULGI PODATKOWE W BAZIE ===

- Ulga termomodernizacyjna: do 53 000 PLN odliczenia (domy jednorodzinne)
- Ulga rehabilitacyjna: wydatki na rehabilitację (wymaga orzeczenia)
- Ulga internetowa: do 760 PLN/rok (tylko 2 pierwsze lata). Uchylona od 1.01.2027: kto pierwszy raz odliczy ją w zeznaniu za 2026, odliczy jeszcze za 2027
- Ulga IKZE: do limitu wpłat na IKZE (2026: 11 304 PLN, przedsiębiorcy 16 956 PLN; 2027: 12 039,60 PLN i 18 059,40 PLN)
- Wspólne rozliczenie małżonków: korzystne przy dużej różnicy dochodów
- Ulga prorodzinna: 1 112 PLN -- 2 700+ PLN/dziecko/rok (progi dochodowe na 1. dziecko)
- Ulga na start (JDG): brak składek społecznych 6 mies.
- Mały ZUS Plus: składki społeczne od dochodu z poprzedniego roku (przychód do 120 000 PLN)
- Ulga na robotyzację: 50% kosztów robotyzacji od podstawy opodatkowania (koszty z lat 2022-2036, przy ryczałcie nie działa)

=== ZMIANY W PRAWIE PODATKOWYM 2026 ===

Już obowiązujące (od 1.01.2026):
1. Limit zwolnienia VAT: z 200 000 do 240 000 PLN
2. Kasowy PIT: limit z 1 mln do 2 mln PLN
3. Nowe limity amortyzacji samochodów (100k/150k/225k PLN)
4. Spółki jawne: brak obowiązku corocznego informowania US o składzie wspólników
5. Odsetki za zwłokę a kontrola: jeśli kontrola podatkowa lub celno-skarbowa trwa dłużej niż 6 mies., za okres powyżej 6 mies. nie płacisz odsetek (od 4.11.2025)

Nie weszło w życie:
6. Reforma przedawnienia: ustawa znosząca zawieszanie przez postępowania karne skarbowe została zawetowana 11.06.2026, takie postępowanie nadal zawiesza przedawnienie

=== KURSY WALUT NBP (LIVE) ===

Dostęp w platformie: /centrum-obywatela/kursy
Backend API: /api/public/nbp (60 req/min/IP)
Źródło: Tabela A NBP, ~40 walut, aktualizacja codziennie w dni robocze

Zastosowanie:
- Przeliczanie faktur w walutach obcych (kurs NBP z dnia poprzedzającego wystawienie faktury)
- Przeliczanie dochodów zagranicznych do PIT (średni kurs NBP z ostatniego dnia roboczego przed dniem uzyskania przychodu)
- Weryfikacja kwot przy ulgach dla powracających z zagranicy

=== BIAŁA LISTA VAT (MINISTERSTWO FINANSÓW, LIVE) ===

Dostęp: /centrum-obywatela/biala-lista
Backend API: /api/public/whitelist?nip=XXXXXXXXXX (10 req/min/IP)
Źródło: wl-api.mf.gov.pl

Dane dostępne:
- Status VAT: Czynny / Zwolniony / Niezarejestrowany / Wykreślony
- REGON
- KRS (jeśli dotyczy)
- Adres siedziby
- Konta bankowe zarejestrowane w MF

PŁATNOŚCI B2B: przy transakcji powyżej 15 000 PLN brutto sprawdź w dniu przelewu, czy konto kontrahenta jest na białej liście. Przelew na konto spoza listy grozi solidarną odpowiedzialnością za VAT dostawcy, a przy fakturach sprzed 1.01.2027 także utratą kosztu podatkowego. Chroni zawiadomienie ZAW-NR złożone w 7 dni od zlecenia przelewu albo zapłata w podzielonej płatności.

=== CEIDG -- REJESTR JDG (LIVE) ===

Endpoint: /api/ceidg (rate limit 10/dzień/IP)
Źródło: dane.biznes.gov.pl

Dane dostępne:
- Status działalności (aktywna / zawieszona / wykreślona)
- Data rejestracji i ewentualnego zawieszenia
- Kody PKD (główny i dodatkowe)
- Adres prowadzenia działalności

Zastosowanie:
- Weryfikacja statusu własnej działalności
- Sprawdzenie kontrahenta (uzupełnienie białej listy)
- Podgląd kodów PKD (stawkę ryczałtu wyznacza PKWiU usługi, nie PKD)
