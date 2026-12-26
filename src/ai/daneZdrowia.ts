import type { Benefit, MatchResult, UserProfile } from '@/engine/types';
import { BENEFITS } from '@/engine/benefits';

/**
 * Stopień niepełnosprawności i ciąża to dane o zdrowiu. Służą tylko do dopasowania świadczeń na serwerze
 * (src/engine/matcher.ts) i nigdy nie idą do modelu AI (decyzja Kamila z 26.12.2026).
 * Do modelu nie idą też świadczenia zależne od tych odpowiedzi, bo sama lista zdradzałaby odpowiedź.
 * Obietnica jest w polityce prywatności (punkt 6), pilnuje jej src/lib/__tests__/ai-zdrowie.test.ts.
 */

/** Profil, który może trafić do modelu AI. Pełny UserProfile tu nie pasuje: pilnuje tego TypeScript. */
export type ProfilDlaAi = Omit<UserProfile, 'niepelnosprawnosc' | 'ciaza'> & {
  niepelnosprawnosc?: never;
  ciaza?: never;
};

export function profilDlaAi(profil: UserProfile | ProfilDlaAi): ProfilDlaAi {
  const kopia: Partial<UserProfile> = { ...profil };
  delete kopia.niepelnosprawnosc;
  delete kopia.ciaza;
  return kopia as ProfilDlaAi;
}

function maWarunekZdrowotny(b: Benefit): boolean {
  const w = b.wymagania;
  // „Za życiem” nie zależy od odpowiedzi, ale już pytanie o nie mówi o ciężkiej chorobie dziecka
  return Boolean(w?.niepelnosprawnosc?.length || w?.wiekLubOrzeczenie || w?.ciaza || w?.ciazaLubNiemowle || b.id === 'za-zyciem');
}

const ZALEZNE_OD_ZDROWIA = new Set(BENEFITS.filter(maWarunekZdrowotny).map(b => b.id));

/**
 * Czy świadczenie zależy od stopnia niepełnosprawności albo ciąży. Takie jest w wynikach tylko przy odpowiedzi „tak”,
 * więc już jego nazwa zdradzałaby odpowiedź: czat przy wynikach nie wysyła jej do modelu (ChatWindow.tsx).
 */
export function swiadczenieZdrowotne(id: string | null | undefined): boolean {
  return Boolean(id && ZALEZNE_OD_ZDROWIA.has(id));
}

/** Wyniki kalkulatora bez świadczeń zależnych od danych o zdrowiu. */
export function wynikiDlaAi(wyniki: MatchResult[]): MatchResult[] {
  return wyniki.filter(w => !ZALEZNE_OD_ZDROWIA.has(w.benefit.id) && !maWarunekZdrowotny(w.benefit));
}
