import { Benefit, BenefitRequirements, UserProfile, MatchResult, BenefitStatus } from './types';
import { getAllBenefits } from './benefits';

/**
 * Świadczenia na trudne chwile: po śmierci bliskiej osoby, przy ciężkiej chorobie dziecka i przy utracie pracy.
 * Zawsze na końcu listy i nigdy w sumie, żeby wynik się od nich nie zaczynał.
 */
export const NA_KONIEC = new Set(['zasilek-pogrzebowy', 'renta-rodzinna', 'renta-wdowia', 'dodatek-sieroty-zupelnej', 'za-zyciem', 'odprawa-pracownicza']);

/** Ile dzieci spełnia warunek wieku świadczenia. Bez warunku wieku liczy się liczba dzieci. */
function pasujaceDzieci(req: NonNullable<BenefitRequirements['dzieci']>, profile: UserProfile): number {
  const { wiekMin, wiekMax } = req;
  if (wiekMin === undefined && wiekMax === undefined) return profile.liczbaDzieci;
  return profile.wiekDzieci.filter(w => w >= (wiekMin ?? 0) && w <= (wiekMax ?? Infinity)).length;
}

/** Pełne miesiące od rejestracji firmy; null, gdy daty nie znamy. */
function miesiaceFirmy(profile: UserProfile, dzis: Date): number | null {
  if (!profile.dataDzialalnosci) return null;
  const od = new Date(profile.dataDzialalnosci);
  if (Number.isNaN(od.getTime())) return null;
  const miesiace = (dzis.getFullYear() - od.getFullYear()) * 12 + dzis.getMonth() - od.getMonth();
  return dzis.getDate() < od.getDate() ? miesiace - 1 : miesiace;
}

function wiekLubOrzeczenie(req: NonNullable<BenefitRequirements['wiekLubOrzeczenie']>, profile: UserProfile): boolean {
  return profile.wiek >= (profile.plec === 'M' ? req.wiekM : req.wiekK) || req.stopnie.includes(profile.niepelnosprawnosc);
}

const ciazaLubNiemowle = (profile: UserProfile) => Boolean(profile.ciaza) || profile.wiekDzieci.some(w => w < 1);

function checkRequirements(benefit: Benefit, profile: UserProfile, dzis: Date): { matched: string[]; failed: string[] } {
  const matched: string[] = [];
  const failed: string[] = [];
  const req = benefit.wymagania;

  if (req.wiekMin !== undefined) {
    if (profile.wiek >= req.wiekMin) matched.push(`Wiek ${profile.wiek} >= ${req.wiekMin}`);
    else failed.push(`Wiek ${profile.wiek} < wymagane ${req.wiekMin}`);
  }
  if (req.wiekMax !== undefined) {
    if (profile.wiek <= req.wiekMax) matched.push(`Wiek ${profile.wiek} <= ${req.wiekMax}`);
    else failed.push(`Wiek ${profile.wiek} > max ${req.wiekMax}`);
  }
  if (req.plec && req.plec !== 'dowolna') {
    if (profile.plec === req.plec) matched.push(`Płeć: ${profile.plec}`);
    else failed.push(`Wymagana płeć: ${req.plec}`);
  }
  if (req.dochodMax !== undefined) {
    if (profile.dochodNaOsobe <= req.dochodMax) matched.push(`Dochód ${profile.dochodNaOsobe} <= ${req.dochodMax}`);
    else failed.push(`Dochód ${profile.dochodNaOsobe} > max ${req.dochodMax}`);
  }
  if (req.dzieci) {
    const qualifyingKids = pasujaceDzieci(req.dzieci, profile);
    const minKids = req.dzieci.min ?? 1;
    if (qualifyingKids >= minKids) matched.push(`Dzieci: ${qualifyingKids} >= ${minKids}`);
    else failed.push(`Wymagane min. ${minKids} dzieci (masz: ${qualifyingKids})`);
  }
  if (req.stanCywilny && req.stanCywilny.length > 0) {
    if (req.stanCywilny.includes(profile.stanCywilny)) matched.push(`Stan cywilny: ${profile.stanCywilny}`);
    else failed.push(`Wymagany stan cywilny: ${req.stanCywilny.join('/')}`);
  }
  if (req.zatrudnienie && req.zatrudnienie.length > 0) {
    if (req.zatrudnienie.includes(profile.zatrudnienie)) matched.push(`Zatrudnienie: ${profile.zatrudnienie}`);
    else failed.push(`Wymagane zatrudnienie: ${req.zatrudnienie.join('/')}`);
  }
  if (req.niepelnosprawnosc && req.niepelnosprawnosc.length > 0) {
    if (req.niepelnosprawnosc.includes(profile.niepelnosprawnosc)) matched.push(`Niepełnosprawność: ${profile.niepelnosprawnosc}`);
    else failed.push(`Wymagana niepełnosprawność: ${req.niepelnosprawnosc.join('/')}`);
  }
  if (req.wiekLubOrzeczenie) {
    if (wiekLubOrzeczenie(req.wiekLubOrzeczenie, profile)) matched.push('Wiek albo orzeczenie o niepełnosprawności: tak');
    else failed.push('Wymagany wiek albo orzeczenie o niepełnosprawności');
  }
  if (req.wlasnosc && req.wlasnosc.length > 0) {
    if (req.wlasnosc.includes(profile.wlasnosc)) matched.push(`Własność: ${profile.wlasnosc}`);
    else failed.push(`Wymagana własność: ${req.wlasnosc.join('/')}`);
  }
  if (req.prowadzDzialalnosc !== undefined) {
    if (profile.prowadzDzialalnosc === req.prowadzDzialalnosc) matched.push('Działalność: tak');
    else failed.push(req.prowadzDzialalnosc ? 'Wymagana działalność gospodarcza' : 'Nie może prowadzić działalności');
  }
  if (req.pierwszaDzialalnosc !== undefined && req.pierwszaDzialalnosc) {
    if (profile.pierwszaDzialalnosc) matched.push('Pierwsza działalność: tak');
    else failed.push('Wymagana pierwsza działalność');
  }
  if (req.ciaza !== undefined && req.ciaza) {
    if (profile.ciaza) matched.push('Ciąża: tak');
    else failed.push('Wymagana ciąża');
  }
  if (req.ciazaLubNiemowle) {
    if (ciazaLubNiemowle(profile)) matched.push('Ciąża albo dziecko do roku: tak');
    else failed.push('Wymagana ciąża albo dziecko do roku');
  }
  if (req.wychowaneCzworo) {
    if (profile.wychowaneCzworo) matched.push('Wychowane co najmniej czworo dzieci: tak');
    else failed.push('Wymagane wychowanie co najmniej czworga dzieci');
  }
  if (req.miesiaceDzialalnosci) {
    const m = miesiaceFirmy(profile, dzis);
    if (m !== null) {
      const { min, max } = req.miesiaceDzialalnosci;
      if (m >= (min ?? 0) && m <= (max ?? Infinity)) matched.push(`Firma działa od ${m} mies.`);
      else failed.push(`Firma działa od ${m} mies., wymagane od ${min ?? 0}${max === undefined ? '' : ` do ${max}`}`);
    }
  }
  if (req.student !== undefined && req.student) {
    if (profile.student) matched.push('Student: tak');
    else failed.push('Wymagany status studenta');
  }
  if (req.emeryt !== undefined && req.emeryt) {
    if (profile.emeryt) matched.push('Emeryt: tak');
    else failed.push('Wymagany status emeryta');
  }
  if (req.rolnik !== undefined && req.rolnik) {
    if (profile.rolnik) matched.push('Rolnik: tak');
    else failed.push('Wymagany status rolnika');
  }
  if (req.bezrobotnyZarejestrowany !== undefined && req.bezrobotnyZarejestrowany) {
    if (profile.bezrobotnyZarejestrowany) matched.push('Zarejestrowany bezrobotny: tak');
    else failed.push('Wymagana rejestracja w PUP');
  }
  if (req.statusWdowiec !== undefined && req.statusWdowiec) {
    if (profile.stanCywilny === 'wdowiec') matched.push('Wdowiec/wdowa: tak');
    else failed.push('Wymagany status wdowca/wdowy');
  }

  return { matched, failed };
}

export function matchBenefits(profile: UserProfile, dzis: Date = new Date()): MatchResult[] {
  const results: MatchResult[] = [];
  const allBenefits = getAllBenefits();

  for (const benefit of allBenefits) {
    if (benefit.zakonczony) continue;
    const { matched, failed } = checkRequirements(benefit, profile, dzis);
    const totalCriteria = matched.length + failed.length;

    // Skip benefits with hard failures -- binary flags and demographic criteria
    const req = benefit.wymagania;
    if (req.plec && req.plec !== 'dowolna' && profile.plec !== req.plec) continue;
    if (req.wiekMin !== undefined && profile.wiek < req.wiekMin) continue;
    if (req.wiekMax !== undefined && profile.wiek > req.wiekMax) continue;
    if (req.dzieci && req.dzieci.min && pasujaceDzieci(req.dzieci, profile) < req.dzieci.min) continue;
    if (req.wychowaneCzworo && !profile.wychowaneCzworo) continue;
    if (req.miesiaceDzialalnosci) {
      const m = miesiaceFirmy(profile, dzis);
      if (m !== null && (m < (req.miesiaceDzialalnosci.min ?? 0) || m > (req.miesiaceDzialalnosci.max ?? Infinity))) continue;
    }
    if (req.wiekLubOrzeczenie && !wiekLubOrzeczenie(req.wiekLubOrzeczenie, profile)) continue;
    if (req.rolnik && !profile.rolnik) continue;
    if (req.emeryt && !profile.emeryt) continue;
    if (req.statusWdowiec && profile.stanCywilny !== 'wdowiec') continue;
    if (req.dochodMax !== undefined && profile.dochodNaOsobe > req.dochodMax) continue;
    if (req.student && !profile.student) continue;
    if (req.bezrobotnyZarejestrowany && !profile.bezrobotnyZarejestrowany) continue;
    if (req.ciaza && !profile.ciaza) continue;
    if (req.ciazaLubNiemowle && !ciazaLubNiemowle(profile)) continue;

    let status: BenefitStatus;
    const warnings: string[] = [];

    if (totalCriteria === 0) {
      // No verifiable criteria -- can't confirm eligibility from profile alone
      status = 'MOZLIWE';
      warnings.push('Wymaga indywidualnej weryfikacji: brak danych do automatycznego sprawdzenia');
    } else if (failed.length === 0) {
      status = 'PRZYSLUGUJE';
    } else if (failed.length <= 1 && totalCriteria > 2) {
      status = 'MOZLIWE';
      warnings.push(...failed.map(f => `Wymaga weryfikacji: ${f}`));
    } else {
      status = 'NIE_PRZYSLUGUJE';
    }

    // Warunek, o który kalkulator nie pyta: nigdy nie mówimy wtedy „pewne”.
    if (benefit.warunekDodatkowy && status !== 'NIE_PRZYSLUGUJE') {
      status = 'MOZLIWE';
      warnings.unshift(`Sprawdź warunek: ${benefit.warunekDodatkowy}`);
    }

    for (const wyk of benefit.wykluczenia) {
      warnings.push(`Sprawdź wykluczenie: ${wyk.opis}`);
    }

    if (status !== 'NIE_PRZYSLUGUJE') {
      results.push({
        benefit, status,
        confidence: status === 'PRZYSLUGUJE' && warnings.length === 0 ? 'WYSOKA' : 'SREDNIA',
        matchedCriteria: matched, failedCriteria: failed, warnings,
      });
    }
  }

  // Świadczenia na trudne chwile (NA_KONIEC) zawsze na końcu listy.
  results.sort((a, b) =>
    Number(NA_KONIEC.has(a.benefit.id)) - Number(NA_KONIEC.has(b.benefit.id))
    || (b.benefit.kwotaMax ?? 0) - (a.benefit.kwotaMax ?? 0));
  return results;
}
