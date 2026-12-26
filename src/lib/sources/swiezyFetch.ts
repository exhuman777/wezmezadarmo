/**
 * Pobieranie danych, które muszą być aktualne (pomiar powietrza, ostrzeżenia, kursy, biała lista VAT).
 *
 * Nie używamy tu `next: { revalidate }`: ta pamięć podręczna oddaje pierwszej osobie po przerwie
 * stary wynik i odświeża go dopiero dla następnej, więc po miesiącu bez wejść strona pokazywała
 * pomiar sprzed miesiąca. Tu odpowiedź starsza niż `ttlSek` nigdy nie jest zwracana.
 */

interface Zapis {
  do: number;
  status: number;
  tresc: string;
}

const pamiec = new Map<string, Zapis>();
const MAKS_WPISOW = 200;

export async function swiezyFetch(url: string, ttlSek: number, init: RequestInit = {}): Promise<Response> {
  const zapis = pamiec.get(url);
  if (zapis && zapis.do > Date.now()) return new Response(zapis.tresc, { status: zapis.status });
  pamiec.delete(url);

  const res = await fetch(url, { ...init, cache: 'no-store' });
  if (!res.ok) return res; // błędów nie zapamiętujemy

  const tresc = await res.text();
  if (pamiec.size >= MAKS_WPISOW) {
    const najstarszy = pamiec.keys().next().value;
    if (najstarszy !== undefined) pamiec.delete(najstarszy);
  }
  pamiec.set(url, { do: Date.now() + ttlSek * 1000, status: res.status, tresc });
  return new Response(tresc, { status: res.status });
}

/** Czyści pamięć (testy). */
export function wyczyscSwiezyFetch(): void {
  pamiec.clear();
}
