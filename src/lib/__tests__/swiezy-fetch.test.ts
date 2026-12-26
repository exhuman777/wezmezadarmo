import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { aqiHasData } from '@/lib/sources/gios';
import { swiezyFetch, wyczyscSwiezyFetch } from '@/lib/sources/swiezyFetch';

describe('swiezyFetch', () => {
  beforeEach(() => {
    wyczyscSwiezyFetch();
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('po upływie czasu nigdy nie oddaje starej odpowiedzi', async () => {
    let nr = 0;
    const pobierz = vi.fn(async () => new Response(String(++nr)));
    vi.stubGlobal('fetch', pobierz);
    expect(await (await swiezyFetch('https://x.pl', 60)).text()).toBe('1');
    expect(await (await swiezyFetch('https://x.pl', 60)).text()).toBe('1');
    vi.advanceTimersByTime(61_000);
    expect(await (await swiezyFetch('https://x.pl', 60)).text()).toBe('2');
    expect(pobierz).toHaveBeenLastCalledWith('https://x.pl', { cache: 'no-store' });
  });

  it('nie zapamiętuje błędów', async () => {
    const pobierz = vi.fn()
      .mockResolvedValueOnce(new Response('', { status: 500 }))
      .mockResolvedValueOnce(new Response('ok'));
    vi.stubGlobal('fetch', pobierz);
    expect((await swiezyFetch('https://x.pl', 60)).status).toBe(500);
    expect(await (await swiezyFetch('https://x.pl', 60)).text()).toBe('ok');
  });
});

describe('aqiHasData', () => {
  const pomiar = { stationId: 1, calcDate: '2026-12-26 17:25:15', sourceDate: null, overall: 'Dobry', pm10: null, pm25: null, no2: null, so2: null, o3: null };

  it('pomiar sprzed miesiąca nie jest bieżącym pomiarem', () => {
    expect(aqiHasData(pomiar, Date.parse('2026-12-26T18:00:00Z'))).toBe(true);
    expect(aqiHasData(pomiar, Date.parse('2027-01-26T18:00:00Z'))).toBe(false);
  });
});
