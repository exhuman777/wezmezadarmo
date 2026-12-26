// Kalkulator na stronie głównej: każde świadczenie z bazy musi dać się znaleźć odpowiedziami z formularza,
// a świadczenie z warunkiem, o który nie pytamy, nigdy nie jest „pewne”.
import { describe, expect, it } from 'vitest';
import { getAllBenefits } from '@/engine/benefits';
import { matchBenefits } from '@/engine/matcher';
import type { BenefitRequirements, UserProfile } from '@/engine/types';
import { pelnyProfil, PYTANIA, pytaniaDla, zapiszOdpowiedz } from '@/lib/kalkulator';
import { podsumujWynik } from '@/lib/podsumowanieWyniku';

const AKTYWNE = getAllBenefits().filter(b => !b.zakonczony);
const wartosci = (klucz: keyof UserProfile) => [...new Set(PYTANIA.filter(q => q.profileKey === klucz).flatMap(q => q.options.map(o => o.value)))];

type Odpowiedzi = Record<string, string>;

/** Przechodzi formularz jak osoba na stronie: po kolei, tylko pytania dla niej. Bez odpowiedzi w `odp` bierze pierwszą, kilka zaznaczonych: po przecinku. */
function wypelnij(start: Pick<UserProfile, 'wiek' | 'plec'> & Partial<UserProfile>, odp: Odpowiedzi = {}) {
  let profil: Partial<UserProfile> = { ...start };
  const zadane: string[] = [];
  for (let krok = 0; krok < pytaniaDla(profil).length; krok++) {
    const q = pytaniaDla(profil)[krok];
    zadane.push(q.id);
    const wybor = odp[q.id] ?? q.options[0].value;
    const zaznaczone = wybor.split(',');
    for (const z of zaznaczone) expect(q.options.map(o => o.value), `odpowiedź ${z} w pytaniu ${q.id}`).toContain(z);
    expect(zaznaczone.length, q.id).toBeLessThanOrEqual(q.ileNajwyzej?.(profil) ?? 1);
    profil = zapiszOdpowiedz(profil, q.profileKey, wybor);
  }
  return { zadane, profil: pelnyProfil(profil) };
}
const wynikIds = (p: UserProfile) => matchBenefits(p).map(m => m.benefit.id);

describe('każde świadczenie da się znaleźć', () => {
  it('odpowiedzi formularza pokrywają wartości, których szukają wymagania', () => {
    const slowniki = ['zatrudnienie', 'wlasnosc', 'niepelnosprawnosc', 'stanCywilny'] as const satisfies readonly (keyof BenefitRequirements)[];
    for (const klucz of slowniki) {
      const znane = new Set(wartosci(klucz));
      for (const b of AKTYWNE) {
        const szukane = b.wymagania[klucz] ?? [];
        if (szukane.length) expect(szukane.some(w => znane.has(w)), `${b.id}: ${klucz} ${szukane.join('/')} nie występuje w odpowiedziach`).toBe(true);
      }
    }
  });

  it('każde aktywne świadczenie pojawia się przy jakichś odpowiedziach', () => {
    const znalezione = new Set<string>();
    const sytuacje: Odpowiedzi[] = [];
    for (const zatrudnienie of wartosci('zatrudnienie')) {
      for (const wiek of wartosci('wiekDzieci')) {
        for (const [niepelnosprawnosc, wlasnosc] of [['brak', 'dom'], ['umiarkowany', 'mieszkanie'], ['znaczny', 'wynajem']]) {
          for (const tak of ['false', 'true']) {
            sytuacje.push({
              zatrudnienie, wiekDziecka: wiek, wiekDzieci: wiek, niepelnosprawnosc, wlasnosc, liczbaDzieci: tak === 'true' ? '4' : '1',
              stanCywilny: tak === 'true' ? 'wdowiec' : 'malzenstwo', wychowaneCzworo: tak, ciaza: tak, student: tak, rolnik: tak, bezrobotnyZarejestrowany: tak, dochodMiesiecznie: '1500',
            });
          }
        }
      }
    }
    for (const plec of ['K', 'M'] as const) for (const wiek of [10, 19, 24, 35, 50, 62, 67, 76, 101]) {
      for (const s of sytuacje) for (const id of wynikIds(wypelnij({ wiek, plec }, s).profil)) znalezione.add(id);
    }
    expect(AKTYWNE.map(b => b.id).filter(id => !znalezione.has(id))).toEqual([]);
  });

  it('trzy świadczenia, które wcześniej nie mogły się pojawić', () => {
    const rodzic = wynikIds(wypelnij({ wiek: 34, plec: 'K' }, { liczbaDzieci: '1', wiekDziecka: '1', wlasnosc: 'dom' }).profil);
    expect(rodzic).toEqual(expect.arrayContaining(['ulga-termomodernizacyjna', 'aktywni-rodzice-w-pracy', 'odprawa-pracownicza']));
  });

  it('własna firma bez NIP też daje ulgi dla firm', () => {
    const { profil } = wypelnij({ wiek: 40, plec: 'M' }, { zatrudnienie: 'dzialalnosc' });
    expect(profil.prowadzDzialalnosc).toBe(true);
    expect(wynikIds(profil)).toEqual(expect.arrayContaining(['ulga-na-start', 'wakacje-skladkowe', 'maly-zus-plus']));
  });
});

describe('wiek dzieci', () => {
  const dopasowane = (wiekDzieci: string, zatrudnienie = 'umowa_o_prace', reszta: Odpowiedzi = {}) =>
    matchBenefits(wypelnij({ wiek: 34, plec: 'K' }, {
      liczbaDzieci: String(wiekDzieci.split(',').length), wiekDziecka: wiekDzieci, wiekDzieci, dochodMiesiecznie: '1500', zatrudnienie, ...reszta,
    }).profil);
  const wyniki = (wiekDzieci: string, zatrudnienie?: string, reszta?: Odpowiedzi) => dopasowane(wiekDzieci, zatrudnienie, reszta).map(m => m.benefit.id);

  it('świadczenia dla najmłodszych pojawiają się tylko przy małym dziecku', () => {
    expect(wyniki('0')).toContain('becikowe');
    expect(wyniki('1')).not.toContain('becikowe');
    expect(wyniki('1')).toContain('aktywni-rodzice-w-pracy');
    for (const wiek of ['5', '6', '17']) for (const id of ['becikowe', 'aktywni-rodzice-w-pracy', 'aktywnie-w-zlobku']) expect(wyniki(wiek)).not.toContain(id);
    // żłobek do końca roku szkolnego, w którym dziecko kończy 3 lata
    for (const wiek of ['0', '1', '3']) expect(wyniki(wiek)).toContain('aktywnie-w-zlobku');
    // sześciolatek może już chodzić do pierwszej klasy
    for (const wiek of ['6', '17']) expect(wyniki(wiek)).toContain('dobry-start');
    for (const wiek of ['0', '1', '3', '5']) expect(wyniki(wiek)).not.toContain('dobry-start');
    for (const wiek of wartosci('wiekDzieci')) expect(wyniki(wiek)).toContain('800-plus');
  });

  it('przy kilkorgu dzieci liczy się wiek każdego z nich', () => {
    expect(wyniki('0,1')).toEqual(expect.arrayContaining(['becikowe', 'aktywni-rodzice-w-pracy', 'aktywnie-w-domu']));
    expect(wyniki('0,1')).not.toContain('dobry-start');
    expect(wyniki('1,17')).toEqual(expect.arrayContaining(['aktywni-rodzice-w-pracy', 'dobry-start']));
  });

  it('rodzic niemowlęcia widzi zasiłek macierzyński także bez ciąży w domu, a warunek jest wypisany', () => {
    expect(wyniki('0', 'umowa_o_prace')).toContain('zasilek-macierzynski');
    expect(wyniki('0', 'umowa_o_prace')).not.toContain('kosiniakowe');
    for (const praca of ['umowa_zlecenie', 'dzialalnosc']) expect(wyniki('0', praca)).toEqual(expect.arrayContaining(['zasilek-macierzynski', 'kosiniakowe']));
    expect(wyniki('0', 'rolnik', { rolnik: 'true' })).toEqual(expect.arrayContaining(['zasilek-macierzynski-krus', 'kosiniakowe']));
    expect(wyniki('1', 'umowa_o_prace')).not.toContain('zasilek-macierzynski');
  });

  it('becikowe i Dobry Start mają warunek, więc nie są „pewne” i nie wchodzą do sumy', () => {
    const status = (wiek: string, id: string) => dopasowane(wiek).find(m => m.benefit.id === id)?.status;
    expect(status('0', 'becikowe')).toBe('MOZLIWE');
    expect(status('17', 'dobry-start')).toBe('MOZLIWE');
  });

  it('dzieci więcej niż zaznaczonych przedziałów, a nowa liczba dzieci kasuje wcześniejszy wiek', () => {
    let p = zapiszOdpowiedz({ wiek: 34, plec: 'K' }, 'liczbaDzieci', '3');
    p = zapiszOdpowiedz(p, 'wiekDzieci', '5,1');
    expect(p.wiekDzieci).toEqual([1, 5, 5]);
    p = zapiszOdpowiedz(p, 'liczbaDzieci', '1');
    expect(p.wiekDzieci).toBeUndefined();
    expect(pelnyProfil(p).wiekDzieci).toEqual([17]);
    p = zapiszOdpowiedz(p, 'liczbaDzieci', '0');
    expect(pelnyProfil(p).wiekDzieci).toEqual([]);
    // „4 lub więcej”: można zaznaczyć więcej przedziałów niż 4
    p = zapiszOdpowiedz(zapiszOdpowiedz(p, 'liczbaDzieci', '4'), 'wiekDzieci', '0,1,3,5,17');
    expect(pelnyProfil(p).wiekDzieci).toEqual([0, 1, 3, 5, 17]);
  });

  it('dochód na osobę liczy się od nowa po zmianie liczby dzieci', () => {
    let p = zapiszOdpowiedz({ wiek: 34, plec: 'K', stanCywilny: 'malzenstwo' }, 'dochodMiesiecznie', '3000');
    expect(p.dochodNaOsobe).toBe(1500);
    p = zapiszOdpowiedz(p, 'liczbaDzieci', '1');
    expect(p.dochodNaOsobe).toBe(1000);
  });
});

describe('pytania warunkowe', () => {
  it('gospodarstwo rolne to nie firma w ZUS', () => {
    const { profil } = wypelnij({ wiek: 45, plec: 'M' }, { zatrudnienie: 'rolnik', rolnik: 'true' });
    expect(profil.prowadzDzialalnosc).toBe(false);
    for (const id of ['ulga-na-start', 'maly-zus-plus', 'wakacje-skladkowe']) expect(wynikIds(profil)).not.toContain(id);
  });

  it('o wiek dziecka pytamy tylko rodziców, o czworo dzieci tylko od wieku z ustawy', () => {
    const zadane = (wiek: number, plec: 'K' | 'M', odp: Odpowiedzi = {}) => wypelnij({ wiek, plec }, odp).zadane;
    expect(zadane(34, 'K').filter(id => id.startsWith('wiek'))).toEqual([]);
    expect(zadane(34, 'K', { liczbaDzieci: '1' }).filter(id => id.startsWith('wiek'))).toEqual(['wiekDziecka']);
    expect(zadane(34, 'K', { liczbaDzieci: '2' }).filter(id => id.startsWith('wiek'))).toEqual(['wiekDzieci']);
    expect(zadane(59, 'K')).not.toContain('wychowaneCzworo');
    expect(zadane(60, 'K')).toContain('wychowaneCzworo');
    expect(zadane(64, 'M')).not.toContain('wychowaneCzworo');
    expect(zadane(65, 'M')).toContain('wychowaneCzworo');
  });

  it('Mama 4+ jest w wyniku tylko przy odpowiedzi „Tak”', () => {
    expect(wynikIds(wypelnij({ wiek: 67, plec: 'K' }, { wychowaneCzworo: 'true' }).profil)).toContain('mama-4-plus');
    expect(wynikIds(wypelnij({ wiek: 67, plec: 'K' }).profil)).not.toContain('mama-4-plus');
  });

  it('pytanie warunkowe stoi za tym, od którego zależy', () => {
    const id = PYTANIA.map(q => q.id);
    expect(id.indexOf('wiekDziecka')).toBe(id.indexOf('liczbaDzieci') + 1);
    expect(id.indexOf('wiekDzieci')).toBe(id.indexOf('liczbaDzieci') + 2);
    expect(new Set(id).size).toBe(id.length);
  });
});

describe('warunek, o który nie pytamy', () => {
  it('świadczenie nie jest „pewne”, a warunek jest pierwszym ostrzeżeniem', () => {
    const zWarunkiem = AKTYWNE.filter(b => b.warunekDodatkowy);
    expect(zWarunkiem.length).toBeGreaterThan(10);
    for (const start of [{ wiek: 34, plec: 'K' as const }, { wiek: 67, plec: 'M' as const }]) {
      for (const zatrudnienie of wartosci('zatrudnienie')) {
        const { profil } = wypelnij(start, { liczbaDzieci: '4', wiekDzieci: '1', wlasnosc: 'dom', wychowaneCzworo: 'true', zatrudnienie });
        for (const m of matchBenefits(profil).filter(x => x.benefit.warunekDodatkowy)) {
          expect(m.status, m.benefit.id).toBe('MOZLIWE');
          expect(m.warnings[0]).toBe(`Sprawdź warunek: ${m.benefit.warunekDodatkowy}`);
        }
      }
    }
  });

  it('do sumy na górze wyniku wchodzą tylko świadczenia bez takiego warunku', () => {
    const { profil } = wypelnij({ wiek: 34, plec: 'K' }, { liczbaDzieci: '1', wiekDziecka: '1', wlasnosc: 'dom' });
    const wyniki = matchBenefits(profil);
    const bezWarunku = wyniki.filter(m => !m.benefit.warunekDodatkowy);
    expect(bezWarunku.length).toBeLessThan(wyniki.length);
    const suma = podsumujWynik(wyniki);
    const sumaBez = podsumujWynik(bezWarunku);
    expect([suma.miesiecznie, suma.jednorazowo, suma.pewne]).toEqual([sumaBez.miesiecznie, sumaBez.jednorazowo, sumaBez.pewne]);
  });

  it('tekst warunku jest po polsku i bez podwójnego myślnika', () => {
    for (const b of AKTYWNE.filter(x => x.warunekDodatkowy)) {
      expect(b.warunekDodatkowy, b.id).not.toMatch(/--|—|\.$/);
      expect(b.warunekDodatkowy, b.id).toMatch(/[ąęóśźżćńł]/);
    }
  });
});
