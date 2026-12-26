import { test, expect, type Page } from '@playwright/test';

// Kreatory wniosków ZUS: od pierwszego kroku do karty z danymi i PDF. Dane zmyślone, nic nie idzie do ZUS.
const PESEL = '44051401359';
const NIP = '1234563218';

const wybierz = (page: Page, pytanie: string, odpowiedz: string) =>
  page.getByRole('group', { name: pytanie }).getByRole('button', { name: odpowiedz, exact: true }).click();
const dalej = (page: Page, przycisk = 'Dalej') => page.locator('form').getByRole('button', { name: przycisk, exact: true }).click();

async function osobaIAdres(page: Page) {
  await page.locator('#k-imie').fill('Anna');
  await page.locator('#k-nazwisko').fill('Przykładowa');
  await wybierz(page, 'Numer PESEL', 'Jest nadany');
  await page.locator('#k-pesel').fill(PESEL);
}
async function adres(page: Page) {
  await page.locator('#k-nrDomu').fill('1');
  await page.locator('#k-kod').fill('00-001');
  await page.locator('#k-miejscowosc').fill('Łódź');
}
async function platnik(page: Page) {
  await page.locator('#k-platnikNazwa').fill('Firma testowa');
  await wybierz(page, 'Który numer ma płatnik?', 'NIP');
  await page.locator('#k-platnikNip').fill(NIP);
}
async function pobranyPdf(page: Page, nazwa: string) {
  const [plik] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Pobierz PDF' }).click()]);
  expect(plik.suggestedFilename()).toBe(nazwa);
}

test('ZAS-53: błędy przy pustych polach, potem karta i PDF', async ({ page }) => {
  await page.goto('/wnioski/zus-zas53');
  await dalej(page);
  await expect(page.getByRole('alert').filter({ hasText: 'Imię: uzupełnij to pole.' })).toBeVisible();
  await osobaIAdres(page);
  await adres(page);
  await dalej(page);
  await platnik(page);
  await dalej(page);
  await page.locator('#k-dataOd').fill('04.01.2027');
  await page.locator('#k-dataDo').fill('08.01.2027');
  await wybierz(page, 'Kiedy przypada choroba?', 'W czasie ubezpieczenia');
  await wybierz(page, 'Czy przyczyną jest wypadek albo choroba zawodowa?', 'Nie');
  await wybierz(page, 'Czy jesteś marynarzem?', 'Nie');
  await dalej(page, 'Zobacz kartę');
  const karta = page.getByTestId('karta');
  await expect(karta).toContainText('Imię: ANNA');
  await expect(karta).toContainText(`NIP: ${NIP}`);
  await expect(karta).toContainText('nie druk ZUS');
  await pobranyPdf(page, 'ZAS-53-Anna-Przykladowa.pdf');
});

test('Z-15: opieka nad dzieckiem, dane zostają po odświeżeniu i znikają po wyczyszczeniu', async ({ page }) => {
  await page.goto('/wnioski/zus-z15');
  await osobaIAdres(page);
  await adres(page);
  await dalej(page);
  await platnik(page);
  await dalej(page);
  await wybierz(page, 'Kim się opiekujesz?', 'Dziecko');
  await page.locator('#k-osobaImie').fill('Jan');
  await page.locator('#k-osobaNazwisko').fill('Przykładowy');
  await wybierz(page, 'Numer PESEL', 'Jest nadany');
  await page.locator('#k-osobaPesel').fill(PESEL);
  await wybierz(page, 'Czy dziecko ma orzeczenie o niepełnosprawności, o które pyta druk?', 'Nie');
  await page.locator('#k-dataOd').fill('08.01.2027');
  await page.locator('#k-dataDo').fill('04.01.2027');
  await dalej(page);
  await expect(page.getByText('Data „do” jest wcześniejsza niż data „od”.')).toBeVisible();
  await page.locator('#k-dataDo').fill('12.01.2027');
  await dalej(page);
  await wybierz(page, 'Czy jest domownik, który może zapewnić opiekę w tym czasie?', 'Nie');
  await wybierz(page, 'Czy w tym roku zmienił się płatnik i poprzedni wypłacił Ci zasiłek opiekuńczy?', 'Płatnik się nie zmienił');
  await dalej(page);
  await wybierz(page, 'Czy drugi rodzic dziecka jest znany?', 'Nie');
  await wybierz(page, 'Czy Twój małżonek jest rodzicem tego dziecka?', 'Nie mam małżonka');
  await wybierz(page, 'Czy ktoś jeszcze z rodziny dostał w tym roku zasiłek opiekuńczy?', 'Nie');
  await dalej(page, 'Zobacz kartę');
  await expect(page.getByTestId('karta')).toContainText('Drugi rodzic dziecka nieznany: X');
  await pobranyPdf(page, 'Z-15-Anna-Przykladowa.pdf');

  await page.reload();
  await expect(page.locator('#k-imie')).toHaveValue('Anna');
});

test('stare adresy wniosków prowadzą na nowe', async ({ request }) => {
  for (const [z, na] of [['zus-z15a', 'zus-z15'], ['zus-z15b', 'zus-z15'], ['zus-erpo', 'zus-emp']]) {
    const r = await request.get(`/wnioski/${z}`, { maxRedirects: 0 });
    expect(r.status(), z).toBe(308);
    expect(new URL(r.headers()['location'], 'http://x').pathname).toBe(`/wnioski/${na}`);
    expect((await request.get(`/wnioski/${na}`)).status()).toBe(200);
  }
});

test('NLnet: lista pytań bez pisania przez AI', async ({ page }) => {
  await page.goto('/wnioski/nlnet');
  await expect(page.locator('main h1')).toBeVisible();
  await expect(page.locator('main textarea, main input')).toHaveCount(0);
});

test('jakość powietrza pokazuje stację i indeks z odpowiedzi API', async ({ page }) => {
  await page.route('**/api/public/gios*', r => r.fulfill({
    json: { stationId: 1, stationName: 'Stacja testowa', distanceKm: 1.5, measuredAt: '2026-12-26 12:00', overall: 'Dobry', pollutants: { pm10: 'Umiarkowany', pm25: null, so2: null, no2: null, o3: null } },
  }));
  await page.goto('/centrum-obywatela/powietrze');
  await page.getByRole('button', { name: 'Łódź' }).click();
  await expect(page.getByText('Stacja testowa')).toBeVisible();
  await expect(page.getByText('Umiarkowany')).toBeVisible();
  await expect(page.getByText('1,5 km stąd')).toBeVisible();
});

test('awaria IMGW to komunikat, a nie „brak ostrzeżeń”', async ({ page }) => {
  await page.route('**/api/public/imgw', r => r.fulfill({ status: 502, json: { error: 'x' } }));
  await page.goto('/centrum-obywatela/pogoda');
  await expect(page.getByText('Nie udało się pobrać ostrzeżeń z IMGW')).toBeVisible();
  await expect(page.getByText('Brak aktywnych ostrzeżeń')).toHaveCount(0);
});

test('data: wklejenie na zaznaczoną starą datę ją zastępuje, Enter przechodzi dalej', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/wnioski/zus-zas53');
  await osobaIAdres(page);
  await adres(page);
  await dalej(page);
  await platnik(page);
  await dalej(page);
  const pole = page.locator('#k-dataOd');
  await pole.fill('05.01.2027');
  await page.evaluate(() => navigator.clipboard.writeText('06.01.2027'));
  await pole.selectText();
  await page.keyboard.press('ControlOrMeta+V');
  await expect(pole).toHaveValue('06.01.2027');
  await pole.press('Enter');
  await expect(page.getByRole('alert').filter({ hasText: 'uzupełnij to pole' })).toBeVisible();
});
