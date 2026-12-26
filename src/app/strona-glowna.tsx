'use client';

import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { IntakeForm } from '@/components/IntakeForm';
import { ChatWindow, ChatMessage } from '@/components/ChatWindow';
import { MatchResult, UserProfile } from '@/engine/types';
import { getAllBenefits } from '@/engine/benefits';
import { matchBenefits } from '@/engine/matcher';
import { profilDlaAi, swiadczenieZdrowotne, wynikiDlaAi } from '@/ai/daneZdrowia';
import { Licznik, Rotator } from '@/components/Ruch';
import { ScenaPikselowa } from '@/components/ScenaPikselowa';
import { CeidgBusinessData } from '@/lib/ceidg';
import { track } from '@/lib/analytics';

type Phase = 'landing' | 'questions' | 'loading' | 'chat';

/** Kolory dioramy w hero: papier, tusz, rdza i zieleń strony; niebo jak --tkp-noc w globals.css. */
const PALETA_SCENY = { tlo: '#f6f0e4', papier: '#fffdf8', tusz: '#2b2420', szary: '#6f655b', linia: '#d9cbb2', akcent: '#c4483a', akcent2: '#34507a', ok: '#2f7d5a', zle: '#b3261e', noc: '#141a30' };

/** „Więcej na stronie”: adres, nazwa, jedno zdanie. */
const LINKI_GLOWNEJ: [string, string, string][] = [
  ['/swiadczenia', 'Baza świadczeń', 'Kwoty, warunki i źródła.'],
  ['/wnioski', 'Wnioski ZUS z pomocą AI', 'Wypełnisz i pobierzesz PDF.'],
  ['/dla-firm', 'Dla firm i JDG', 'Dotacje, ulgi i automatyzacje.'],
  ['/dotacje', 'Dotacje dla firm', 'Wyszukiwarka programów bez konta.'],
  ['/blog/najwieksze-dotacje-dla-firm-2026', '10 największych dotacji dla firm', 'Nabory z listopada 2026 według budżetu.'],
  ['/centrum-obywatela', 'Centrum Obywatela', 'NFZ, NBP, GIOŚ, GUS i inne, bez logowania.'],
  ['/aktualnosci', 'Aktualności', 'Zmiany w prawie i nowe nabory.'],
];

const CATEGORY_LABELS: Record<string, string> = {
  PRACA: 'Praca', ZUS: 'ZUS', ZDROWIE: 'Zdrowie', RODZINA: 'Rodzina',
  SENIOR: 'Seniorzy', PODATKI: 'Ulgi podatkowe', POMOC_SPOLECZNA: 'Pomoc społeczna',
  EDUKACJA: 'Edukacja', BIZNES: 'Przedsiębiorcy', EKOLOGIA: 'Ekologia',
  NIEPELNOSPRAWNOSC: 'Niepełnosprawność', MIESZKANIE: 'Mieszkanie', ENERGIA: 'Energia',
};

// Liczone na żywo z bazy świadczeń, żeby nigdy nie rozjechały się z danymi.
const CATEGORIES = (() => {
  const counts = new Map<string, number>();
  for (const b of getAllBenefits()) counts.set(b.kategoria, (counts.get(b.kategoria) ?? 0) + 1);
  return Array.from(counts.entries())
    .map(([id, count]) => ({ id: id.toLowerCase(), label: CATEGORY_LABELS[id] ?? id, count }))
    .sort((a, b) => b.count - a.count);
})();

interface QualifyingQuestion {
  id: string;
  question: string;
  /** Krótka informacja pod pytaniem, np. przy danych o zdrowiu (opis: /polityka-prywatnosci#ai-na-stronie). */
  uwaga?: string;
  options: { label: string; value: string }[];
  profileKey: keyof UserProfile;
}

const QUESTIONS: QualifyingQuestion[] = [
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
      { label: '3 lub więcej', value: '3' },
    ],
    profileKey: 'liczbaDzieci',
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

/* ---- TopBar removed: SiteNav is in root layout ---- */

/* ---- Icons ---- */
const IconArrowLeft = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    <path d="M19 12H5M11 6l-6 6 6 6"/>
  </svg>
);
const SESSION_KEY = 'wzd_session_v1';
const SESSION_TTL = 7 * 24 * 60 * 60 * 1000;

/** Profil z odpowiedzi do tej pory; brakujące pola dostają te same wartości domyślne co w pełnym sprawdzeniu. */
function pelnyProfil(p: Partial<UserProfile>): UserProfile {
  return {
    wiek: p.wiek ?? 30,
    plec: p.plec ?? 'K',
    stanCywilny: p.stanCywilny ?? 'wolny',
    liczbaDzieci: p.liczbaDzieci ?? 0,
    // pytanie dotyczy dzieci poniżej 18 lat, wieku nie znamy: 17 lat liczy je tylko do świadczeń „do 18 lat” (np. 800+), bez zawyżania
    wiekDzieci: Array.from({ length: p.liczbaDzieci ?? 0 }, () => 17),
    dochodMiesiecznie: p.dochodMiesiecznie ?? 5000,
    dochodNaOsobe: p.dochodNaOsobe ?? 5000,
    zatrudnienie: p.zatrudnienie ?? 'umowa_o_prace',
    niepelnosprawnosc: p.niepelnosprawnosc ?? 'brak',
    wlasnosc: p.wlasnosc ?? 'mieszkanie',
    wojewodztwo: p.wojewodztwo ?? 'inne',
    prowadzDzialalnosc: p.prowadzDzialalnosc ?? false,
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

/** „Pasuje już 1 świadczenie”, „Pasują już 3 świadczenia”, „Pasuje już 12 świadczeń”. */
function odmiana(n: number): { czasownik: string; rzeczownik: string } {
  if (n === 1) return { czasownik: 'Pasuje', rzeczownik: 'świadczenie' };
  const d = n % 10, s = n % 100;
  if (d >= 2 && d <= 4 && (s < 12 || s > 14)) return { czasownik: 'Pasują', rzeczownik: 'świadczenia' };
  return { czasownik: 'Pasuje', rzeczownik: 'świadczeń' };
}

interface HomeProps {
  /** Liczby do licznika na górze: z bazy świadczeń i bazy programów (src/app/page.tsx). */
  liczbaSwiadczen: number;
  liczbaProgramow: number;
  /** Nazwy świadczeń do rotatora „Należy Ci się: …”. */
  rotator: string[];
}

export default function Home({ liczbaSwiadczen, liczbaProgramow, rotator }: HomeProps) {
  const router = useRouter();
  const [heroQuery, setHeroQuery] = useState('');
  const [phase, setPhase] = useState<Phase>('landing');
  // Gra ładuje się dopiero po kliknięciu, żeby nie spowalniać pierwszego wyświetlenia strony.
  const [graWlaczona, setGraWlaczona] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [profile, setProfile] = useState<Partial<UserProfile>>({});
  const [questionIndex, setQuestionIndex] = useState(0);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [results, setResults] = useState<MatchResult[]>([]);
  const [isStreaming, setIsStreaming] = useState(false);
  const [guideBenefitId, setGuideBenefitId] = useState<string | null>(null);

  // Kalkulator na żywo: ile świadczeń pasuje do odpowiedzi do tej pory (ten sam silnik co /api/verify, bez weryfikacji AI).
  const pasujeTeraz = useMemo(
    () => (phase === 'questions' && profile.wiek ? matchBenefits(pelnyProfil(profile)).length : null),
    [phase, profile],
  );

  // Loading progress for ring animation
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [copyDone, setCopyDone] = useState(false);
  const [loadingCatIdx, setLoadingCatIdx] = useState(0);

  // Nic nie zapisujemy (od 6.11.2026): profil i wyniki żyją tylko w tej karcie. Stara sesja z localStorage jest usuwana.
  useEffect(() => {
    try { localStorage.removeItem(SESSION_KEY); } catch { /* brak dostępu do pamięci */ }
  }, []);

  function handleClearHistory() {
    if (typeof window !== 'undefined') {
      localStorage.removeItem(SESSION_KEY);
    }
    setMessages([]);
    setResults([]);
    setProfile({});
    setPhase('landing');
  }

  // Animated progress for loading ring (throttled to integer pct changes to avoid 60fps re-renders)
  useEffect(() => {
    if (phase !== 'loading') return;
    let raf: number;
    let lastPct = -1;
    const t0 = performance.now();
    const total = 4200;
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / total);
      const pct = Math.round(p * 100);
      if (pct !== lastPct) {
        lastPct = pct;
        setLoadingProgress(p);
      }
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [phase]);

  // Rotate category index for loading
  useEffect(() => {
    if (phase !== 'loading') return;
    const id = setInterval(() => setLoadingCatIdx(i => (i + 1) % CATEGORIES.length), 380);
    return () => clearInterval(id);
  }, [phase]);

  async function handleIntakeSubmit(data: { wiek: number; plec: 'K' | 'M'; nip?: string }) {
    track.formSubmitted(Boolean(data.nip));
    setProfile((prev) => ({ ...prev, wiek: data.wiek, plec: data.plec }));

    if (data.nip) {
      setIsLoading(true);
      try {
        const res = await fetch('/api/ceidg', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ nip: data.nip }),
        });
        track.ceidgLookup(res.ok);
        if (res.ok) {
          // CEIDG response is enriched with Biała Lista VAT status server-side
          const ceidg: CeidgBusinessData & { vat?: { status: string | null; registeredAt: string | null; removedAt: string | null } | null } = await res.json();
          setProfile((prev) => ({
            ...prev,
            prowadzDzialalnosc: ceidg.aktywna,
            dataDzialalnosci: ceidg.dataRejestracji ?? undefined,
            pkd: ceidg.pkd,
            statusVat: ceidg.vat?.status ?? undefined,
            nazwaFirmy: ceidg.nazwa ?? undefined,
          }));
        }
      } catch {
        track.ceidgLookup(false);
        // CEIDG lookup failed, continue without business data
      }
      setIsLoading(false);
    }

    setPhase('questions');
    window.scrollTo(0, 0);
    // Vercel Analytics - quiz started
    try {
      const { track } = await import('@/lib/track');
      track('quiz_started');
    } catch { /* ignore */ }
  }

  function handleQuestionAnswer(value: string) {
    const q = QUESTIONS[questionIndex];
    const key = q.profileKey;

    const updated = { ...profile };
    if (key === 'liczbaDzieci' || key === 'dochodMiesiecznie') {
      (updated as Record<string, unknown>)[key] = parseInt(value, 10);
    } else if (key === 'ciaza' || key === 'student' || key === 'rolnik' || key === 'bezrobotnyZarejestrowany') {
      (updated as Record<string, unknown>)[key] = value === 'true';
    } else {
      (updated as Record<string, unknown>)[key] = value;
    }

    if (updated.dochodMiesiecznie != null) {
      const familySize = 1 + (typeof updated.liczbaDzieci === 'number' ? updated.liczbaDzieci : 0) +
        (updated.stanCywilny === 'malzenstwo' ? 1 : 0);
      updated.dochodNaOsobe = Math.round((updated.dochodMiesiecznie as number) / familySize);
    }

    setProfile(updated);

    if (questionIndex < QUESTIONS.length - 1) {
      setQuestionIndex(questionIndex + 1);
      window.scrollTo(0, 0);
    } else {
      runVerification(updated as UserProfile);
    }
  }

  function handleQuestionBack() {
    if (questionIndex > 0) {
      setQuestionIndex(questionIndex - 1);
    } else {
      setPhase('landing');
    }
  }

  async function runVerification(fullProfile: UserProfile) {
    setIsLoading(true);
    setPhase('loading');

    const completeProfile: UserProfile = pelnyProfil(fullProfile);

    setProfile(completeProfile);

    try {
      const res = await fetch('/api/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ profile: completeProfile }),
      });

      if (!res.ok) throw new Error('Błąd weryfikacji');

      const data = await res.json();
      const matchedResults: MatchResult[] = data.results ?? [];
      const aiVerified: boolean = data.aiVerified ?? false;
      setResults(matchedResults);

      const total = matchedResults.length;

      // Vercel Analytics event - quiz_completed (anonymous, bez PII)
      try {
        const { track } = await import('@/lib/track');
        // liczby bez świadczeń zależnych od danych o zdrowiu, żeby statystyka nic o nich nie mówiła
        const bezZdrowia = wynikiDlaAi(matchedResults);
        const pewne = bezZdrowia.filter((r) => r.status === 'PRZYSLUGUJE').length;
        track('quiz_completed', { total: bezZdrowia.length, pewne, mozliwe: bezZdrowia.length - pewne, ai_verified: aiVerified });
      } catch { /* ignore */ }

      let welcomeText: string;
      if (total > 0) {
        welcomeText = 'Wynik jest na liście świadczeń: oznaczyłem pewne i te do sprawdzenia.\n\n';
        welcomeText += 'Kliknij świadczenie, żeby zobaczyć, jak złożyć wniosek krok po kroku. Każde ma link do oficjalnego źródła.';
        if (!aiVerified) welcomeText += ' Tym razem bez dodatkowego sprawdzenia przez AI.';
        welcomeText += '\n\nMasz pytanie? Napisz je tutaj. Jestem asystentem AI, nie urzędnikiem. Odpowiadam też na podstawie Twoich odpowiedzi z kalkulatora, ale nie widzę tych o niepełnosprawności i ciąży. Nie podawaj PESEL ani danych kontaktowych.';
      } else {
        welcomeText = 'Nie znalazłem świadczeń pasujących do Twojego profilu.\n\n';
        welcomeText += `Sprawdziłem ${liczbaSwiadczen} świadczeń, ulg i dotacji. Opisz swoją sytuację, a sprawdzę, czy czegoś nie przeoczyłem. Nie podawaj PESEL ani danych kontaktowych.`;
      }

      setMessages([{
        id: 'welcome',
        role: 'assistant',
        content: welcomeText,
      }]);
    } catch {
      setMessages([{
        id: 'error',
        role: 'assistant',
        content: 'Wystąpił błąd podczas weryfikacji. Spróbuj ponownie za chwilę.',
      }]);
    }

    setPhase('chat');
    setIsLoading(false);
  }

  async function handleSendMessage(text: string, focusedBenefitId?: string | null) {
    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: text,
    };
    const assistantMsg: ChatMessage = {
      id: `asst-${Date.now()}`,
      role: 'assistant',
      content: '',
    };

    setMessages((prev) => [...prev, userMsg, assistantMsg]);
    setIsStreaming(true);

    try {
      const chatMessages = [...messages, userMsg].map((m) => ({
        role: m.role,
        content: m.content,
      }));

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: chatMessages,
          // bez danych o zdrowiu i świadczeń od nich zależnych (src/ai/daneZdrowia.ts)
          profile: profilDlaAi(profile as UserProfile),
          verifiedResults: wynikiDlaAi(results),
          focusedBenefitId: swiadczenieZdrowotne(focusedBenefitId) ? null : focusedBenefitId ?? null,
        }),
      });

      if (res.status === 429) {
        const data = await res.json();
        setMessages((prev) => {
          const updated = [...prev];
          const last = updated[updated.length - 1];
          if (last.id === assistantMsg.id) {
            updated[updated.length - 1] = { ...last, content: data.message };
          }
          return updated;
        });
        setIsStreaming(false);
        return;
      }

      if (!res.ok || !res.body) throw new Error('Błąd czatu');

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let fullContent = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split('\n');

        for (const line of lines) {
          if (!line.startsWith('data: ')) continue;
          const data = line.slice(6);
          if (data === '[DONE]') break;

          try {
            const parsed = JSON.parse(data);
            if (parsed.content) {
              fullContent += parsed.content;
              setMessages((prev) => {
                const updated = [...prev];
                const last = updated[updated.length - 1];
                if (last.id === assistantMsg.id) {
                  updated[updated.length - 1] = { ...last, content: fullContent };
                }
                return updated;
              });
            }
          } catch {
            // skip malformed SSE chunks
          }
        }
      }
    } catch {
      setMessages((prev) => {
        const updated = [...prev];
        const last = updated[updated.length - 1];
        if (last.id === assistantMsg.id) {
          updated[updated.length - 1] = {
            ...last,
            content: 'Przepraszam, wystąpił błąd. Spróbuj ponownie.',
          };
        }
        return updated;
      });
    }

    setIsStreaming(false);
  }

  // ===================== LANDING =====================
  // Styl pro (od 3.12.2026): hero nocą z kalkulatorem i żywą dioramą „wezmezadarmo”, pod nim sekcje 01-05
  // z cienkimi liniami. Na telefonie pole „Wiek” jest w pierwszym ekranie, diorama pod formularzem.
  if (phase === 'landing') {
    const shareText = 'Sprawdź, co Ci się należy od państwa. wezmezadarmo.com: świadczenia, ulgi i dotacje w jednym miejscu. Bez logowania, za darmo.';
    return (
      <main className="tkp wzd-glowna">

        {/* Start: co się należy i od razu formularz */}
        <section id="kalkulator" className="tkp-hero tkp-noc tkp-hero-pierwszy wzd-hero">
          <span id="formularz" />
          <div className="tkp-wrap">
            <div className="tkp-hero-w">
              <div className="wzd-hero-tekst">
                <p className="tkp-tablica"><span className="tkp-kropka" />Kalkulator świadczeń · bez konta</p>
                <h1>Należy Ci się więcej, niż myślisz.</h1>
                <Rotator etykieta="Należy Ci się:" pozycje={rotator} />
                <div className="wzd-karta">
                  <IntakeForm onSubmit={handleIntakeSubmit} isLoading={isLoading} />
                </div>
                <p className="tkp-podlead wzd-hero-uwaga">
                  Bez konta, odpowiedzi nie są zapisywane. Informacja orientacyjna, nie decyzja urzędowa. Projekt prywatny, nie rządowy.
                </p>
              </div>
              <figure className="tkp-scena wzd-scena">
                <ScenaPikselowa
                  typ="wezmezadarmo"
                  etykieta="Scena (przykład): osoba wpisuje wiek, a na tablicy „Należy Ci się” pojawiają się świadczenia z kwotami z bazy: 800+, Dobry Start, ulga prorodzinna, Moje Zdrowie."
                  paleta={PALETA_SCENY}
                />
              </figure>
            </div>
            <dl className="tkp-parametry liczniki" aria-label="Co jest w bazie">
              <div><dt>Baza</dt><dd><Licznik wartosc={liczbaSwiadczen} /> świadczeń, ulg i dotacji</dd></div>
              <div><dt>Firmy</dt><dd><Licznik wartosc={liczbaProgramow} /> programów</dd></div>
              <div><dt>Konto</dt><dd>bez konta</dd></div>
              <div><dt>Odpowiedzi</dt><dd>nie są zapisywane</dd></div>
              <div><dt>Cena</dt><dd>za darmo</dd></div>
            </dl>
          </div>
        </section>

        {/* 01 Jak to działa */}
        <section className="tkp-sekcja" id="jak">
          <div className="tkp-wrap">
            <h2 className="tkp-wjazd">Jak to działa</h2>
            <ol className="tkp-kroki tkp-wjazd" aria-label="Jak to działa">
              <li><b>Podaj wiek i odpowiedz na kilka pytań.</b><span>Bez konta, odpowiedzi nie są zapisywane.</span></li>
              <li><b>Zobacz, co Ci się należy i ile.</b><span>Informacja orientacyjna, nie decyzja urzędowa.</span></li>
              <li><b>Wyślij wynik bliskim.</b><span>Ktoś z bliskich może nie wiedzieć, co mu przysługuje.</span></li>
            </ol>
            <div className="tkp-akcje tkp-wjazd">
              <a
                href="#kalk-wiek"
                className="tkp-przycisk kroki-start"
                onClick={(e) => {
                  const pole = document.getElementById('kalk-wiek');
                  if (!pole) return;
                  e.preventDefault();
                  pole.scrollIntoView({ block: 'center' });
                  pole.focus({ preventScroll: true });
                }}
              >Zacznij: wpisz wiek</a>
              <a className="tkp-link" href="/swiadczenia">Baza świadczeń</a>
            </div>
          </div>
        </section>

        {/* 02 Gra jako dodatek */}
        <section className="tkp-sekcja" aria-labelledby="gra-tytul">
          <div className="tkp-wrap">
            <h2 id="gra-tytul" className="tkp-wjazd">Zagraj: dopasuj świadczenia do osób</h2>
            {graWlaczona ? (
              <div className="gra-pelna">
                <div className="gra-ramka">
                  <iframe
                    src="/gra/index.html"
                    title="Gra Należy Ci się więcej, niż myślisz: dopasuj świadczenia do osób"
                    allow="autoplay"
                  />
                </div>
              </div>
            ) : (
              <div className="wzd-wiersz tkp-wjazd">
                <p className="tkp-wlead">Krótka gra w przeglądarce: dopasuj świadczenia do osób, zanim skończy się czas.</p>
                <button type="button" className="tkp-przycisk tkp-przycisk-jasny" onClick={() => setGraWlaczona(true)}>
                  Zagraj
                </button>
              </div>
            )}
          </div>
        </section>

        {/* 03 Pytanie do asystenta */}
        <section className="tkp-sekcja">
          <div className="tkp-wrap">
            <h2 className="tkp-wjazd">Zapytaj asystenta AI</h2>
            <p className="tkp-wlead tkp-wjazd">Napisz pytanie własnymi słowami.</p>
            <form
              className="pytaj tkp-wjazd"
              onSubmit={(e) => {
                e.preventDefault();
                const trimmed = heroQuery.trim();
                router.push(trimmed ? `/agent?q=${encodeURIComponent(trimmed)}` : '/agent');
              }}
            >
              <label htmlFor="pytanie-ai" className="sr-only">Twoje pytanie</label>
              <input
                id="pytanie-ai"
                type="text"
                value={heroQuery}
                onChange={(e) => setHeroQuery(e.target.value)}
                placeholder="Jakie świadczenia mi przysługują?"
              />
              <button type="submit" className="tkp-przycisk">Zapytaj</button>
            </form>
          </div>
        </section>

        {/* 04 Więcej na stronie: lista z linią */}
        <section className="tkp-sekcja">
          <div className="tkp-wrap">
            <h2 className="tkp-wjazd">Więcej na stronie</h2>
            <ul className="tkp-lista wzd-linki">
              {LINKI_GLOWNEJ.map(([href, nazwa, opis]) => (
                <li key={href} className="tkp-wjazd"><a className="tkp-lista-a" href={href}><b>{nazwa}</b><span>{opis}</span></a></li>
              ))}
            </ul>
          </div>
        </section>

        {/* 05 Udostępnij */}
        <section className="tkp-sekcja">
          <div className="tkp-wrap">
            <h2 className="tkp-wjazd">Podeślij komuś</h2>
            <p className="tkp-wlead tkp-wjazd">Ktoś z bliskich może nie wiedzieć, co mu przysługuje.</p>
            <ul className="tkp-skroty tkp-wjazd">
              <li><a className="tkp-link" href={`https://wa.me/?text=${encodeURIComponent(shareText)}`} target="_blank" rel="noopener noreferrer">WhatsApp</a></li>
              <li><a className="tkp-link" href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent('https://www.wezmezadarmo.com')}`} target="_blank" rel="noopener noreferrer">Facebook</a></li>
              <li><a className="tkp-link" href={`https://x.com/intent/tweet?text=${encodeURIComponent('Sprawdź, co Ci się należy od państwa.')}&url=${encodeURIComponent('https://www.wezmezadarmo.com')}`} target="_blank" rel="noopener noreferrer">X</a></li>
              <li>
                <button
                  type="button"
                  className="tkp-link wzd-link-przycisk"
                  onClick={() => {
                    navigator.clipboard.writeText('https://www.wezmezadarmo.com').then(() => {
                      setCopyDone(true);
                      setTimeout(() => setCopyDone(false), 2500);
                    });
                  }}
                  aria-live="polite"
                >
                  {copyDone ? 'Skopiowano' : 'Kopiuj link'}
                </button>
              </li>
            </ul>
          </div>
        </section>

      </main>
    );
  }

  // ===================== QUESTIONS =====================
  if (phase === 'questions') {
    const q = QUESTIONS[questionIndex];
    const progress = (questionIndex + 1) / QUESTIONS.length;
    return (
      <main className="tkp wzd-pytania">
        <section className="tkp-sekcja tkp-bez-numeru">
          <div className="tkp-wrap wzd-waska">
            {/* postęp pytań: pasek skalowany (transform), bez przesunięcia układu */}
            <div className="wzd-postep" aria-hidden="true"><span style={{ transform: `scaleX(${progress})` }} /></div>

            <p className="tkp-tablica"><span className="tkp-kropka" />Pytanie {questionIndex + 1} z {QUESTIONS.length}</p>
            {pasujeTeraz !== null && (
              <p className="pasuje-teraz" data-testid="pasuje-teraz" aria-live="polite">
                {odmiana(pasujeTeraz).czasownik} już <strong className="licznik-liczba">{pasujeTeraz}</strong> {odmiana(pasujeTeraz).rzeczownik}
              </p>
            )}

            {questionIndex === 0 && profile.statusVat && (
              <div className="wzd-vat">
                <span className="tkp-mono">VAT: {profile.statusVat}</span>
                <span>{profile.nazwaFirmy ? `Wykryto firmę: ${profile.nazwaFirmy}` : 'Status z Białej Listy MF'}</span>
                <a href="/centrum-obywatela/biala-lista" className="tkp-link">Pełne dane</a>
              </div>
            )}

            <h2 className="wzd-pytanie">{q.question}</h2>
            {q.uwaga && <p className="tkp-wlead" data-testid="uwaga-pytania">{q.uwaga}</p>}

            <ul className="wzd-odpowiedzi">
              {q.options.map((opt, i) => (
                <li key={opt.value}>
                  <button type="button" onClick={() => handleQuestionAnswer(opt.value)} disabled={isLoading}>
                    <span className="tkp-mono">{String.fromCharCode(65 + i)}</span>
                    {opt.label}
                  </button>
                </li>
              ))}
            </ul>

            <button type="button" onClick={handleQuestionBack} className="tkp-link wzd-link-przycisk wzd-wstecz">
              <IconArrowLeft />
              {questionIndex === 0 ? 'Wróć do formularza' : 'Poprzednie pytanie'}
            </button>
          </div>
        </section>
      </main>
    );
  }

  // ===================== LOADING =====================
  if (phase === 'loading') {
    const pct = Math.round(loadingProgress * 100);
    return (
      <main className="tkp wzd-pytania">
        <section className="tkp-sekcja tkp-bez-numeru" aria-live="polite">
          <div className="tkp-wrap wzd-waska">
            <p className="tkp-tablica"><span className="tkp-kropka" />Sprawdzam</p>
            <h1 className="wzd-pytanie">Dopasowuję świadczenia do Twoich odpowiedzi</h1>
            <p className="tkp-wlead">Teraz: {CATEGORIES[loadingCatIdx].label}. Odpowiedzi nie są zapisywane.</p>
            <div className="wzd-postep wzd-postep-gruby" aria-hidden="true"><span style={{ transform: `scaleX(${pct / 100})` }} /></div>
          </div>
        </section>
      </main>
    );
  }

  // ===================== CHAT =====================
  return (
    <div className="wzd-czat">
      <ChatWindow
        messages={messages}
        results={results}
        isStreaming={isStreaming}
        onSendMessage={handleSendMessage}
        onGuide={setGuideBenefitId}
        guideBenefitId={guideBenefitId}
        onCloseGuide={() => setGuideBenefitId(null)}
        onClearHistory={handleClearHistory}
      />
    </div>
  );
}
