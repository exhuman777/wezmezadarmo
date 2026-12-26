import { describe, it, expect } from 'vitest';
import { PROGRAMS } from '@/data/programs-b2b';

// Wyszukiwarka po NIP porównuje te nazwy z województwem z CEIDG, zapisanym małymi literami z polskimi znakami.
const WOJEWODZTWA = [
  'dolnośląskie', 'kujawsko-pomorskie', 'lubelskie', 'lubuskie', 'łódzkie', 'małopolskie', 'mazowieckie', 'opolskie',
  'podkarpackie', 'podlaskie', 'pomorskie', 'śląskie', 'świętokrzyskie', 'warmińsko-mazurskie', 'wielkopolskie', 'zachodniopomorskie',
];

describe('programy dla firm', () => {
  it('województwa mają nazwy jak w CEIDG', () => {
    for (const p of PROGRAMS) for (const w of p.voivodeships) expect(['all', ...WOJEWODZTWA], p.id).toContain(w);
  });
});
