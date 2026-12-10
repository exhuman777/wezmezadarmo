import { obrazNarzedzia, OG_ROZMIAR } from '../obraz';

export const size = OG_ROZMIAR;
export const contentType = 'image/png';
export const alt = 'Kontrola JPK_KR_PD i zamknięcie roku, wezmezadarmo.com';

export default function OGImage() {
  return obrazNarzedzia('Kontrola JPK_KR_PD i zamknięcie roku', '74 kontrole, sprawozdanie, podatek i e-Sprawozdanie');
}
