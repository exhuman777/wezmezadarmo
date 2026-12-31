/**
 * POST /api/form-chat
 * Streaming AI chat assistant for ZUS form wizards.
 * Context-aware: knows which form the user is filling.
 * Uses the wniosek agent from the unified agent registry.
 */

import { NextRequest } from 'next/server';
import { chatStream, aiSkonfigurowane } from '@/ai/openrouter';
import { buildFormChatPrompt } from '@/agents/registry';
import { CORS_HEADERS, optionsResponse } from '@/lib/apiAuth';
import { checkRateLimitDurable } from '@/lib/rateLimit';
import { oczyscWiadomosci } from '@/lib/ai/wiadomosci';

export async function OPTIONS() {
  return optionsResponse();
}

/**
 * Per-form knowledge injected as runtime context.
 * The wniosek agent provides persona, rules, boundaries.
 * This dict provides form-specific details.
 */
const FORM_KNOWLEDGE: Record<string, string> = {
  'zus-zas53': `Formularz ZAS-53: Wniosek o wypłatę zasiłku chorobowego.
Kto składa ZAS-53: osoba prowadząca działalność, osoba z nią współpracująca, duchowny, marynarz oraz osoba chora po ustaniu ubezpieczenia. Pracownik w czasie zatrudnienia nie składa ZAS-53: pracodawca przekazuje do ZUS druk Z-3, a za zleceniobiorcę płatnik składa Z-3a.
Podstawowe dokumenty: zaświadczenie lekarskie e-ZLA (wystawione elektronicznie przez lekarza), PESEL, dane płatnika składek (NIP, REGON).
Termin złożenia: do 6 miesięcy od ostatniego dnia okresu, za który przysługuje zasiłek. Potem roszczenie się przedawnia.
Wysokość zasiłku: zazwyczaj 80% podstawy wymiaru (średni przychód z 12 miesięcy po odjęciu składek społecznych). 100% przy wypadku przy pracy, wypadku w drodze do pracy lub z pracy, chorobie zawodowej, w ciąży i dla dawców komórek, tkanek i narządów. Pobyt w szpitalu nie zmienia stawki.
Okres zasiłku: do 182 dni, do 270 dni przy gruźlicy lub w ciąży. Po ustaniu ubezpieczenia zwykle do 91 dni. Od 1 stycznia 2027 r. okres jest jeden, niezależnie od liczby tytułów ubezpieczenia chorobowego.
Identyfikator płatnika: NIP, a jeśli płatnik go nie ma, REGON, a jeśli nie ma także REGON, PESEL.
Numer konta: można podać, jeśli chcesz otrzymać wypłatę bezpośrednio na konto (opcjonalne).
Gdzie złożyć: w ZUS, na papierze albo przez eZUS.`,

  'zus-z15': `Formularz Z-15: Wniosek o zasiłek opiekuńczy. Obowiązuje od 24 października 2026 r. i zastąpił dwa druki: Z-15a (dziecko) i Z-15b (inny członek rodziny).
Komu przysługuje na dziecko: osobie ubezpieczonej chorobowo, która opiekuje się chorym dzieckiem do 14 lat (lub niepełnosprawnym do 18 lat) albo zdrowym dzieckiem do 8 lat, jeśli nagle zamknięto żłobek, klub dziecięcy, przedszkole lub szkołę, zachorowała niania z umową uaktywniającą albo dzienny opiekun, albo rodzic, który stale opiekuje się dzieckiem, rodzi, choruje lub jest w szpitalu.
Komu przysługuje na innego członka rodziny: na chorego małżonka, rodziców, rodzica dziecka, ojczyma, macochę, teściów, dziadków, wnuki, rodzeństwo i dzieci powyżej 14 lat. Warunek: wspólne gospodarstwo domowe w czasie opieki.
Dokumenty: przy chorobie e-ZLA od lekarza. Przy zamknięciu placówki wystarczy własne oświadczenie, e-ZLA nie jest potrzebne.
Limit dni w roku kalendarzowym: 60 dni na zdrowe dzieci do 8 lat i chore do 14 lat, 30 dni na chore dziecko niepełnosprawne od 14 do 18 lat, 14 dni na inne chore dziecko powyżej 14 lat i na dorosłego członka rodziny. Razem najwyżej 60 dni, wspólnie dla wszystkich uprawnionych i wszystkich osób pod opieką.
Wysokość zasiłku: 80% podstawy wymiaru.
Druk nie pyta już, czy drugi rodzic pracuje i czy wnioskodawca pracuje zmianowo. Zamiast tego oświadczasz, czy jest domownik, który może zapewnić opiekę.
Kto wypłaca i gdzie złożyć: pracodawca, który zgłasza do ubezpieczenia chorobowego powyżej 20 osób (wniosek do niego), a w pozostałych przypadkach ZUS (wniosek do ZUS na papierze albo przez eZUS). Wniosek złożony u pracodawcy, który nie wypłaca zasiłku, trafia do ZUS w ciągu 7 dni.
Termin: roszczenie przedawnia się po 6 miesiącach od ostatniego dnia okresu, za który przysługuje zasiłek.
Na tej stronie: kreator zbiera dane i robi kartę PDF do przepisania na druk Z-15 albo do wniosku w eZUS.`,

  'zus-pel': `Formularz PEL: Pełnomocnictwo ogólne do spraw ZUS.
Do czego służy: upoważnienie innej osoby do reprezentowania Cię w sprawach ZUS (np. mąż, żona, księgowa, adwokat).
Kto udziela: osoba fizyczna we własnym imieniu lub reprezentant firmy.
Zakres pełnomocnictwa: wszystkie sprawy w ZUS, tylko PIT-y, konkretna czynność albo sprawy przez eZUS. PEL nie obejmuje kontroli: do niej służy druk PEL-K.
Pełnomocnik: musi mieć pełną zdolność do czynności prawnych. Może być dowolna osoba, nie musi być prawnikiem.
Gdzie złożyć: w dowolnej jednostce ZUS. Można też przez eZUS z profilem zaufanym.
Odwołanie: pełnomocnictwo można odwołać w dowolnym czasie, służy do tego druk PEL-O.
Podpis: formularz musi być podpisany własnoręcznie przez mocodawcę.`,

  'zus-emp': `Formularz EMP: Wniosek o emeryturę. Druk ERPO służy do czegoś innego: do ponownego obliczenia już przyznanej emerytury lub renty.
Wiek emerytalny: mężczyźni 65 lat, kobiety 60 lat.
Gdzie złożyć: do ZUS przez eZUS, pocztą lub osobiście w dowolnej placówce.
Kiedy złożyć: najwcześniej 30 dni przed osiągnięciem wieku lub planowanym przejściem na emeryturę. Emerytura przysługuje od miesiąca złożenia wniosku, nie wstecz. Umowę o pracę trzeba rozwiązać, zanim ZUS zacznie wypłacać świadczenie.
Podstawowe dokumenty: dowód osobisty/paszport, druk ERP-6 z okresami pracy i ubezpieczenia, a za lata sprzed 1999 r. świadectwa pracy, zaświadczenia o zarobkach ERP-7 (dawniej Rp-7) lub legitymacja ubezpieczeniowa z wpisami.
OFE: przez 10 lat przed wiekiem emerytalnym środki z OFE przechodzą do ZUS, który wypłaca jedną, dożywotnią emeryturę.
Emerytury częściowej ZUS nie przyznaje od 1 października 2017 r. Emerytura pomostowa ma osobny wniosek EPOM.
Staż pracy: nie ma minimalnego stażu, wystarczy wiek i choćby jeden dzień ubezpieczenia. Staż 20 lat (kobieta) lub 25 lat (mężczyzna) daje gwarancję najniższej emerytury: 1978,49 zł brutto od marca 2026 r.`,

  'zus-ersu': `Formularz ERU/ERSU: Wniosek Mama 4+ (lub Tata 4+).
Świadczenie Mama 4+: przysługuje matce, która urodziła i wychowała albo wychowała co najmniej 4 dzieci (w szczególnych przypadkach ojcu, który je wychował).
Wysokość: kwota najniższej emerytury, od 1 marca 2026 r. 1978,49 zł brutto. Kto ma niższą emeryturę lub rentę, dostaje dopełnienie do tej kwoty.
Warunki: osiągnięcie wieku emerytalnego (60 lat kobieta, 65 lat mężczyzna), brak własnych środków utrzymania lub emerytura/renta niższa niż minimum.
Tata 4+: ojciec może ubiegać się jeżeli matka zmarła, porzuciła dzieci lub długotrwale zaprzestała ich wychowywania.
Gdzie złożyć: do ZUS przez eZUS, pocztą lub osobiście.
ERU to formularz oświadczenia o sytuacji rodzinnej składany razem z wnioskiem ERSU.`,

  'zus-z3': `Formularz Z-3: Zaświadczenie płatnika składek.
Do czego służy: pracodawca (płatnik składek) wystawia to zaświadczenie na potrzeby ZUS gdy pracownik ubiega się o zasiłek chorobowy.
Kto wystawia i składa w ZUS: pracodawca (płatnik składek), NIE pracownik. W czasie zatrudnienia Z-3 jest wnioskiem o zasiłek pracownika.
Co zawiera: dane pracodawcy, wynagrodzenie pracownika z ostatnich 12 miesięcy, informacje o ubezpieczeniu.
Kiedy potrzebne: gdy pracownik jest ubezpieczony u pracodawcy a zasiłek wypłaca ZUS (pracodawca zgłasza do ubezpieczenia chorobowego do 20 osób).
Termin: gdy zasiłek wypłaca ZUS, pracodawca przekazuje dokumenty do ZUS najpóźniej w ciągu 7 dni od ich otrzymania.`,
};

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export async function POST(request: NextRequest) {
  if (!(await aiSkonfigurowane())) {
    return new Response(JSON.stringify({ error: 'Brak klucza API' }), {
      status: 503,
      headers: { 'Content-Type': 'application/json', ...CORS_HEADERS },
    });
  }

  // Rate limiting -- shared IP pool
  const forwarded = request.headers.get('x-forwarded-for');
  const ip = forwarded?.split(',')[0]?.trim() ?? request.headers.get('x-real-ip') ?? 'unknown';
  const { allowed } = await checkRateLimitDurable(ip);
  if (!allowed) {
    return new Response(
      JSON.stringify({
        error: 'limit',
        message: 'Osiągnąłeś dzienny limit pytań. Limit resetuje się po 24 godzinach.',
      }),
      { status: 429, headers: { 'Content-Type': 'application/json', ...CORS_HEADERS } },
    );
  }

  let body: { formType?: string; messages?: ChatMessage[] } | null;
  try {
    body = await request.json();
  } catch {
    return new Response(JSON.stringify({ error: 'Invalid JSON' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json', ...CORS_HEADERS },
    });
  }

  const formType = body?.formType;
  const messages = oczyscWiadomosci(body?.messages);
  if (!formType || !Array.isArray(messages) || messages.length === 0) {
    return new Response(JSON.stringify({ error: 'Missing formType or messages' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json', ...CORS_HEADERS },
    });
  }

  const knowledge = FORM_KNOWLEDGE[formType] ?? `Pomagasz użytkownikowi wypełnić formularz ZUS. Odpowiadaj po polsku, zwięźle i praktycznie.`;
  const systemPrompt = buildFormChatPrompt(knowledge);

  try {
    const stream = await chatStream([
      { role: 'system', content: systemPrompt },
      ...messages,
    ], 'lite');

    const encoder = new TextEncoder();
    const readable = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of stream) {
            const content = chunk.choices[0]?.delta?.content ?? '';
            if (content) {
              controller.enqueue(encoder.encode(content));
            }
          }
        } finally {
          controller.close();
        }
      },
    });

    return new Response(readable, {
      status: 200,
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Transfer-Encoding': 'chunked',
        ...CORS_HEADERS,
      },
    });
  } catch (err) {
    console.error('[form-chat] error:', err);
    return new Response(JSON.stringify({ error: 'AI error' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json', ...CORS_HEADERS },
    });
  }
}
