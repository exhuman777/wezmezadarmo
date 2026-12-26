// Stopień niepełnosprawności i ciąża nigdy nie idą do modelu AI: ani wprost, ani przez listę świadczeń (src/ai/daneZdrowia.ts).
import { afterEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { matchBenefits } from '@/engine/matcher';
import { BENEFITS } from '@/engine/benefits';
import type { MatchResult, UserProfile } from '@/engine/types';
import { buildVerifierMessages } from '@/ai/verifierPrompt';
import { buildConversationContext } from '@/ai/systemPrompt';
import { profilDlaAi, swiadczenieZdrowotne, wynikiDlaAi } from '@/ai/daneZdrowia';
import { buildAgentSystemPrompt } from '@/agents/registry';

const BAZOWY: UserProfile = {
  wiek: 34, plec: 'K', stanCywilny: 'malzenstwo', liczbaDzieci: 1, wiekDzieci: [17],
  dochodMiesiecznie: 3000, dochodNaOsobe: 1000, zatrudnienie: 'bezrobotny', niepelnosprawnosc: 'brak',
  wlasnosc: 'wynajem', wojewodztwo: 'lubelskie', prowadzDzialalnosc: false, pierwszaDzialalnosc: false,
  ciaza: false, student: false, emeryt: false, rolnik: false, bezrobotnyZarejestrowany: true,
};
// różne sytuacje, w tym rolnik (świadczenie KRUS zależy od ciąży), senior i osoba z firmą
const OSOBY: UserProfile[] = [
  BAZOWY,
  { ...BAZOWY, zatrudnienie: 'umowa_o_prace', bezrobotnyZarejestrowany: false },
  { ...BAZOWY, zatrudnienie: 'rolnik', rolnik: true, bezrobotnyZarejestrowany: false },
  { ...BAZOWY, wiek: 77, liczbaDzieci: 0, wiekDzieci: [], zatrudnienie: 'emeryt', emeryt: true, bezrobotnyZarejestrowany: false },
  { ...BAZOWY, plec: 'M', wiek: 20, zatrudnienie: 'student', student: true, bezrobotnyZarejestrowany: false },
  // niemowlę: świadczenie rodzicielskie jest w wyniku także bez ciąży
  { ...BAZOWY, liczbaDzieci: 2, wiekDzieci: [0, 17] },
  { ...BAZOWY, plec: 'M', zatrudnienie: 'dzialalnosc', prowadzDzialalnosc: true, bezrobotnyZarejestrowany: false },
];
const ODPOWIEDZI = ['brak', 'lekki', 'umiarkowany', 'znaczny'].flatMap(niepelnosprawnosc =>
  [false, true].map(ciaza => ({ niepelnosprawnosc, ciaza })));

const promptCzatu = (p: UserProfile, focusedBenefitId: string | null = null) => buildAgentSystemPrompt('swiadczenia', {
  profile: null, profileType: 'private', matchedBenefits: matchBenefits(p), userProfile: profilDlaAi(p), focusedBenefitId,
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.resetModules(); // klient AI zapamiętuje fetch z pierwszego użycia
});

describe('dane o zdrowiu nie idą do modelu AI', () => {
  it('test ma sens: odpowiedzi o zdrowiu zmieniają wynik kalkulatora', () => {
    const bez = matchBenefits(BAZOWY).map(m => m.benefit.id);
    const z = matchBenefits({ ...BAZOWY, niepelnosprawnosc: 'znaczny', ciaza: true });
    expect(z.length).toBeGreaterThan(bez.length);
    // to, co doszło, zależy od zdrowia i nie idzie do modelu
    for (const m of z.filter(x => !bez.includes(x.benefit.id))) expect(swiadczenieZdrowotne(m.benefit.id)).toBe(true);
  });

  it('każde świadczenie z warunkiem zdrowotnym jest rozpoznane', () => {
    const zWarunkiem = BENEFITS.filter(b => b.wymagania.niepelnosprawnosc?.length || b.wymagania.ciaza || b.wymagania.ciazaLubNiemowle);
    expect(zWarunkiem.length).toBeGreaterThan(10);
    for (const b of zWarunkiem) expect(swiadczenieZdrowotne(b.id)).toBe(true);
    // kosiniakowe: ciąża albo niemowlę, „Za życiem”: ciężka choroba dziecka
    for (const id of ['kosiniakowe', 'za-zyciem']) expect(swiadczenieZdrowotne(id)).toBe(true);
    expect(swiadczenieZdrowotne('800-plus')).toBe(false);
    expect(swiadczenieZdrowotne(null)).toBe(false);
  });

  it('zapytanie do modelu jest co do znaku takie samo przy każdej odpowiedzi o zdrowiu', () => {
    for (const osoba of OSOBY) {
      const wzorSprawdzenia = JSON.stringify(buildVerifierMessages(profilDlaAi(osoba), matchBenefits(osoba)));
      const wzorCzatu = promptCzatu(osoba);
      const wzorKontekstu = buildConversationContext(profilDlaAi(osoba), matchBenefits(osoba));
      for (const odp of ODPOWIEDZI) {
        const p = { ...osoba, ...odp };
        expect(JSON.stringify(buildVerifierMessages(profilDlaAi(p), matchBenefits(p)))).toBe(wzorSprawdzenia);
        expect(promptCzatu(p)).toBe(wzorCzatu);
        expect(buildConversationContext(profilDlaAi(p), matchBenefits(p))).toBe(wzorKontekstu);
      }
    }
  });

  it('otwarcie świadczenia zależnego od zdrowia nie zmienia zapytania (jest w wynikach tylko przy „tak”)', () => {
    const bezWskazania = promptCzatu(BAZOWY);
    for (const { id } of BENEFITS.filter(b => swiadczenieZdrowotne(b.id))) {
      for (const odp of ODPOWIEDZI) expect(promptCzatu({ ...BAZOWY, ...odp }, id)).toBe(bezWskazania);
    }
    // zwykłe świadczenie dalej trafia do modelu ze szczegółami
    expect(promptCzatu(BAZOWY, '800-plus')).toContain('UZYTKOWNIK PYTA O TO SWIADCZENIE');
  });

  it('profil i wyniki z przeglądarki są czyszczone przed wysłaniem', () => {
    const p = { ...BAZOWY, niepelnosprawnosc: 'znaczny', ciaza: true };
    expect(Object.keys(profilDlaAi(p))).not.toContain('niepelnosprawnosc');
    expect(Object.keys(profilDlaAi(p))).not.toContain('ciaza');
    expect(p.niepelnosprawnosc).toBe('znaczny');
    const wyslane = JSON.stringify(wynikiDlaAi(matchBenefits(p)));
    expect(wyslane).not.toMatch(/Niepełnosprawność: |Ciąża: tak|Wymagana ciąża|Wymagana niepełnosprawność/);
  });
});

describe('API: co naprawdę wychodzi do modelu', () => {
  /** Podstawia model i zbiera treść każdego zapytania. */
  function podstawModel(odpowiedz: string) {
    vi.stubEnv('OPENROUTER_API_KEY', 'klucz-testowy');
    const wyslane: string[] = [];
    vi.stubGlobal('fetch', async (url: RequestInfo | URL, init?: RequestInit) => {
      const adres = String(url instanceof Request ? url.url : url);
      if (!adres.includes('/chat/completions')) return new Response('{}', { status: 404 });
      wyslane.push(JSON.stringify(JSON.parse(String(init?.body)).messages));
      if (JSON.parse(String(init?.body)).stream) {
        return new Response(`data: ${JSON.stringify({ choices: [{ index: 0, delta: { content: 'ok' } }] })}\n\ndata: [DONE]\n\n`, { headers: { 'content-type': 'text/event-stream' } });
      }
      return new Response(JSON.stringify({ id: 'x', object: 'chat.completion', created: 1, model: 'm', choices: [{ index: 0, message: { role: 'assistant', content: odpowiedz }, finish_reason: 'stop' }] }), { headers: { 'content-type': 'application/json' } });
    });
    return wyslane;
  }
  const zapytanie = (sciezka: string, tresc: unknown, ip = '203.0.113.21') => new NextRequest(`https://www.wezmezadarmo.com${sciezka}`, {
    method: 'POST', body: JSON.stringify(tresc),
    headers: { 'content-type': 'application/json', origin: 'https://www.wezmezadarmo.com', 'x-forwarded-for': ip },
  });

  it('/api/verify: model nie widzi zdrowia, a osoba dalej dostaje pełny wynik', async () => {
    const { POST } = await import('@/app/api/verify/route');
    const wyslane = podstawModel('[{"id":"800-plus","confidence":"WYSOKA","warnings":[],"reason":""}]');
    const chora = { ...BAZOWY, niepelnosprawnosc: 'znaczny', ciaza: true };
    const wynik = await (await POST(zapytanie('/api/verify', { profile: chora }))).json() as { results: MatchResult[]; aiVerified: boolean };
    await POST(zapytanie('/api/verify', { profile: BAZOWY }));
    expect(wyslane).toHaveLength(2);
    expect(wyslane[0]).toBe(wyslane[1]);
    expect(wynik.aiVerified).toBe(true);
    expect(wynik.results.map(r => r.benefit.id)).toEqual(matchBenefits(chora).map(r => r.benefit.id));
    expect(wynik.results.some(r => swiadczenieZdrowotne(r.benefit.id))).toBe(true);
  });

  it('/api/chat: nawet gdy przeglądarka przyśle pełny profil i wyniki, model ich nie dostaje', async () => {
    const { POST } = await import('@/app/api/chat/route');
    const wyslane = podstawModel('ok');
    const chora = { ...BAZOWY, niepelnosprawnosc: 'umiarkowany', ciaza: true };
    const messages = [{ role: 'user', content: 'Od czego zacząć?' }];
    for (const [i, p] of [chora, BAZOWY].entries()) {
      const wyniki = matchBenefits(p);
      const focusedBenefitId = wyniki.find(w => swiadczenieZdrowotne(w.benefit.id))?.benefit.id ?? null;
      expect(focusedBenefitId !== null).toBe(i === 0);
      const odp = await POST(zapytanie('/api/chat', { messages, profile: p, verifiedResults: wyniki, focusedBenefitId }, `203.0.113.${30 + i}`));
      expect(odp.status).toBe(200);
      await odp.text();
    }
    expect(wyslane).toHaveLength(2);
    expect(wyslane[0]).toBe(wyslane[1]);
    expect(wyslane[0]).toContain('Od czego zacząć?');
  });

  it('/api/chat: cała odpowiedź /api/verify wklejona jako wyniki nie psuje czatu', async () => {
    const { POST } = await import('@/app/api/chat/route');
    podstawModel('ok');
    const odp = await POST(zapytanie('/api/chat', { messages: [{ role: 'user', content: 'Od czego zacząć?' }], profile: BAZOWY, verifiedResults: { results: [], aiVerified: true } }, '203.0.113.40'));
    expect(odp.status).toBe(200);
    await odp.text();
  });
});
