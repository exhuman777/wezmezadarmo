import { MatchResult } from '@/engine/types';
import { wynikiDlaAi, type ProfilDlaAi } from './daneZdrowia';

/** Bez danych o zdrowiu: ani w profilu, ani w liście świadczeń (src/ai/daneZdrowia.ts). */
export function buildVerifierMessages(
  profile: ProfilDlaAi,
  matches: MatchResult[],
): { role: 'system' | 'user'; content: string }[] {
  const systemPrompt = `Jesteś weryfikatorem świadczeń rządowych w Polsce. Twoja rola to TYLKO sprawdzanie czy dopasowania są prawidłowe.

ZASADY:
1. Dla każdego dopasowanego świadczenia znajdź powody, dla których ta osoba może NIE kwalifikować się
2. Sprawdź progi dochodowe, ograniczenia wiekowe, wykluczenia
3. Jeśli nie możesz znaleźć wykluczenia, potwierdź z pewnością WYSOKA
4. Jeśli coś jest niejednoznaczne lub brakuje danych, oznacz jako ŚREDNIA
5. Jeśli znalazłeś twarde wykluczenie, oznacz jako NISKA
6. Nigdy nie dodawaj świadczeń których nie ma w liście wejściowej
7. Odpowiadaj TYLKO w formacie JSON

FORMAT ODPOWIEDZI (JSON array):
[
  {
    "id": "benefit-id",
    "confidence": "WYSOKA" | "SREDNIA" | "NISKA",
    "warnings": ["ostrzeżenie 1", "ostrzeżenie 2"],
    "reason": "krótkie uzasadnienie"
  }
]`;

  const matchesDescription = wynikiDlaAi(matches).map(m => {
    const b = m.benefit;
    return `- ${b.id}: ${b.nazwa} (${b.kwota})
  Status: ${m.status}
  Dopasowane: ${m.matchedCriteria.join(', ') || 'brak specyficznych wymagań'}
  Niespełnione: ${m.failedCriteria.join(', ') || 'brak'}
  Wykluczenia do sprawdzenia: ${b.wykluczenia.map(w => w.opis).join(', ') || 'brak'}`;
  }).join('\n');

  const userMessage = `PROFIL UŻYTKOWNIKA:
- Wiek: ${profile.wiek} lat
- Płeć: ${profile.plec === 'K' ? 'kobieta' : 'mężczyzna'}
- Stan cywilny: ${profile.stanCywilny}
- Dzieci poniżej 18 lat: ${profile.liczbaDzieci} (wiek w przybliżeniu: ${profile.wiekDzieci.join(', ') || 'brak'}; pytamy o przedziały: 1 to rok lub 2 lata, 5 to 4-5 lat, 17 to 7-17 lat)
- Dochód miesięcznie: ${profile.dochodMiesiecznie} PLN
- Dochód na osobę: ${profile.dochodNaOsobe} PLN
- Zatrudnienie: ${profile.zatrudnienie}
- Własność: ${profile.wlasnosc}
- Województwo: ${profile.wojewodztwo}
- Działalność: ${profile.prowadzDzialalnosc ? 'tak' : 'nie'}
- Pierwsza działalność: ${profile.pierwszaDzialalnosc ? 'tak' : 'nie wiemy (kalkulator o to nie pyta)'}
${profile.dataDzialalnosci ? `- Data rejestracji firmy: ${profile.dataDzialalnosci}` : ''}

DOPASOWANE ŚWIADCZENIA:
${matchesDescription}

Zweryfikuj każde świadczenie i zwróć JSON z oceną pewności.`;

  return [
    { role: 'system' as const, content: systemPrompt },
    { role: 'user' as const, content: userMessage },
  ];
}

export interface VerifierResult {
  id: string;
  confidence: 'WYSOKA' | 'SREDNIA' | 'NISKA';
  warnings: string[];
  reason: string;
}

export function parseVerifierResponse(raw: string): VerifierResult[] {
  try {
    const jsonMatch = raw.match(/\[[\s\S]*\]/);
    if (!jsonMatch) return [];
    return JSON.parse(jsonMatch[0]);
  } catch {
    return [];
  }
}
