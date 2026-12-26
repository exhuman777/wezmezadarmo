import { test, expect, type Page } from '@playwright/test';

/** Pierwsza odpowiedź w pytaniu; przy kilku odpowiedziach naraz (wiek dzieci) potrzebne jest jeszcze „Dalej”. */
async function pierwszaOdpowiedz(page: Page) {
  await page.getByRole('button', { name: /^A\s/ }).first().click();
  const dalej = page.getByRole('button', { name: 'Dalej', exact: true });
  if (await dalej.isVisible().catch(() => false)) await dalej.click();
}

// Prawdziwe wypełnienie kalkulatora świadczeń na stronie głównej: wpisanie wieku,
// wybór płci, wysłanie i doczekanie się dopasowanych wyników.
test.describe('Kalkulator świadczeń (strona główna)', () => {
  test('wypełnienie profilu pokazuje dopasowane świadczenia', async ({ page }) => {
    await page.goto('/');

    // formularz jest na dole strony głównej (kotwica #formularz)
    const age = page.getByPlaceholder('np. 34');
    await age.scrollIntoViewIfNeeded();
    await expect(age).toBeVisible();
    await age.fill('34');

    await page.getByRole('button', { name: 'Kobieta' }).click();

    // akceptacja regulaminu jest wymagana, żeby odblokować przycisk
    await page.getByRole('checkbox', { name: /Korzystając z serwisu/i }).check();

    await page.getByRole('button', { name: /Sprawdź co Ci się należy/i }).click();

    // potem krótki kreator (pytania z src/lib/kalkulator.ts, część zależy od odpowiedzi): wybieramy pierwszą odpowiedź
    // wyniki: lista z filtrem „Wszystkie · N” albo komunikat o braku świadczeń
    const wynik = page.getByRole('button', { name: /Wszystkie · \d+/ }).or(page.getByText(/Nie znalazłem świadczeń/)).first();
    for (let i = 0; i < 20; i++) {
      const licznik = page.getByText(/Pytanie \d+ z \d+/i).first();
      if (!(await licznik.isVisible().catch(() => false))) break;
      const przed = await licznik.innerText();
      await pierwszaOdpowiedz(page);
      await expect(licznik).not.toHaveText(przed, { timeout: 5_000 }).catch(() => undefined);
    }

    // po przeliczeniu pojawia się ekran z wynikami / rozmową (może być animacja ładowania)
    await expect(wynik).toBeVisible({ timeout: 30_000 });
  });

  test('wynik ma na górze liczbę świadczeń, stałe kwoty z bazy i „Udostępnij” z linkiem bez danych', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    // bez Web Share API (jak na komputerze): przycisk kopiuje tekst z linkiem
    await page.addInitScript(() => { Object.defineProperty(navigator, 'share', { value: undefined, configurable: true }); });
    await page.goto('/');
    await page.getByPlaceholder('np. 34').fill('34');
    await page.getByRole('button', { name: 'Kobieta' }).click();
    await page.getByRole('checkbox', { name: /Korzystając z serwisu/i }).check();
    await page.getByRole('button', { name: /Sprawdź co Ci się należy/i }).click();
    await page.getByRole('button', { name: /^B\s/ }).first().click(); // w związku małżeńskim
    await expect(page.getByText('Pytanie 2 z')).toBeVisible();
    await page.getByRole('button', { name: /^C\s/ }).first().click(); // dwoje dzieci
    for (let i = 0; i < 20; i++) {
      const licznik = page.getByText(/Pytanie \d+ z \d+/i).first();
      if (!(await licznik.isVisible().catch(() => false))) break;
      const przed = await licznik.innerText();
      await pierwszaOdpowiedz(page);
      await expect(licznik).not.toHaveText(przed, { timeout: 5_000 }).catch(() => undefined);
    }
    const podsumowanie = page.getByTestId('wynik-podsumowanie');
    await expect(podsumowanie).toBeVisible({ timeout: 30_000 });
    await expect(podsumowanie).toContainText(/(Może|Mogą) Ci przysługiwać \d+ świadcze/);
    await expect(podsumowanie).toContainText(/zł co miesiąc/);
    await podsumowanie.getByRole('button', { name: 'Udostępnij' }).click();
    await expect(podsumowanie.getByRole('button', { name: 'Skopiowano link' })).toBeVisible();
    const schowek = await page.evaluate(() => navigator.clipboard.readText());
    // tylko liczba świadczeń i link na stronę główną, bez odpowiedzi i kwot osoby
    expect(schowek).toMatch(/^Sprawdzam na wezmezadarmo\.com: (może|mogą) mi przysługiwać \d+ świadcze\S+\. Sprawdź, co należy się Tobie\. Bez konta i za darmo\. https:\/\/www\.wezmezadarmo\.com\/\?ref=wynik$/);
  });

  test('stopień niepełnosprawności i ciąża nie wychodzą do asystenta AI, a wynik dalej je uwzględnia', async ({ page }) => {
    let doCzatu = '';
    await page.route('**/api/chat', async (route) => {
      doCzatu = route.request().postData() ?? '';
      await route.fulfill({ status: 200, contentType: 'text/event-stream', body: 'data: {"content":"Odpowiedź testowa"}\n\ndata: [DONE]\n\n' });
    });
    await page.goto('/');
    await page.getByPlaceholder('np. 34').fill('34');
    await page.getByRole('button', { name: 'Kobieta' }).click();
    await page.getByRole('checkbox', { name: /Korzystając z serwisu/i }).check();
    await page.getByRole('button', { name: /Sprawdź co Ci się należy/i }).click();
    for (let i = 0; i < 20; i++) {
      const licznik = page.getByText(/Pytanie \d+ z \d+/i).first();
      if (!(await licznik.isVisible().catch(() => false))) break;
      const przed = await licznik.innerText();
      const pytanie = await page.locator('h2.wzd-pytanie').innerText();
      const oZdrowiu = /niepełnosprawności|w ciąży/.test(pytanie);
      if (oZdrowiu) await expect(page.getByTestId('uwaga-pytania')).toContainText('nie wysyłamy ich do AI i nie zapisujemy');
      const odpowiedz = !oZdrowiu ? /^A\s/ : /niepełnosprawności/.test(pytanie) ? /Znaczny stopień/ : /Tak/;
      await page.getByRole('button', { name: odpowiedz }).first().click();
      await expect(licznik).not.toHaveText(przed, { timeout: 5_000 }).catch(() => undefined);
    }
    // wynik uwzględnia odpowiedzi o zdrowiu
    await expect(page.getByTestId('wynik-podsumowanie')).toBeVisible({ timeout: 30_000 });
    // przy świadczeniu zależnym od zdrowia nie ma „Zapytaj AI”, a gotowe pytania nie zawierają jego nazwy
    await expect(page.getByRole('button', { name: 'Zapytaj AI' })).toBeVisible();
    await page.getByRole('button', { name: /Ulga rehabilitacyjna/ }).first().click();
    await expect(page.getByTestId('bez-ai')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Zapytaj AI' })).toHaveCount(0);
    await page.getByRole('button', { name: 'Czat AI' }).click();
    await expect(page.getByText(/nie widzę tych o niepełnosprawności i ciąży/)).toBeVisible();
    await expect(page.getByRole('button', { name: /mi przysługuje\?$/ })).toHaveText(['Co mi przysługuje?']);
    await page.getByRole('button', { name: 'Jakie dokumenty?' }).click();
    await expect(page.getByText('Odpowiedź testowa')).toBeVisible();
    expect(doCzatu).not.toMatch(/ulga.rehabilitacyjna/i);
    const wyslane = JSON.parse(doCzatu) as { focusedBenefitId: string | null; profile: Record<string, unknown>; verifiedResults: { benefit: { id: string } }[] };
    expect(wyslane.focusedBenefitId).toBeNull();
    expect(wyslane.profile.wiek).toBe(34);
    expect(wyslane.profile).not.toHaveProperty('niepelnosprawnosc');
    expect(wyslane.profile).not.toHaveProperty('ciaza');
    expect(wyslane.verifiedResults.length).toBeGreaterThan(0);
    expect(wyslane.verifiedResults.map((w) => w.benefit.id)).not.toContain('ulga-rehabilitacyjna');
  });

  test('pytania zależą od odpowiedzi, a „Zacznij od nowa” wraca do pierwszego pytania', async ({ page }) => {
    const start = async (wiek: string, plec: string) => {
      await page.getByPlaceholder('np. 34').fill(wiek);
      await page.getByRole('button', { name: plec, exact: true }).click();
      await page.getByRole('checkbox', { name: /Korzystając z serwisu/i }).check();
      await page.getByRole('button', { name: /Sprawdź co Ci się należy/i }).click();
    };
    const pytanie = page.locator('h2.wzd-pytanie');
    const odpowiedz = (nazwa: string) => page.getByRole('button', { name: new RegExp(`^[A-P]\\s*${nazwa}$`) }).click();
    await page.goto('/');
    await start('34', 'Kobieta');
    await odpowiedz('W związku małżeńskim');
    await odpowiedz('1');
    // o wiek dziecka pytamy tylko rodziców; „Poprzednie pytanie” i zmiana na „Brak” usuwa to pytanie
    await expect(pytanie).toHaveText('Ile lat ma Twoje dziecko?');
    await page.getByRole('button', { name: 'Poprzednie pytanie' }).click();
    await odpowiedz('Brak');
    await expect(pytanie).toContainText('dochód netto');
    await page.getByRole('button', { name: 'Poprzednie pytanie' }).click();
    // dwoje dzieci: zaznacza się wiek każdego, najwyżej tyle przedziałów, ile dzieci
    await odpowiedz('2');
    await expect(pytanie).toHaveText('W jakim wieku są Twoje dzieci?');
    const dalej = page.getByRole('button', { name: 'Dalej', exact: true });
    await expect(dalej).toBeDisabled();
    await odpowiedz('Rok lub 2 lata');
    await odpowiedz('7-17 lat');
    await expect(page.getByRole('button', { name: /3 lata$/ })).toBeDisabled();
    await dalej.click();
    await expect(pytanie).toContainText('dochód netto');
    const doKonca: Record<string, string> = { 'sytuacja mieszkaniowa': 'Własny dom' };
    for (let i = 0; i < 20; i++) {
      const licznik = page.getByText(/Pytanie \d+ z \d+/i).first();
      if (!(await licznik.isVisible().catch(() => false))) break;
      const przed = await licznik.innerText();
      const tresc = await pytanie.innerText();
      const wybor = Object.entries(doKonca).find(([fragment]) => tresc.includes(fragment))?.[1];
      if (wybor) await odpowiedz(wybor);
      else await pierwszaOdpowiedz(page);
      await expect(licznik).not.toHaveText(przed, { timeout: 5_000 }).catch(() => undefined);
    }
    await expect(page.getByTestId('wynik-podsumowanie')).toBeVisible({ timeout: 30_000 });
    // świadczenia, których kalkulator wcześniej nigdy nie pokazywał
    for (const nazwa of [/Ulga termomodernizacyjna/, /Aktywni Rodzice w Pracy/, /Odprawa pracownicza/]) {
      await expect(page.getByRole('button', { name: nazwa }).first()).toBeVisible();
    }
    await page.getByRole('button', { name: /Ulga termomodernizacyjna/ }).first().click();
    await expect(page.getByText(/Sprawdź warunek: Ulga jest dla osób/).first()).toBeVisible();
    await page.getByTitle('Zacznij od nowa').click();
    await start('67', 'Mężczyzna');
    await expect(page.getByText('Pytanie 1 z')).toBeVisible();
    await odpowiedz('Wdowiec/wdowa');
    await odpowiedz('Brak');
    await expect(pytanie).toHaveText(/co najmniej czworo dzieci/);
  });

  test('przycisk „Zacznij” prowadzi do pierwszego pola', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    await expect(page.getByRole('list', { name: 'Jak to działa' }).getByRole('listitem')).toHaveCount(3);
    await page.getByRole('link', { name: 'Zacznij: wpisz wiek' }).click();
    await expect(page.getByPlaceholder('np. 34')).toBeFocused();
    await expect(page.getByPlaceholder('np. 34')).toBeInViewport();
  });

  test('landing zaczyna się od kalkulatora i ma przycisk startu', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1, name: /Należy Ci się więcej, niż myślisz/ })).toBeVisible();
    await expect(page.getByRole('link', { name: /Sprawdź za darmo/i }).first()).toBeVisible();
    await expect(page.getByPlaceholder('np. 34')).toBeVisible();
  });

  test('gra ładuje się dopiero po kliknięciu „Zagraj”', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('iframe[src="/gra/index.html"]')).toHaveCount(0);
    await page.getByRole('button', { name: 'Zagraj' }).click();
    await expect(page.locator('iframe[src="/gra/index.html"]')).toBeVisible();
  });
});
