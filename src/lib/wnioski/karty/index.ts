import type { Kreator } from '../karta';
import { EMP } from './emp';
import { Z15 } from './z15';
import { ZAS53 } from './zas53';

/** Kreatory „karty danych” (strona i API PDF), klucz = slug /wnioski/<id>. */
export const KREATORY: Record<string, Kreator> = Object.fromEntries([Z15, ZAS53, EMP].map(k => [k.id, k]));
