/**
 * POST /api/pdf {formType, data}
 * PEL: wypełnia urzędowy druk ZUS. Z-15, ZAS-53, EMP: karta z danymi do przepisania (src/lib/wnioski/karta.ts).
 * Nic nie zapisujemy: dane idą tylko do gotowego PDF.
 */

import type { NextRequest } from 'next/server';
import { buildPelPdf, type PelWizardData } from '@/lib/forms/pel-filler';
import { rateLimit } from '@/lib/sources/_helpers';
import { KREATORY } from '@/lib/wnioski/karty';
import { nazwaPliku, oczyscDane, sekcjeKarty } from '@/lib/wnioski/karta';
import { buildTextPdf } from '@/lib/xfa-injector';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const blad = (status: number, error: string) => Response.json({ error }, { status });

async function zbudujPdf(formType: string, data: object): Promise<{ pdf: Buffer; nazwa: string } | null> {
  if (formType === 'zus-pel') {
    const pel = data as PelWizardData;
    const osoba = `${pel.imie || 'X'}-${pel.nazwisko || 'X'}`.replace(/\s+/g, '-').replace(/[^a-zA-Z0-9-]/g, '');
    return { pdf: await buildPelPdf(pel), nazwa: `PEL-${osoba}.pdf` };
  }
  if (!Object.hasOwn(KREATORY, formType)) return null;
  const kreator = KREATORY[formType];
  const dane = oczyscDane(kreator, data);
  const sekcje = sekcjeKarty(kreator, dane).map(s => ({ heading: s.tytul, lines: s.wiersze }));
  return { pdf: await buildTextPdf(kreator.tytulKarty, sekcje), nazwa: nazwaPliku(kreator, dane) };
}

export async function POST(request: NextRequest) {
  const limit = rateLimit('pdf', request, 30, 60 * 60_000); // 30 PDF / h / IP
  if (!limit.ok) return limit.response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return blad(400, 'Invalid JSON');
  }

  const { formType, data } = (body && typeof body === 'object' ? body : {}) as { formType?: unknown; data?: unknown };
  if (typeof formType !== 'string' || !data || typeof data !== 'object') return blad(400, 'Missing formType or data');

  try {
    const wynik = await zbudujPdf(formType, data);
    if (!wynik) return blad(400, 'Unknown formType');
    return new Response(new Uint8Array(wynik.pdf), {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${wynik.nazwa}"`,
        'Cache-Control': 'no-store',
      },
    });
  } catch (err) {
    // Bez treści żądania w logach i w odpowiedzi: są w nim dane osobowe.
    console.error('[api/pdf] error:', err instanceof Error ? err.message : 'unknown');
    return blad(500, 'PDF generation failed');
  }
}
