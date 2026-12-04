# Styl pro sieci tuKamil (dist-pro)

Wspólny wygląd wszystkich aplikacji tuKamil od 03.12.2026. Wzór: https://tukamil.com/wdrozenie-ai/. Podgląd wszystkich elementów: `dist-pro/wzor.html`.

Kamil 03.12.2026: „Mają wszystkie wyglądać tak jak wdrożenia AI, mają być dopracowane, spójne, dynamiczne, z postępem na górze. Niech każda strona ma swój charakter, ale niech je łączy dopracowanie, brak AI slopu, przejrzystość i to, jak miękko się tę stronę przewija.”

## Pliki
| Plik | Co robi |
|---|---|
| `pro.css` | tokeny (jasny, ciemny, noc) i elementy: nagłówek z paskiem postępu, przełącznik motywu, hero nocą, sekcje 01/02, kolumny, listy, kroki, cennik, pytania, pola, stopka, wjazd treści |
| `pro.js` | pasek postępu czytania, przełącznik jasny/ciemny, wjazd treści przy przewijaniu (także treści dodanej później: obserwator drzewa i `window.tkpOdswiez()`), błyszcząca karta (`defer`) |
| `pro-motyw.js` | motyw przed pierwszym malowaniem (w `<head>`, bez `defer`) |
| `gwiazdy.png`, `przejscie.png`, `holo.png` | kafel gwiazd nocy, pikselowe przejście noc/dzień, połysk karty |

## Wpięcie
Skopiuj katalog do publicznego katalogu strony jako `pro/` (bez `wzor.html`, który działa tylko w repo pixelkamil) (CSP `'self'` wystarczy; obrazy są względne do `pro.css`):
```html
<html lang="pl" data-tkp-klucz="nazwa-strony-motyw">
<script src="/pro/pro-motyw.js"></script>
<link rel="stylesheet" href="/pro/pro.css">
<body class="tkp"> … <script src="/pro/pro.js" defer></script>
```
Charakter strony = dwie zmienne (i własna scena):
```css
.tkp { --tkp-akcent: #c4483a; --tkp-akcent-tekst: #a33a2d; --tkp-noc: #121838; }
```
Akcent musi mieć kontrast AA na papierze (`--tkp-akcent-tekst` do tekstu). Niebo nie jaśniejsze niż ok. `#1c2240`; to samo niebo w `--scena-noc` sceny.

## Krój Inter
Zestaw nie zawiera plików krojów (zasada repo: tylko licencje MIT/ISC/BSD/Apache, Inter ma OFL). Strona podaje Inter sama: pliki i `@font-face` jak na tukamil.com (`marketing/strona-kamila/fonty/fonty.css`, `font-display: swap`, z plikiem licencji). Bez tego `--tkp-sans` spada na krój systemowy.

## Elementy (klasy)
- Nagłówek: `header.tkp-glowka > .tkp-wrap.tkp-glowka-w` z `.tkp-logo`, `ul.tkp-menu`, `button.tkp-motyw` (ikony `.tkp-ks` i `.tkp-sl`), na końcu `.tkp-postep > span`.
- Hero: `section.tkp-hero.tkp-noc > .tkp-wrap > .tkp-hero-w` (tekst + `figure.tkp-scena` z `canvas[data-scena][data-noc="tak"][data-zanik="tak"]`), `.tkp-tablica` z `.tkp-kropka`, `h1`, `.tkp-lead`, `.tkp-podlead`, `.tkp-akcje` z `.tkp-przycisk` i `.tkp-link`, pod spodem `dl.tkp-parametry`.
- Sekcja: `section.tkp-sekcja > .tkp-wrap` (numer 01, 02… sam), `h2`, `.tkp-wlead`. Sekcja nocą: dodaj `.tkp-noc`. Bez numeru: `.tkp-bez-numeru`.
- Treść: `ul.tkp-kolumny > li.tkp-kol` (`--tkp-kol: 2|3|4`), `.tkp-nad`, `ul.tkp-lista`, `ol.tkp-kroki > li > b + span`, `.tkp-faq > article`, `.tkp-ramka`, `.tkp-pole`.
- Cennik: `ul.tkp-ceny > li` z `.tkp-cena-kiedy`, `h3`, `p.tkp-cena-kwota > span.tkp-cena-netto + span.tkp-cena-reszta`, `.tkp-cena-opis`. Krótka wersja w pytaniach i akapitach: `ul.tkp-ceny.tkp-ceny-mini`. Widełki: dwie pary netto + reszta w jednym `p.tkp-cena-kwota`. Źródła pod listą: `.tkp-cena-zrodla`. W kwotach twarde spacje (U+00A0) między cyframi i przed „zł”, żeby wiersz łamał się przed „=”, a nie w środku kwoty. Dwie kolumny zależą od szerokości listy (zapytanie kontenera), nie ekranu. Jedna pozycja na stronę może mieć `.tkp-holo`.
- Jasne okno w sekcji nocą (czat, formularz, makieta): `.tkp-dzien`. Przełącznik języka: `.tkp-jezyk` z `a[aria-current]` albo `button[aria-pressed]`.
- Kwota bez słowa „netto” (strona bez cennika, „wycena indywidualna”): `.tkp-cena-glowna` zamiast `.tkp-cena-netto`.
- Formularze: `.tkp-pole-wiersz` (pole + przycisk), `.tkp-podpowiedz`, `.tkp-blad`; uwagi `.tkp-uwaga` z `.tkp-uwaga-tytul`; znaczniki stanu `.tkp-znak`. Długi tytuł: `h1.tkp-h1-dlugi`.
- Hero, które nie stoi tuż pod nagłówkiem (aplikacja jednostronicowa): `.tkp-hero-pierwszy`. Ekrany aplikacji z mniejszymi nagłówkami: `.tkp-ekran`.
- Ruch: `.tkp-wjazd` na elementach poniżej pierwszego ekranu.

## Zasady
- Kwoty zawsze w trzech liczbach (netto, VAT, brutto), ale w wierszach `.tkp-ceny`, nigdy jako ściana liczb w akapicie. Zdanie przy cenie bez kwot.
- Piksel tylko w dioramach nocnych (izometria, `data-noc`), w logo i małych ikonach. Płaskich scen 2D nie używamy.
- Bez gradientów, rozmyć, zaokrągleń, pasków z lewej, emoji, kart z ikoną i trzema punktami.
- Ruch tylko `transform` i `opacity`; przy `prefers-reduced-motion` stoi wszystko poza paskiem postępu.
- Zmiana stylu = zmiana tutaj i ponowne skopiowanie do stron (nie poprawiaj kopii w jednej stronie).
