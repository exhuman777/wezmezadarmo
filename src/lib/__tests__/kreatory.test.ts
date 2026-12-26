import { describe, expect, it } from 'vitest';
import { PDFDocument } from 'pdf-lib';
import { NextRequest } from 'next/server';
import { POST } from '@/app/api/pdf/route';
import { KREATORY } from '@/lib/wnioski/karty';
import {
  bledyKroku, dataNaLiczbe, nazwaPliku, oczyscDane, polaKreatora, poprawnyNip, poprawnyPesel, sekcjeKarty, tekstKarty,
  widocznePola, type DaneKarty, type Kreator,
} from '@/lib/wnioski/karta';

// Dane zmyślone; PESEL i NIP mają tylko poprawną cyfrę kontrolną.
const PESEL = '44051401359';
const NIP = '1234563218';
const OSOBA: DaneKarty = { imie: 'Łucja', nazwisko: 'Żółć', maPesel: 'tak', pesel: PESEL, nrDomu: '1', kod: '00-001', miejscowosc: 'Łódź' };
const PLATNIK: DaneKarty = { platnikNazwa: 'Firma testowa', platnikNumer: 'nip', platnikNip: NIP };
const OKRES: DaneKarty = { dataOd: '04.01.2027', dataDo: '08.01.2027' };

const KOMPLETNE: Record<string, DaneKarty> = {
  'zus-z15': {
    ...OSOBA, ...PLATNIK, ...OKRES, kto: 'dziecko', osobaImie: 'Jaś', osobaNazwisko: 'Żółć', osobaMaPesel: 'tak', osobaPesel: PESEL, orzeczenie: 'nie',
    domownik: 'nie', zmianaPlatnika: 'bez-zmiany', drugiZnany: 'nie', malzonekRodzic: 'brak', innyCzlonek: 'nie',
  },
  'zus-zas53': { ...OSOBA, ...PLATNIK, ...OKRES, okres: 'w-trakcie', przyczyna: 'nie', marynarz: 'nie' },
  'zus-emp': {
    ...OSOBA, urodzenie: '14.05.1944', nazwiskoRodowe: 'Źdźbło', imieOjca: 'Jan', plec: 'K', innyAdres: 'nie', inneSwiadczenie: 'nie',
    pielegnacyjne: 'nie', praca: 'nie', przychod: 'nie', zagranica: 'nie',
  },
};

const bledy = (k: Kreator, d: DaneKarty) => k.kroki.flatMap(krok => bledyKroku(krok, d).map(b => b.tekst));
const zapytanie = (tresc: unknown) => POST(new NextRequest('https://www.wezmezadarmo.com/api/pdf', { method: 'POST', body: JSON.stringify(tresc) }));

describe('sprawdzanie pól', () => {
  it('PESEL i NIP z cyfrą kontrolną', () => {
    expect(poprawnyPesel(PESEL)).toBe(true);
    expect(poprawnyPesel('44051401358')).toBe(false);
    expect(poprawnyNip('123-456-32-18')).toBe(true);
    expect(poprawnyNip('1234563219')).toBe(false);
  });

  it('data tylko istniejąca, w postaci DD.MM.RRRR', () => {
    expect(dataNaLiczbe('29.02.2028')).toBe(20280229);
    expect(dataNaLiczbe('29.02.2027')).toBeNull();
    expect(dataNaLiczbe('2027-01-05')).toBeNull();
  });
});

describe.each(Object.values(KREATORY).map(k => [k.id, k] as const))('kreator %s', (id, k) => {
  it('klucze pól się nie powtarzają', () => {
    const klucze = polaKreatora(k).map(p => p.klucz);
    expect(new Set(klucze).size).toBe(klucze.length);
  });

  it('komplet odpowiedzi przechodzi bez błędów, puste pola nie', () => {
    expect(bledy(k, oczyscDane(k, KOMPLETNE[id]))).toEqual([]);
    for (const krok of k.kroki) expect(bledyKroku(krok, oczyscDane(k, {})).length, krok.id).toBeGreaterThan(0);
  });

  it('przykładowe dane używają tylko pól, które kreator pokazuje', () => {
    const widoczne = k.kroki.flatMap(krok => widocznePola(krok, KOMPLETNE[id]).map(p => p.klucz));
    expect(Object.keys(KOMPLETNE[id]).filter(klucz => !widoczne.includes(klucz))).toEqual([]);
  });

  it('karta ma wpisane dane i mówi, że nie jest drukiem ZUS', () => {
    const tekst = tekstKarty(k, oczyscDane(k, KOMPLETNE[id]));
    expect(tekst).toContain('Imię: ŁUCJA');
    expect(tekst).toContain(`PESEL: ${PESEL}`);
    expect(tekst).toContain('nie druk ZUS');
    expect(tekst).not.toContain('undefined');
  });

  it('teksty bez podwójnych myślników i długich kresek', () => {
    const tekst = JSON.stringify([k.naglowek, k.opis, k.wstep, k.jakZlozyc, polaKreatora(k), sekcjeKarty(k, oczyscDane(k, {}))]);
    expect(tekst).not.toMatch(/--|—/);
  });

  it('API zwraca PDF, który da się otworzyć', async () => {
    const odp = await zapytanie({ formType: id, data: KOMPLETNE[id] });
    expect(odp.status).toBe(200);
    expect(odp.headers.get('Content-Type')).toBe('application/pdf');
    expect(odp.headers.get('Cache-Control')).toBe('no-store');
    expect(odp.headers.get('Content-Disposition')).toContain(`${k.symbol}-Lucja-Zolc.pdf`);
    expect((await PDFDocument.load(await odp.arrayBuffer())).getPageCount()).toBeGreaterThan(0);
  });
});

describe('Z-15: pytania zależą od tego, kim się opiekujesz', () => {
  const z15 = KREATORY['zus-z15'];
  const klucze = (d: DaneKarty) => z15.kroki.flatMap(krok => widocznePola(krok, d).map(p => p.klucz));

  it('dziecko: pytamy o drugiego rodzica, nie o pokrewieństwo', () => {
    expect(klucze({ kto: 'dziecko' })).toEqual(expect.arrayContaining(['orzeczenie', 'drugiZnany', 'malzonekRodzic']));
    expect(klucze({ kto: 'dziecko' })).not.toContain('pokrewienstwo');
  });

  it('inny członek rodziny: pokrewieństwo i wspólne gospodarstwo', () => {
    const d = { ...KOMPLETNE['zus-z15'], kto: 'inna' };
    expect(klucze(d)).toContain('pokrewienstwo');
    expect(klucze(d)).not.toContain('drugiZnany');
    expect(bledy(z15, d)).toContain('Czy mieszkasz z tą osobą w jednym gospodarstwie domowym?: wybierz odpowiedź.');
  });

  it('koniec opieki przed początkiem to błąd', () => {
    expect(bledy(z15, { ...KOMPLETNE['zus-z15'], dataDo: '01.01.2027' })).toContain('Data „do” jest wcześniejsza niż data „od”.');
  });
});

describe('API PDF: złe żądania', () => {
  it('nieznany typ i brak danych to 400', async () => {
    for (const tresc of [{ formType: 'zus-z15a', data: {} }, { formType: 'constructor', data: {} }, { formType: 'zus-z15' }, null]) {
      expect((await zapytanie(tresc)).status).toBe(400);
    }
  });

  it('nieznane pola i obce typy nie trafiają na kartę', () => {
    const z15 = KREATORY['zus-z15'];
    const d = oczyscDane(z15, { imie: ' Anna\n Maria ', obce: 'x', pesel: 5, nazwisko: 'A'.repeat(500) });
    expect(d.imie).toBe('Anna Maria');
    expect(d.pesel).toBe('');
    expect(d.nazwisko).toHaveLength(300);
    expect(d).not.toHaveProperty('obce');
    expect(nazwaPliku(z15, {})).toBe('Z-15-dane.pdf');
  });
});

describe('Adres i PEL', () => {
  it('„Polska” w polu państwa nie chowa kodu pocztowego', () => {
    const tekst = JSON.stringify(KREATORY['zus-emp'].sekcje({ ...KOMPLETNE['zus-emp'], kod: '00-001', panstwo: 'Polska' }));
    expect(tekst).toContain('Kod pocztowy: 00-001');
  });

  it('PEL z polskimi literami daje PDF', async () => {
    const r = await zapytanie({ formType: 'zus-pel', data: { imie: 'Łucja', nazwisko: 'Żółć' } });
    expect(r.status).toBe(200);
    expect(r.headers.get('content-type')).toContain('pdf');
  });
});
