import Link from 'next/link';
import type { Metadata } from 'next';
import { StronaJsonLd } from '@/components/JsonLd';
import { metadaneStrony } from '@/lib/strony';
import { ZGODY, ZGODY_WERSJA } from '@/lib/zgody';

export const metadata: Metadata = metadaneStrony('/polityka-prywatnosci');

/**
 * Polityka prywatności (stan od 26.12.2026: bez kont, zgody na kontakt, kontakt przez asystenta AI, dane o zdrowiu
 * tylko w kalkulatorze, nigdy u dostawcy AI (src/ai/daneZdrowia.ts), statystyki Vercel, kroje Google w grze, klucze w przeglądarce, podstawy słowami).
 * Każde zdanie opisuje to, co robi kod: zmiana w API, w kluczach przeglądarki albo u dostawców = zmiana tutaj.
 * Treść napisana bez powołań na numery przepisów: baza prawa (baza-prawa-pl) nie ma zweryfikowanych
 * wpisów o RODO, zgodach marketingowych ani o obowiązkach przejrzystości AI. Zmiana zgód = nowa ZGODY_WERSJA.
 */
export default function PolitykaPage() {
  return (
    <div className="min-h-screen bg-bg-0 py-8 sm:py-12 px-4 sm:px-6">
      <StronaJsonLd sciezka="/polityka-prywatnosci" />
      <div className="max-w-2xl mx-auto">
        <Link href="/" className="text-[13px] text-accent hover:underline mb-6 inline-block">
          &larr; Wróć do strony głównej
        </Link>

        <h1 className="text-[24px] sm:text-[28px] font-bold text-text-1 mb-2">
          Polityka prywatności
        </h1>
        <p className="text-[13px] text-text-3 mb-8">
          Obowiązuje od 26 grudnia 2026 r. Wersja zgód: {ZGODY_WERSJA}.
        </p>

        <div className="space-y-8 text-[14px] sm:text-[15px] leading-[1.7] text-text-2">

          <Section n="1" title="Najkrócej">
            <ul className="list-disc pl-6 space-y-1">
              <li>Na wezmezadarmo.com nie ma kont ani logowania. Strona nie zapisuje Twojego profilu ani dopasowanych świadczeń.</li>
              <li>Kalkulator, baza świadczeń, wnioski ZUS, dotacje, asystent AI, aktualności, statystyki, blog oraz przegląd KPiR i JPK działają bez podawania danych kontaktowych.</li>
              <li>Odpowiedzi z kalkulatora i pytania do asystenta czyta też model AI Google. Stopnia niepełnosprawności i ciąży z kalkulatora do AI nie wysyłamy. Nie musisz ich podawać (punkt 6).</li>
              <li>E-mail i telefon podajesz tylko przy sprawdzeniu firmy po NIP. Sam e-mail podajesz też w formularzu „Napisz do nas”.</li>
              <li>Każda zgoda na kontakt to osobne pole, domyślnie niezaznaczone. Możesz ją wycofać w każdej chwili.</li>
              <li>Danych nie sprzedajemy. Po Twojej zgodzie Google Analytics może mierzyć skuteczność reklam Google (punkt 9). Innym sieciom reklamowym danych nie przekazujemy.</li>
            </ul>
          </Section>

          <Section n="2" title="Kto odpowiada za dane">
            <P>Administratorem danych jest Mooning Charts Research (marka tuKamil), NIP 7133061369.</P>
            <P>Kontakt w sprawie danych: formularz <a href="#napisz-do-nas" className="text-accent hover:underline">„Napisz do nas”</a> w stopce każdej strony albo <a href="https://tukamil.com/#kontakt" target="_blank" rel="noopener" className="text-accent hover:underline">tukamil.com/#kontakt</a>.</P>
            <P>Polityka dotyczy wezmezadarmo.com i subdomen, które pokazują tę samą stronę. Inne aplikacje tuKamil mają własne zasady.</P>
            <P>Serwis jest prywatny, nie rządowy. Wyniki mają charakter informacyjny i nie są decyzją urzędu.</P>
          </Section>

          <Section n="3" title="Co dzieje się z danymi w poszczególnych funkcjach">
            <TableWrapper>
              <thead>
                <tr><Th>Funkcja</Th><Th>Jakie dane</Th><Th>Po co i jak długo</Th></tr>
              </thead>
              <tbody>
                <Tr><Td>Kalkulator świadczeń (/)</Td><Td>Wiek, płeć, stan cywilny, liczba dzieci i przedziały ich wieku, od wieku 60 lat (mężczyźni od 65) wychowanie co najmniej czworga dzieci, dochód gospodarstwa, zatrudnienie, stopień niepełnosprawności, sytuacja mieszkaniowa, województwo, ciąża w gospodarstwie domowym, studia, ubezpieczenie w KRUS, rejestracja w urzędzie pracy; opcjonalnie NIP</Td><Td>Dopasowanie świadczeń. Serwer liczy wynik, a model AI go sprawdza, bez stopnia niepełnosprawności i ciąży (punkt 6). Odpowiedzi nie zapisujemy, wynik widzisz tylko w otwartej karcie. NIP idzie tylko do publicznych rejestrów CEIDG i Białej Listy VAT, nie do AI. Odpowiedź rejestru serwer pamięta do 24 godzin.</Td></Tr>
                <Tr><Td>Asystent AI (/agent, czat przy wynikach, czat przy wnioskach ZUS)</Td><Td>Treść pytań, skrót adresu IP; w czacie przy wynikach także odpowiedzi z kalkulatora i dopasowane świadczenia, bez stopnia niepełnosprawności i ciąży</Td><Td>Odpowiedź asystenta. Rozmowy nie zapisujemy w bazie. Skrót IP liczy wspólny limit 3 pytań na dobę. Raz w tygodniu kasujemy skróty starsze niż 48 godzin.</Td></Tr>
                <Tr><Td>Wnioski ZUS (/wnioski)</Td><Td>Pola wniosku, w tym PESEL, jeśli wymaga go formularz</Td><Td>Wygenerowanie PDF. Serwer składa plik w pamięci i nic nie zapisuje. Szkic zostaje tylko w tej karcie przeglądarki i znika po jej zamknięciu. Pola wniosku nie trafiają do AI.</Td></Tr>
                <Tr><Td>Wniosek NLnet (/wnioski/nlnet)</Td><Td>Opis projektu: nazwa, strona, organizacja, kraj, zespół, finansowanie</Td><Td>Model AI pisze szkic pól wniosku. Na serwerze nic nie zapisujemy.</Td></Tr>
                <Tr><Td>Przegląd KPiR i JPK_V7</Td><Td>Wgrany plik</Td><Td>Plik czyta tylko Twoja przeglądarka. Nie wysyłamy go na serwer. Odhaczone pozycje i kwoty z porównania form opodatkowania zostają w Twojej przeglądarce (punkt 8).</Td></Tr>
                <Tr><Td id="narzedzia">Sprawdzenie firmy po NIP</Td><Td>E-mail, telefon, opcjonalnie imię, zaznaczone zgody z wersją i datą, skrót adresu IP; po potwierdzeniu adresu NIP firmy</Td><Td>Wysłanie linku potwierdzającego adres, otwarcie wyniku i kontakt w sprawie zgłoszenia oraz w zakresie zaznaczonych zgód. Zgłoszenie trafia do bazy i mailem do administratora. Nie kasujemy go automatycznie: trzymamy je do wycofania zgody albo prośby o usunięcie. Skrót IP chroni przed nadużyciami. NIP idzie tylko do rejestrów CEIDG i Białej Listy VAT. Odpowiedź serwer trzyma w pamięci, żeby przez 24 godziny nie pytać o tę samą firmę drugi raz.</Td></Tr>
                <Tr><Td>„Napisz do nas”</Td><Td>E-mail, treść wiadomości, opcjonalnie imię i firma, zaznaczone zgody z wersją i datą</Td><Td>Odpowiedź na wiadomość. Wiadomość trafia mailem do administratora. Nie kasujemy jej automatycznie, usuniemy ją na Twoją prośbę. W bazie zostaje e-mail i zapis zgód (punkt 4).</Td></Tr>
                <Tr><Td>Centrum Obywatela, NFZ, statystyki</Td><Td>Parametry zapytania, np. miasto, nazwa świadczenia, NIP kontrahenta</Td><Td>Zapytanie do publicznego API instytucji. Nie przekazujemy danych o Tobie.</Td></Tr>
              </tbody>
            </TableWrapper>
            <P>Żeby pilnować limitów, serwer przy formularzach, PDF i zapytaniach do rejestrów trzyma adres IP przez krótki czas w pamięci. Do bazy trafia tylko jego skrót: w liczniku pytań do asystenta i w zgłoszeniu po NIP.</P>
            <P>Dawne konta i newsletter: do 6 listopada 2026 można było założyć konto, a do 7 listopada zapisać się na newsletter. Konta i newsletter wyłączyliśmy, nikt nie może się już zalogować. W bazie zostały dane z tamtego czasu. Mogą to być: e-mail, profil do dopasowania świadczeń (w tym stopień niepełnosprawności i ciąża, czyli dane o zdrowiu), NIP i dane firmy, dane wpisane do wniosków (imię, nazwisko, adres, telefon, PESEL, numer konta), rozmowy z asystentem, ustawienia powiadomień oraz zapis na newsletter z adresem IP. Nie kasujemy ich automatycznie. Usuniemy je na Twoją prośbę. Wypisanie z newslettera działa z linku w wiadomości.</P>
          </Section>

          <Section n="4" title="Zgody na kontakt" id="zgody">
            <P>Formularze, które pytają o e-mail, mają osobne pola zgód. Żadne nie jest zaznaczone z góry:</P>
            <ul className="list-disc pl-6 space-y-1">
              {ZGODY.map(z => (
                <li key={z.id}>{z.tresc}{z.tylkoZTelefonem ? ' Tylko w formularzu, który pyta o telefon.' : ''}</li>
              ))}
            </ul>
            <P>Wymagana jest tylko zgoda na kontakt e-mailem w sprawie zgłoszenia, bo bez niej nie wyślemy linku ani odpowiedzi. Pozostałe zgody są dobrowolne, a brak zgody niczego nie blokuje.</P>
            <P>Przy każdym wysłaniu formularza zapisujemy, które zgody zaznaczono, treść i wersję zgód oraz datę. Tego zapisu nie kasujemy automatycznie, usuniemy go na Twoją prośbę. Zgodę wycofasz przez formularz „Napisz do nas”. Wycofanie nie zmienia tego, co działo się wcześniej na podstawie zgody.</P>
          </Section>

          <Section n="5" title="Kontakt przez asystenta AI" id="ai">
            <P>Jeśli zaznaczysz tę zgodę, tuKamil może napisać do Ciebie albo zadzwonić przez asystenta AI, czyli program, który prowadzi rozmowę w jego imieniu.</P>
            <ul className="list-disc pl-6 space-y-1">
              <li>Na początku każdego takiego kontaktu mówimy, że rozmawiasz z programem AI.</li>
              <li>Asystent korzysta tylko z danych z formularza i nie podejmuje decyzji, które mają dla Ciebie skutki prawne.</li>
              <li>W każdej chwili możesz poprosić o rozmowę z człowiekiem albo wycofać zgodę.</li>
              <li>Telefonicznie asystent dzwoni tylko wtedy, gdy zaznaczysz też zgodę na kontakt telefoniczny.</li>
            </ul>
          </Section>

          <Section n="6" title="Sztuczna inteligencja na stronie" id="ai-na-stronie">
            <P>Asystent, sprawdzanie wyników kalkulatora i szkic wniosku NLnet korzystają z modeli Google Gemini 2.5 Flash i Gemini 2.5 Flash Lite przez pośrednika: Vercel AI Gateway albo OpenRouter.</P>
            <ul className="list-disc pl-6 space-y-1">
              <li>Po ostatnim pytaniu kalkulatora model dostaje Twoje odpowiedzi: wiek, płeć, stan cywilny, liczbę dzieci i przedziały ich wieku, dochód, zatrudnienie, sytuację mieszkaniową, województwo oraz to, czy i od kiedy masz firmę, a przy świadczeniach, których to dotyczy, także studia, emeryturę, KRUS, rejestrację w urzędzie pracy i wychowanie co najmniej czworga dzieci. Dostaje też listę dopasowanych świadczeń, ale bez tych, które zależą od stopnia niepełnosprawności albo ciąży. Nie dostaje odpowiedzi o niepełnosprawności i ciąży ani imienia, nazwiska, NIP, adresu, telefonu ani e-maila.</li>
              <li>W czacie przy wynikach z pytaniem idą do modelu Twoje odpowiedzi z kalkulatora, także o wieku dzieci, wychowaniu co najmniej czworga dzieci, studiach, emeryturze, KRUS, rejestracji w urzędzie pracy i o tym, od kiedy masz firmę, oraz lista dopasowanych świadczeń. Także tu bez stopnia niepełnosprawności, ciąży i świadczeń, które od nich zależą.</li>
              <li>Gdy w wynikach otworzysz świadczenie zależne od niepełnosprawności albo ciąży, asystent się o tym nie dowie. Przy takim świadczeniu nie ma przycisku „Zapytaj AI”, a gotowe pytania w czacie nie zawierają jego nazwy.</li>
              <li>Treść pytania idzie do modelu tak, jak ją wpiszesz, także to, co sam napiszesz o zdrowiu. Nie wpisuj PESEL, nazwisk, adresów ani danych kontaktowych.</li>
              <li>Pytanie wpisane na stronie głównej przechodzi do asystenta w adresie strony (/agent?q=…), więc może znaleźć się w logach hostingu i w statystykach odwiedzin. Pytanie o zdrowie wpisz od razu na stronie /agent.</li>
            </ul>
            <P><strong id="dane-o-zdrowiu">Dane o zdrowiu.</strong> Stopień niepełnosprawności i ciąża to dane o zdrowiu, czyli dane szczególnie chronione. Pytamy o nie w kalkulatorze, bo od nich zależy część świadczeń. Służą tylko do dopasowania świadczeń na serwerze strony, nie wysyłamy ich do modelu AI. Przetwarzamy je tylko za Twoją wyraźną zgodą: dajesz ją, gdy pod informacją przy pytaniu podajesz stopień albo wybierasz „Tak”. Kalkulator nie ma przycisku „Pomiń”: jeśli nie chcesz podawać tych danych, wybierz „Nie”. Wynik nie pokaże wtedy świadczeń, które od nich zależą. Odpowiedzi nie zapisujemy, a z przeglądarki znikają po zamknięciu karty.</P>
            <P>Wynik kalkulatora ma charakter informacyjny. Nie podejmujemy automatycznie decyzji, które mają dla Ciebie skutki prawne. Odpowiedzi są oznaczone jako odpowiedzi asystenta AI. AI może się pomylić, więc ważne rzeczy sprawdź w urzędzie albo w źródle podanym przy świadczeniu.</P>
          </Section>

          <Section n="7" title="Komu powierzamy dane">
            <TableWrapper>
              <thead>
                <tr><Th>Firma</Th><Th>Do czego</Th></tr>
              </thead>
              <tbody>
                <Tr><Td>Vercel Inc.</Td><Td>Hosting strony i serwer, który liczy wynik kalkulatora, logi techniczne (adres IP, przeglądarka, adres strony), pośrednik AI Gateway, statystyki odwiedzin i szybkości strony (punkt 8)</Td></Tr>
                <Tr><Td>Supabase Pte. Ltd. (Singapur, serwery bazy w UE)</Td><Td>Baza: zgłoszenia ze sprawdzenia po NIP, zapis zgód, licznik pytań do asystenta, dane dawnych kont i newslettera</Td></Tr>
                <Tr><Td>Resend Inc.</Td><Td>Wysyłka maila z linkiem potwierdzającym i wiadomości do administratora. Wiadomość do administratora idzie przez nasz drugi serwis, cyfrowypomocnik.com, który przekazuje ją dalej i nie zapisuje jej treści</Td></Tr>
                <Tr><Td>Google (modele Gemini), OpenRouter Inc.</Td><Td>Odpowiedzi modelu AI: odpowiedzi z kalkulatora bez stopnia niepełnosprawności i ciąży oraz treść pytań (punkt 6). OpenRouter tylko wtedy, gdy zastępuje Vercel AI Gateway</Td></Tr>
                <Tr><Td>Google Ireland Ltd.</Td><Td>Statystyki Google Analytics, tylko po Twojej zgodzie w pasku cookies. Kroje pisma w grze, po kliknięciu „Zagraj” (punkt 9)</Td></Tr>
              </tbody>
            </TableWrapper>
            <P>Część tych firm ma siedzibę w USA, a Supabase w Singapurze. Przekazanie danych poza Europejski Obszar Gospodarczy opiera się na decyzji Komisji Europejskiej o EU-US Data Privacy Framework albo na standardowych klauzulach umownych zatwierdzonych przez Komisję.</P>
          </Section>

          <Section n="8" title="Ciasteczka i pamięć przeglądarki">
            <TableWrapper>
              <thead>
                <tr><Th>Nazwa</Th><Th>Po co</Th><Th>Jak długo</Th></tr>
              </thead>
              <tbody>
                <Tr><Td><code className="text-[12px]">wzd_nip_potwierdzony</code> (cookie)</Td><Td>Pamięta, że potwierdziłeś adres przy sprawdzeniu po NIP. Zawiera numer zgłoszenia, bez e-maila</Td><Td>30 dni</Td></Tr>
                <Tr><Td><code className="text-[12px]">zgoda-cookies-v1</code>, <code className="text-[12px]">zgoda-cookies-v1-czas</code></Td><Td>Twoja decyzja w pasku zgody i jej data</Td><Td>Po 12 miesiącach pytamy ponownie</Td></Tr>
                <Tr><Td><code className="text-[12px]">_ga</code>, <code className="text-[12px]">_ga_&lt;ID&gt;</code> (cookies)</Td><Td>Statystyki Google Analytics, tylko po zgodzie</Td><Td>Do 2 lat</Td></Tr>
                <Tr><Td><code className="text-[12px]">wezmezadarmo-motyw</code>, <code className="text-[12px]">wzd_air_city</code></Td><Td>Jasny albo ciemny wygląd, miasto w widżecie powietrza</Td><Td>Do usunięcia w przeglądarce</Td></Tr>
                <Tr><Td><code className="text-[12px]">wzd_nfz_recent_*</code></Td><Td>5 ostatnich wyszukiwań NFZ. Mogą mówić o zdrowiu, więc na wspólnym komputerze wyczyść je w przeglądarce</Td><Td>Do usunięcia w przeglądarce</Td></Tr>
                <Tr><Td><code className="text-[12px]">wzd_chat_fallback_dismissed_v1</code></Td><Td>Pamięta, że zamknięto podpowiedź w czacie</Td><Td>24 godziny</Td></Tr>
                <Tr><Td><code className="text-[12px]">kpir-spr:*</code></Td><Td>Odhaczone pozycje w przeglądzie KPiR: numer, data i kwota wpisu</Td><Td>Do usunięcia w przeglądarce</Td></Tr>
                <Tr><Td><code className="text-[12px]">kpir-forma</code> (pamięć karty)</Td><Td>Kwoty wpisane w porównaniu form opodatkowania</Td><Td>Do zamknięcia karty</Td></Tr>
                <Tr><Td><code className="text-[12px]">wnioski_*</code> (pamięć karty)</Td><Td>Szkic wniosku</Td><Td>Do zamknięcia karty</Td></Tr>
              </tbody>
            </TableWrapper>
            <P>Wpisy bez dopisku są w pamięci przeglądarki (localStorage), to nie są cookies.</P>
            <P>Vercel Web Analytics i Speed Insights działają przy każdej wizycie, bez cookies i niezależnie od paska zgody. Zapisują adres strony, stronę, z której przychodzisz, przybliżoną lokalizację (kraj, region, miasto), rodzaj urządzenia, system, przeglądarkę i szybkość wczytywania. Vercel rozpoznaje wizytę po skrócie z danych połączenia, który zmienia się co 24 godziny, i nie zapisuje przy niej adresu IP. Liczymy też trzy zdarzenia: start kalkulatora, koniec kalkulatora (liczba dopasowanych świadczeń, bez tych zależnych od niepełnosprawności i ciąży) i sprawdzenie NIP (liczba dopasowanych programów i kodów PKD), bez Twoich odpowiedzi i bez numeru NIP.</P>
            <P>Cookies Google Analytics są domyślnie wyłączone i zapisują się dopiero po kliknięciu „Akceptuję” w pasku zgody. Po zgodzie Google Analytics może też mierzyć skuteczność reklam Google. Innych sieci reklamowych, pikseli reklamowych ani śledzenia między stronami nie używamy. Szczegóły w punkcie 9.</P>
          </Section>

          <Section n="9" title="Google Analytics" id="google-analytics">
            <P>Korzystamy z Google Analytics 4. Dostawca: Google Ireland Ltd, Gordon House, Barrow Street, Dublin 4, Irlandia.</P>
            <ul className="list-disc pl-6 space-y-1">
              <li>Cel: statystyki odwiedzin i mierzenie skuteczności reklam Google.</li>
              <li>Podstawą jest Twoja zgoda. Bez zgody tag Google w ogóle się nie wczytuje: strona nie zapisuje cookies Google i nie wysyła danych o wizycie do Google Analytics (Consent Mode v2, tryb podstawowy).</li>
              <li>Dane mogą trafić do USA, do Google LLC. Google LLC ma certyfikat EU-US Data Privacy Framework, a przekazanie opiera się na decyzji Komisji Europejskiej o odpowiednim stopniu ochrony.</li>
              <li>Google Analytics przechowuje dane do 14 miesięcy. Cookies <code className="text-[12px]">_ga</code> i <code className="text-[12px]">_ga_&lt;ID&gt;</code> żyją do 2 lat.</li>
              <li>Zgodę wycofasz w każdej chwili linkiem „Ustawienia cookies” w stopce. Wycofanie nie zmienia tego, co działo się wcześniej na podstawie zgody.</li>
              <li>Po zgodzie Google dostaje też zdarzenia ze strony, np. świadczenie i województwo wyszukane w kolejkach NFZ. Takie hasło może mówić o zdrowiu. Jeśli tego nie chcesz, wybierz „Odrzucam” w pasku zgody.</li>
            </ul>
            <P>Osobno działa gra na stronie głównej. Gdy klikniesz „Zagraj”, przeglądarka pobiera kroje pisma z serwerów Google (fonts.googleapis.com i fonts.gstatic.com), więc Google dostaje Twój adres IP i dane przeglądarki. Dzieje się to niezależnie od paska zgody. Bez kliknięcia „Zagraj” gra się nie wczytuje. Gra nie zapisuje wyników i nie wysyła ich do nas.</P>
          </Section>

          <Section n="10" title="Na jakiej podstawie" id="podstawy">
            <ul className="list-disc pl-6 space-y-1">
              <li>Kalkulator, wnioski, asystent, narzędzia i odpowiedź na wiadomość: robimy to, o co prosisz, czyli wykonujemy usługę opisaną w <Link href="/regulamin" className="text-accent hover:underline">regulaminie</Link>.</li>
              <li>Stopień niepełnosprawności i ciąża: Twoja wyraźna zgoda. Wycofujesz ją, zamykając kartę, bo odpowiedzi nie zapisujemy.</li>
              <li>Kontakt e-mailem, telefonem i przez asystenta AI: Twoja zgoda z formularza (punkt 4).</li>
              <li>Google Analytics: Twoja zgoda w pasku cookies.</li>
              <li>Logi, limity, skrót IP, statystyki Vercel, kroje pisma w grze i zapis zgód: nasz prawnie uzasadniony interes, czyli bezpieczeństwo strony, ochrona przed nadużyciami, wiedza o tym, co działa, i dowód udzielenia zgody.</li>
              <li>Dane dawnych kont i newslettera: umowa o konto albo zgoda na newsletter z czasu, gdy działały.</li>
            </ul>
            <P>Podanie danych jest dobrowolne. Bez odpowiedzi w kalkulatorze nie policzymy wyniku, a bez e-maila nie odpiszemy.</P>
          </Section>

          <Section n="11" title="Twoje prawa">
            <P>Możesz poprosić o dostęp do swoich danych, ich poprawienie, usunięcie, ograniczenie przetwarzania i przeniesienie. Możesz sprzeciwić się przetwarzaniu i w każdej chwili wycofać zgodę. Napisz przez formularz „Napisz do nas”, odpowiemy w ciągu 30 dni.</P>
            <P>Masz też prawo złożyć skargę do Prezesa Urzędu Ochrony Danych Osobowych, ul. Stawki 2, 00-193 Warszawa: <a href="https://uodo.gov.pl/" target="_blank" rel="noopener noreferrer" className="text-accent hover:underline">uodo.gov.pl</a>.</P>
          </Section>

          <Section n="12" title="Zmiany">
            <P>26 grudnia 2026 opisaliśmy dokładniej to, co strona już robiła: dane wysyłane do modelu AI, dane o zdrowiu, statystyki Vercel, kroje pisma w grze, dane w przeglądarce i dawne konta. Tego samego dnia przestaliśmy wysyłać do modelu AI stopień niepełnosprawności i ciążę z kalkulatora. Treść zgód się nie zmieniła.</P>
            <P>Od 26 grudnia 2026 kalkulator pyta rodziców o wiek dzieci, a kobiety od 60 i mężczyzn od 65 lat o wychowanie co najmniej czworga dzieci. Od tych odpowiedzi zależą kolejne świadczenia.</P>
            <P>Gdy zmienimy treść zgód, podniesiemy ich wersję i datę na górze tej strony. Zgody zebrane wcześniej zapisujemy z wersją, którą widziałeś.</P>
          </Section>

        </div>

        <div className="mt-12 pt-4 border-t border-border text-[12px] text-text-3">
          <Link href="/regulamin" className="text-accent hover:underline">
            Regulamin
          </Link>
          <span className="mx-2">|</span>
          <Link href="/" className="text-accent hover:underline">
            Strona główna
          </Link>
        </div>
      </div>
    </div>
  );
}

function Section({ n, title, id, children }: { n: string; title: string; id?: string; children: React.ReactNode }) {
  return (
    <div id={id} style={id ? { scrollMarginTop: 80 } : undefined}>
      <h2 className="text-[16px] sm:text-[18px] font-bold text-text-1 mb-3">
        {n}. {title}
      </h2>
      <div className="space-y-3">{children}</div>
    </div>
  );
}

function P({ children, className }: { children: React.ReactNode; className?: string }) {
  return <p className={className}>{children}</p>;
}

function TableWrapper({ children }: { children: React.ReactNode }) {
  return (
    <div className="overflow-x-auto mt-3 mb-2">
      <table className="w-full text-[13px] border-collapse">
        {children}
      </table>
    </div>
  );
}

function Th({ children }: { children: React.ReactNode }) {
  return (
    <th className="text-left py-2 px-3 text-text-3 font-semibold border-b border-border bg-surface text-[12px] uppercase tracking-wide">
      {children}
    </th>
  );
}

function Tr({ children }: { children: React.ReactNode }) {
  return <tr className="border-b border-border">{children}</tr>;
}

function Td({ children, id }: { children: React.ReactNode; id?: string }) {
  return <td id={id} className="py-2 px-3 align-top text-text-2">{children}</td>;
}
