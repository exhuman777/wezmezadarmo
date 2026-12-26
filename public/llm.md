# wezmezadarmo.com: przewodnik dla agentów AI

> Dla agentów AI i modeli językowych. Spis serwisu: https://www.wezmezadarmo.com/llms.txt, pełna treść: https://www.wezmezadarmo.com/llms-full.txt
> Agenci działający dla firm: https://www.wezmezadarmo.com/agents.md
> Ludzie: https://www.wezmezadarmo.com

---

## Co jest na stronie

Darmowy, prywatny serwis tuKamil (https://tukamil.com), nie rządowy. Przewodnik dla ludzi: https://tukamil.com/wezmezadarmo/

- Kalkulator świadczeń (/): kilkanaście pytań, dopasowanie do bazy 133 świadczeń, ulg i dotacji ze źródłami urzędowymi.
- Baza świadczeń (/swiadczenia): kwota, warunki, kroki wniosku i link do źródła przy każdym świadczeniu.
- Asystent AI (/agent): czat na stronie, 3 pytania dziennie.
- Wnioski ZUS (/wnioski): Z-15 (zasiłek opiekuńczy), ZAS-53 (zasiłek chorobowy), EMP (emerytura) z kartą PDF, z której przepisujesz dane na druk albo do eZUS; PEL, ERSU i Z-3 z tekstem do skopiowania.
- Narzędzia dla firm (/dla-firm/narzedzia): przegląd KPiR i JPK_V7 w przeglądarce, dofinansowania po NIP.
- Dotacje (/dotacje): wyszukiwarka programów dofinansowań i artykuły o największych naborach.
- Centrum Obywatela (/centrum-obywatela), Aktualności (/aktualnosci), Polska w liczbach (/statystyki), kolejki NFZ (/nfz).
- Blog (/blog): poradniki, każdy wpis ma wersję .md (adres wpisu + .md).

## Co działa bez danych

Wszystko powyżej działa bez logowania i bez podawania danych kontaktowych. Strona nie zapisuje profilu ani dopasowanych świadczeń.

## Gdzie pada e-mail i telefon (tylko firmy)

- Sprawdzenie firmy po NIP (/dla-firm/narzedzia/dofinansowania): e-mail i polski numer telefonu. Adres z plusem (a+1@firma.pl) i domena jednorazowa są odrzucane. Wynik otwiera link z maila (ciasteczko na 30 dni).
- „Napisz do nas” w stopce: tylko e-mail do odpowiedzi.
- Zgody na kontakt to osobne pola, domyślnie odznaczone: e-mail w sprawie zgłoszenia (wymagane), oferty e-mailem, telefon (tylko przy telefonie) i kontakt przez asystenta AI. Opis: /polityka-prywatnosci#zgody.
- Kont, logowania i newslettera nie ma: /panel, /logowanie i /rejestracja przekierowują (308) na strony publiczne, a API kont odpowiada 410.

Kalkulator nie zapisuje odpowiedzi. Pliki KPiR i JPK czyta tylko przeglądarka. Dane zweryfikowane w oficjalnych źródłach, data przy każdym świadczeniu.

## Artykuły dla firm

- 10 największych dotacji dla firm w 2026 (ranking naborów z listopada według budżetu, źródło MFiPR): /blog/najwieksze-dotacje-dla-firm-2026.md
- Ścieżka SMART 2026 dla MŚP: /blog/sciezka-smart-2026-dotacja-dla-msp.md
- Kredyt dual-use z BGK: /blog/kredyt-dual-use-bgk-2026.md
- Dig.IT z ARP: /blog/digit-arp-dotacja-na-cyfryzacje-2026.md
- Wszystkie wpisy: /blog i lista w /llms.txt

## Publiczne API bez klucza (GET)

- /api/public/nbp: kursy walut NBP
- /api/public/nfz?type=queues&benefit=kardiolog&province=lubelskie: kolejki NFZ
- /api/public/gios?lat=51.25&lon=22.57: jakość powietrza GIOŚ
- /api/public/whitelist?nip=NIP: Biała Lista VAT
- /api/public/imgw: ostrzeżenia IMGW
- /api/public/eli-sejm?q=fraza: akty prawne ELI Sejm
- /api/public/bdl-gus?gmina=Lublin: dane gminy z GUS

Endpointy POST poniżej (/api/verify, /api/chat, /api/form-chat, /api/pdf) działają ze strony bez klucza. Z innych domen wymagają nagłówka X-API-Key, klucz bezpłatny: poproś przez formularz na /dla-firm#kontakt albo „Napisz do nas”.

## Inne aplikacje tuKamil

- DogInvoice (https://doginvoice.com): faktury z KSeF wpadają same, wpłaty dopasowują się do faktur, paczka przelewów do banku.
- DogAnswer (https://doganswer.com): asystent AI odbiera telefon w firmie 24/7 i wysyła podsumowanie rozmowy.
- Wdrożenie AI w firmie (https://tukamil.com/wdrozenie-ai/): 4 godziny szkolenia u klienta.
- Przewodnik po wezmezadarmo dla ludzi: https://tukamil.com/wezmezadarmo/
- Pełny katalog: sekcja „Inne aplikacje tuKamil” w https://www.wezmezadarmo.com/llms.txt

---

## API dla agentów -- kalkulator świadczeń

### POST /api/verify

Dopasowuje profil użytkownika do bazy 133 świadczeń.

**Request:**
```json
{
  "profile": {
    "wiek": 35,
    "plec": "K",
    "stanCywilny": "malzenstwo",
    "liczbaDzieci": 2,
    "wiekDzieci": [3, 7],
    "dochodMiesiecznie": 4500,
    "dochodNaOsobe": 1500,
    "zatrudnienie": "umowa_o_prace",
    "niepelnosprawnosc": "brak",
    "wlasnosc": "mieszkanie",
    "wojewodztwo": "mazowieckie",
    "prowadzDzialalnosc": false,
    "pierwszaDzialalnosc": false,
    "ciaza": false,
    "student": false,
    "emeryt": false,
    "rolnik": false,
    "bezrobotnyZarejestrowany": false
  }
}
```

**Response:**
```json
{
  "results": [
    {
      "benefit": { "id": "800-plus", "nazwa": "Świadczenie wychowawcze 800+", "kwota": "800 PLN miesięcznie na dziecko" },
      "status": "PRZYSLUGUJE",
      "confidence": "WYSOKA",
      "matchedCriteria": ["Ma dzieci poniżej 18 lat"],
      "failedCriteria": [],
      "warnings": []
    }
  ],
  "aiVerified": true
}
```

Wynik liczy silnik reguł. Model AI dostaje do sprawdzenia profil bez pól `niepelnosprawnosc` i `ciaza` oraz bez świadczeń, które od nich zależą.

### POST /api/chat

Czat z AI w kontekście profilu i wyników (bez danych o zdrowiu, jak wyżej). SSE stream.

**Request:**
```json
{
  "messages": [{ "role": "user", "content": "Jak złożyć wniosek na 800+?" }],
  "profile": { ... },
  "verifiedResults": [ ... ]
}
```

**Response:** SSE stream -- `data: {"content": "..."}` chunks, kończy się `data: [DONE]`

**Rate limit:** 3 zapytania dziennie na IP. Brak limitu dla kluczy API.

### POST /api/form-chat

Odpowiada na pytania przy wypełnianiu wniosku (czat na stronach /wnioski).

**Request:**
```json
{
  "formType": "zus-z15",
  "messages": [{ "role": "user", "content": "Co wpisać jako dane płatnika składek?" }]
}
```

Typy: `zus-z15`, `zus-zas53`, `zus-emp`, `zus-pel`, `zus-ersu`, `zus-z3`.

**Response:** strumień zwykłego tekstu (text/plain; charset=utf-8).

**Rate limit:** wspólny z /api/chat, 3 pytania dziennie na IP.

Nie wysyłaj w pytaniach PESEL, numeru konta ani innych danych osoby: do odpowiedzi nie są potrzebne.

### POST /api/pdf

Robi PDF z danych podanych w żądaniu. Nic nie jest zapisywane.

- `zus-z15`, `zus-zas53`, `zus-emp`: karta z danymi w kolejności pól urzędowego druku. Kartę człowiek przepisuje na druk albo do wniosku w eZUS, sama karta nie jest wnioskiem.
- `zus-pel`: wypełniony urzędowy druk PEL.

**Request:**
```json
{
  "formType": "zus-z15",
  "data": { "imie": "Anna", "nazwisko": "Kowalska", ... }
}
```

**Response:** PDF (application/pdf)

---

## Schema danych

### UserProfile -- profil użytkownika

| Pole | Typ | Opis | Przykładowe wartości |
|------|-----|------|----------------------|
| wiek | number | Wiek w latach | 18-100 |
| plec | "K" lub "M" | Płeć | "K" = kobieta, "M" = mężczyzna |
| stanCywilny | string | Stan cywilny | "wolny", "malzenstwo", "rozwiedziony", "wdowiec" |
| liczbaDzieci | number | Liczba dzieci poniżej 18 lat | 0, 1, 2, 3, 4+ |
| wiekDzieci | number[] | Wiek każdego dziecka; od niego zależą m.in. becikowe (0) i Aktywny Rodzic (1-2) | [3, 7, 15] |
| wychowaneCzworo | boolean? | Czy wychował/a co najmniej czworo dzieci, także dorosłych (Mama 4+: kobiety od 60, mężczyźni od 65 lat) | true/false |
| dochodMiesiecznie | number | Miesięczny dochód netto gospodarstwa (PLN) | 1500-20000 |
| dochodNaOsobe | number | Dochód netto na osobę (PLN) | oblicz: dochodMiesiecznie / liczbaOsob |
| zatrudnienie | string | Status zatrudnienia | "umowa_o_prace", "dzialalnosc", "umowa_zlecenie", "bezrobotny", "emeryt", "rolnik" |
| niepelnosprawnosc | string | Orzeczenie o niepełnosprawności | "brak", "lekki", "umiarkowany", "znaczny" |
| wlasnosc | string | Sytuacja mieszkaniowa | "mieszkanie", "dom", "wynajem", "rodzina" |
| wojewodztwo | string | Województwo | "mazowieckie", "malopolskie", "slaskie", "wielkopolskie", "dolnoslaskie", "inne" |
| prowadzDzialalnosc | boolean | Czy prowadzi działalność gospodarczą | true/false |
| pierwszaDzialalnosc | boolean | Czy to pierwsza działalność | true/false |
| dataDzialalnosci | string? | Data rejestracji działalności (ISO); od niej zależą Ulga na Start i preferencyjny ZUS | "2023-01-15" |
| pkd | string[]? | Kody PKD działalności | ["62.01", "73.11"] |
| ciaza | boolean? | Ciąża w gospodarstwie domowym | true/false |
| student | boolean? | Czy jest studentem | true/false |
| emeryt | boolean? | Czy jest emerytem/rencistą | true/false |
| rolnik | boolean? | Czy ubezpieczony w KRUS | true/false |
| bezrobotnyZarejestrowany | boolean? | Czy zarejestrowany w PUP | true/false |

### MatchResult -- wynik dopasowania

```typescript
{
  benefit: Benefit;
  status: "PRZYSLUGUJE"      // pewne -- spełnia kryteria
         | "MOZLIWE"         // możliwe -- część kryteriów niejasna
         | "NIE_PRZYSLUGUJE"; // nie spełnia (filtrowane, nie zwracane)
  confidence: "WYSOKA" | "SREDNIA" | "NISKA";
  matchedCriteria: string[];
  failedCriteria: string[];
  warnings: string[];
}
```

### Benefit -- świadczenie

```typescript
{
  id: string;
  nazwa: string;
  opis?: string;
  kategoria: BenefitCategory;
  kwota: string;
  kwotaMin?: number;
  kwotaMax?: number;
  czestotliwosc: string;     // "miesięcznie", "jednorazowo", "rocznie"
  wymagania: BenefitRequirements;
  wykluczenia: Exclusion[];
  wniosek: ApplicationGuide;
  zrodloUrl: string;         // oficjalny link gov.pl
  zrodloNazwa: string;
  dataWeryfikacji: string;
  dataWaznosci: string;
}
```

---

## Kategorie świadczeń (stan z grudnia 2026; aktualna lista 133 świadczeń w 13 kategoriach: https://www.wezmezadarmo.com/swiadczenia.md)

| Kategoria | Liczba | Opis | Przykładowe świadczenia |
|-----------|--------|------|-------------------------|
| PRACA | 19 | Wsparcie zatrudnienia | Zasiłek dla bezrobotnych, szkolenia z PUP, bon na zasiedlenie |
| ZUS | 18 | Świadczenia ZUS | Zasiłek chorobowy, macierzyński, ojcowski, opiekuńczy |
| RODZINA | 13 | Świadczenia rodzinne | 800+, becikowe, Aktywny Rodzic |
| ZDROWIE | 16 | Badania profilaktyczne, refundacje NFZ | Program Moje Zdrowie, mammografia, refundacja okularów NFZ |
| POMOC_SPOLECZNA | 11 | Pomoc społeczna | Zasiłek stały, celowy, pomoc rzeczowa z MOPS |
| SENIOR | 13 | Świadczenia dla seniorów | Bezpłatne leki 65+, świadczenie pielęgnacyjne, emerytura rolnicza KRUS |
| PODATKI | 12 | Ulgi podatkowe | Ulga na IKZE, ulga rehabilitacyjna, ulga termomodernizacyjna |
| EDUKACJA | 7 | Wsparcie edukacyjne | Stypendium socjalne, stypendium szkolne, kredyt studencki |
| BIZNES | 6 | Wsparcie przedsiębiorców | Ulgi ZUS dla nowej firmy, Mały ZUS Plus, wakacje składkowe |
| EKOLOGIA | 6 | Dotacje ekologiczne | Czyste Powietrze, Moje Ciepło, Mój Prąd (zakończony) |
| NIEPELNOSPRAWNOSC | 6 | Wsparcie osób z niepełnosprawnością | Świadczenie wspierające, PFRON Aktywny Samorząd, turnusy rehabilitacyjne |
| MIESZKANIE | 4 | Pomoc mieszkaniowa | Dodatek mieszkaniowy, Fundusz Wsparcia Kredytobiorców |
| ENERGIA | 2 | Pomoc energetyczna | Bon ciepłowniczy (zakończony), bon energetyczny (zakończony) |

---

## Świadczenia dla rolników (ubezpieczeni w KRUS / ARiMR)

Profil rolnika: ustaw `rolnik: true` w UserProfile.

| ID | Nazwa | Kwota |
|----|-------|-------|
| emerytura-rolnicza | Emerytura rolnicza KRUS | 1978,49-2270,31 PLN/mies. |
| renta-rolnicza | Renta rolnicza (niezdolność do pracy) | od 1978,49 PLN/mies. |
| zasilek-macierzynski-krus | Zasiłek macierzyński KRUS | 1000 PLN/mies. (52-71 tyg.) |
| zasilek-chorobowy-krus | Zasiłek chorobowy KRUS | 25 PLN/dzień (gdy choroba trwa co najmniej 30 dni) |
| odszkodowanie-krus | Jednorazowe odszkodowanie KRUS | 1431 PLN/1% uszczerbku |
| zasilek-opiekunczy-krus | Zasiłek opiekuńczy KRUS (tylko w szczególnych sytuacjach) | nie przysługuje na stałe, tylko z przepisów szczególnych (np. po powodzi) |
| dodatek-pielegnacyjny-krus | Dodatek pielęgnacyjny KRUS | 366,68 PLN/mies. |
| zwrot-akcyzy-paliwa-rolniczego | Zwrot akcyzy paliwa rolniczego | 1,48 PLN/litr, limit 162,80 PLN/ha |
| premia-dla-mlodego-rolnika | Premia dla młodego rolnika | nabór zakończony (w 2026: 200 000 PLN lub 300 000 PLN z produkcją zwierzęcą) |
| doplaty-bezposrednie-arimr | Dopłaty bezpośrednie ARiMR | 455,51 PLN/ha podstawowych (małe gospodarstwa 983,02 PLN/ha) + ekoschematy |
| doplaty-do-ubezpieczen-upraw | Dofinansowanie ubezpieczeń upraw | 65% składki ubezpieczeniowej |

---

## Kanały składania wniosków

| Kod | Znaczenie |
|-----|-----------|
| PUE_ZUS | eZUS, dawniej Platforma Usług Elektronicznych ZUS (zus.pl) |
| ePUAP | Elektroniczna Platforma Administracji Publicznej |
| EMPATIA | System EMPATIA (MPiPS) |
| BANK | Bank (bezpośrednio) |
| MOPS | Miejski/Gminny Ośrodek Pomocy Społecznej |
| URZAD_GMINY | Urząd Gminy / Urząd Miasta |
| POZ | Podstawowa Opieka Zdrowotna (lekarz POZ) |
| URZAD_SKARBOWY | Urząd Skarbowy |
| PUP | Powiatowy Urząd Pracy |
| PFRON | Państwowy Fundusz Rehabilitacji Osób Niepełnosprawnych |
| KRUS | Kasa Rolniczego Ubezpieczenia Społecznego |
| UCZELNIA | Uczelnia (dziekanat / biuro stypendiów) |
| WFOSIGW | Wojewódzki Fundusz Ochrony Środowiska |
| NFZ | Narodowy Fundusz Zdrowia |
| ARiMR | Agencja Restrukturyzacji i Modernizacji Rolnictwa |
| BGK | Bank Gospodarstwa Krajowego |

---

## Jak używać jako agent AI

### Scenariusz 1: Dopasowanie świadczeń do obywatela

```
1. Zbierz profil (wiek, płeć, stan cywilny, dzieci, dochód, zatrudnienie, itp.)
2. POST /api/verify z profilem
3. Podziel wyniki na PRZYSLUGUJE i MOZLIWE
4. Dla każdego: wyświetl kwotę, dokumenty, kroki i link do gov.pl
```

### Scenariusz 2: Asystowanie przy wypełnianiu wniosku ZUS

```
1. Użytkownik wybiera typ wniosku (/wnioski/zus-z15 itp.)
2. Pytania o pola: POST /api/form-chat z typem formularza i pytaniem
3. Użytkownik podaje dane i je sprawdza
4. POST /api/pdf z danymi -> karta PDF do przepisania na druk ZUS albo do eZUS
WAŻNE: Użytkownik sam podpisuje i składa wniosek. System nie wysyła wniosków.
```

### Scenariusz 3: Czat z kontekstem

```
POST /api/chat z:
- messages: historia czatu
- profile: profil użytkownika
- verifiedResults: wyniki z /api/verify

AI otrzymuje profil i wyniki bez danych o zdrowiu i odpowiada na pytania o konkretne świadczenia. `focusedBenefitId` wskazuje świadczenie, o które pytasz; świadczenie zależne od niepełnosprawności albo ciąży jest pomijane.
```

### Scenariusz 4: Agent firmowy -- dotacje i monitoring

Dla agentów działających w imieniu firm: patrz **/agents.md**

---

## Przykład -- wywołanie i interpretacja

**Pytanie:** "Czy 35-letni mężczyzna z 2 dziećmi i dochodem 4000 PLN netto ma prawo do 800+?"

**Wywołanie:**
```bash
curl -X POST https://wezmezadarmo.com/api/verify \
  -H "Content-Type: application/json" \
  -d '{
    "profile": {
      "wiek": 35, "plec": "M", "stanCywilny": "malzenstwo",
      "liczbaDzieci": 2, "wiekDzieci": [5, 10],
      "dochodMiesiecznie": 4000, "dochodNaOsobe": 1000,
      "zatrudnienie": "umowa_o_prace", "niepelnosprawnosc": "brak",
      "wlasnosc": "mieszkanie", "wojewodztwo": "mazowieckie",
      "prowadzDzialalnosc": false, "pierwszaDzialalnosc": false
    }
  }'
```

**Odpowiedź (fragment):**
```json
{
  "results": [
    {
      "benefit": {
        "id": "800-plus",
        "nazwa": "Świadczenie wychowawcze 800+",
        "kwota": "800 PLN miesięcznie na dziecko",
        "wniosek": {
          "kanal": ["PUE_ZUS", "BANK", "EMPATIA"],
          "formularz": "SW-R (rodzic), SW-O (opiekun)",
          "dokumenty": ["PESEL dziecka", "Numer konta bankowego"],
          "kroki": [
            "Zaloguj się do eZUS (dawniej PUE ZUS) lub aplikacji bankowej",
            "Wypełnij wniosek SW-R (opiekun: SW-O)",
            "Dołącz numer konta bankowego",
            "Wyślij wniosek online",
            "Oczekuj na decyzję (do 30 dni)"
          ],
          "terminRealizacji": "30 dni od złożenia wniosku"
        },
        "zrodloUrl": "https://www.gov.pl/web/rodzina/800plus"
      },
      "status": "PRZYSLUGUJE",
      "confidence": "WYSOKA",
      "matchedCriteria": ["Ma dzieci poniżej 18 lat"]
    }
  ]
}
```

---

## Uwagi dla agentów

1. **Dane są orientacyjne** -- zawsze odsyłaj do oficjalnych źródeł (benefit.zrodloUrl)
2. **Brak decyzji urzędowej** -- system to narzędzie do wstępnej oceny, nie zastępcze za decyzję urzędu
3. **Dochód na osobę** -- oblicz: dochodMiesiecznie / liczba osób w gospodarstwie
4. **Progi dochodowe** -- wiele świadczeń ma progi (`wymagania.dochodMax`). Sprawdź `failedCriteria`
5. **Status MOŻLIWE** -- wymaga weryfikacji przez urząd. Nie gwarantuj przyznania
6. **Ważność danych** -- `dataWaznosci` informuje do kiedy dane są aktualne
7. **Agenci nie składają wniosków** -- system przygotowuje, człowiek zatwierdza i składa
8. **Wnioski ZUS** -- pełna lista typów: zus-z15, zus-zas53, zus-emp, zus-pel, zus-ersu, zus-z3. Od 24.10.2026 druk Z-15 zastąpił Z-15a i Z-15b

---

## Mapa całego systemu

```
wezmezadarmo.com/
  /                    -- kalkulator świadczeń (133 świadczenia, dla obywateli)
  /wnioski/            -- wnioski ZUS krok po kroku z pomocą AI, karta PDF
  /aktualnosci/        -- monitoring RSS rządowych i branżowych (publiczny)
  /automatyzacje/      -- AI automatyzacje dla firm (KSeF, faktury, custom workflows)
  /dotacje/            -- wyszukiwarka programów dofinansowań, bez konta
  /dla-firm/narzedzia/ -- przegląd KPiR i JPK_V7 bez konta, dofinansowania po NIP (e-mail i telefon)
  /blog/               -- poradniki, wersje .md wpisów pod /blog/<slug>.md
  /dla-firm/           -- landing page dla firm i JDG
  /llm.md              -- ten plik (kalkulator świadczeń API)
  /agents.md           -- przewodnik dla agentów firmowych (dotacje, monitoring, automatyzacje)
  /llms.txt            -- spis serwisu dla modeli (llmstxt.org)
  /llms-full.txt       -- pełna treść serwisu i bazy świadczeń
```

---

## Prawa autorskie i licencja

Dane pochodzą z publicznych źródeł rządowych (gov.pl, zus.pl, pfron.gov.pl i innych).
Narzędzie udostępniane bezpłatnie jako projekt społeczny.
Autor: tuKamil | wezmezadarmo.com | 2026
