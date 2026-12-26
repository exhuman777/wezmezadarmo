import { describe, it, expect } from 'vitest';
import { matchBenefits } from '../matcher';
import { UserProfile } from '../types';

const base: UserProfile = {
  wiek: 35, plec: 'M', stanCywilny: 'wolny', liczbaDzieci: 0,
  wiekDzieci: [], dochodMiesiecznie: 5000, dochodNaOsobe: 5000,
  zatrudnienie: 'umowa_o_prace', niepelnosprawnosc: 'brak',
  wlasnosc: 'wynajem', wojewodztwo: 'mazowieckie',
  prowadzDzialalnosc: false, pierwszaDzialalnosc: false,
};

describe('edge cases from spec', () => {
  it('edge 1: ulga na start -- zależy od wieku firmy, a bez daty rejestracji jest „możliwa”', () => {
    const dzis = new Date('2026-12-26');
    const ulga = (dataDzialalnosci?: string) =>
      matchBenefits({ ...base, prowadzDzialalnosc: true, dataDzialalnosci }, dzis).find(r => r.benefit.id === 'ulga-na-start');
    expect(ulga('2026-10-01')?.status).toBe('MOZLIWE');
    expect(ulga('2020-01-15')).toBeUndefined();
    expect(ulga()?.status).toBe('MOZLIWE');
    expect(matchBenefits(base, dzis).find(r => r.benefit.id === 'ulga-na-start')).toBeUndefined();
  });

  it('preferencyjny ZUS -- do 30 miesięcy od rejestracji firmy', () => {
    const dzis = new Date('2026-12-26');
    const pref = (dataDzialalnosci: string) =>
      matchBenefits({ ...base, prowadzDzialalnosc: true, dataDzialalnosci }, dzis).some(r => r.benefit.id === 'preferencyjny-zus');
    expect(pref('2025-01-10')).toBe(true);
    expect(pref('2024-05-10')).toBe(false);
  });

  it('edge 2: becikowe -- income just above threshold', () => {
    const above = { ...base, liczbaDzieci: 1, wiekDzieci: [0], dochodNaOsobe: 1923 };
    const results = matchBenefits(above);
    const becikowe = results.find(r => r.benefit.id === 'becikowe');
    expect(becikowe).toBeUndefined();
  });

  it('edge 2: becikowe -- income just below threshold', () => {
    const below = { ...base, liczbaDzieci: 1, wiekDzieci: [0], dochodNaOsobe: 1922 };
    const results = matchBenefits(below);
    const becikowe = results.find(r => r.benefit.id === 'becikowe');
    expect(becikowe).toBeDefined();
    // dochód pasuje, zostaje warunek opieki medycznej od 10. tygodnia ciąży (warunekDodatkowy)
    expect(becikowe!.status).toBe('MOZLIWE');
  });

  it('edge 5: ulga termomodernizacyjna -- tylko dla właściciela domu', () => {
    const flat = { ...base, wlasnosc: 'mieszkanie' };
    const results = matchBenefits(flat);
    const termo = results.find(r => r.benefit.id === 'ulga-termomodernizacyjna');
    expect(termo).toBeUndefined();
  });

  it('edge 5: ulga termomodernizacyjna -- własny dom pasuje, z warunkiem do sprawdzenia', () => {
    const house = { ...base, wlasnosc: 'dom' };
    const results = matchBenefits(house);
    const termo = results.find(r => r.benefit.id === 'ulga-termomodernizacyjna');
    expect(termo?.status).toBe('MOZLIWE');
  });

  it('edge 9: kosiniakowe -- matches unemployed pregnant woman', () => {
    const mama = { ...base, plec: 'K' as const, zatrudnienie: 'bezrobotny', ciaza: true };
    const results = matchBenefits(mama);
    const kos = results.find(r => r.benefit.id === 'kosiniakowe');
    expect(kos).toBeDefined();
  });

  it('edge 9: kosiniakowe -- does not match employed woman', () => {
    const employed = { ...base, plec: 'K' as const, zatrudnienie: 'umowa_o_prace', ciaza: true };
    const results = matchBenefits(employed);
    const kos = results.find(r => r.benefit.id === 'kosiniakowe');
    expect(kos).toBeUndefined();
  });

  it('universal benefits match everyone', () => {
    const results = matchBenefits(base);
    const opp = results.find(r => r.benefit.id === 'opp-1-5-procent');
    expect(opp).toBeDefined();
  });

  it('disability benefits require disability status', () => {
    const results = matchBenefits(base);
    const sw = results.find(r => r.benefit.id === 'swiadczenie-wspierajace');
    expect(sw).toBeUndefined();
  });

  it('disability benefits match with correct status', () => {
    const disabled = { ...base, niepelnosprawnosc: 'znaczny' };
    const results = matchBenefits(disabled);
    const sw = results.find(r => r.benefit.id === 'swiadczenie-wspierajace');
    expect(sw).toBeDefined();
  });

  it('wiek ALBO orzeczenie: opieka w miejscu zamieszkania od 75 lat albo ze stopniem umiarkowanym lub znacznym', () => {
    const wymagane = matchBenefits({ ...base, wiek: 75 }).filter(r => r.benefit.wymagania.wiekLubOrzeczenie).map(r => r.benefit.id);
    expect(wymagane.length).toBeGreaterThan(0);
    for (const id of wymagane) {
      const jest = (profil: Partial<UserProfile>) => matchBenefits({ ...base, ...profil }).some(r => r.benefit.id === id);
      expect(jest({ wiek: 40 }), id).toBe(false);
      expect(jest({ wiek: 40, niepelnosprawnosc: 'lekki' }), id).toBe(false);
      expect(jest({ wiek: 40, niepelnosprawnosc: 'umiarkowany' }), id).toBe(true);
      expect(jest({ wiek: 40, niepelnosprawnosc: 'znaczny' }), id).toBe(true);
    }
  });

  it('renta wdowia tylko dla wdowca albo wdowy, kredyt studencki tylko do progu dochodu', () => {
    const jest = (id: string, profil: Partial<UserProfile>) => matchBenefits({ ...base, ...profil }).some(r => r.benefit.id === id);
    const senior: Partial<UserProfile> = { wiek: 68, emeryt: true };
    expect(jest('renta-wdowia', { ...senior, stanCywilny: 'wolny' })).toBe(false);
    expect(jest('renta-wdowia', { ...senior, stanCywilny: 'wdowiec' })).toBe(true);
    const student: Partial<UserProfile> = { wiek: 20, student: true };
    expect(jest('kredyt-studencki', { ...student, dochodNaOsobe: 9000 })).toBe(false);
    expect(jest('kredyt-studencki', { ...student, dochodNaOsobe: 2000 })).toBe(true);
  });

  it('dodatek pielęgnacyjny liczy się do sumy raz, także u emeryta z KRUS', () => {
    const wynik = matchBenefits({ ...base, wiek: 78, emeryt: true, rolnik: true });
    expect(wynik.find(r => r.benefit.id === 'dodatek-pielegnacyjny')?.status).toBe('PRZYSLUGUJE');
    expect(wynik.find(r => r.benefit.id === 'dodatek-pielegnacyjny-krus')?.status).toBe('MOZLIWE');
  });
});
