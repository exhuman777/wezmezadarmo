'use client';

import { useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { DateInput } from '@/components/DateInput';
import { FormChatWidget } from '@/components/FormChatWidget';
import { PrefillBanner } from '@/components/PrefillBanner';
import { useFormPrefill } from '@/lib/wnioski/useFormPrefill';
import { KREATORY } from '@/lib/wnioski/karty';
import {
  bledyKroku, nazwaPliku, oczyscDane, pusteDane, sekcjeKarty, tekstKarty, widocznePola, wymaganePole,
  type BladPola, type DaneKarty, type Pole,
} from '@/lib/wnioski/karta';

type Komunikat = { rodzaj: 'dobrze' | 'blad'; tekst: string } | null;

/** Kreator karty z danymi do wniosku ZUS: kroki z opisu w src/lib/wnioski/karty, na końcu podgląd, PDF i kopiowanie. */
export function KreatorKarty({ id }: { id: string }) {
  const kreator = KREATORY[id];
  const puste = useMemo(() => pusteDane(kreator), [kreator]);
  const { data, setData, prefillStatus, prefillCount, isLoggedIn, clearSaved } = useFormPrefill<DaneKarty>(kreator.id, puste, {});
  const [nr, setNr] = useState(0);
  const [bledy, setBledy] = useState<BladPola[]>([]);
  const [komunikat, setKomunikat] = useState<Komunikat>(null);
  const [tworzyPdf, setTworzyPdf] = useState(false);
  const naglowek = useRef<HTMLHeadingElement>(null);

  const krok = kreator.kroki[nr];
  const ileKrokow = kreator.kroki.length + 1;
  const ustaw = (klucz: string, wartosc: string) => setData(d => ({ ...d, [klucz]: wartosc }));

  const idzDo = (nowy: number) => {
    setBledy([]);
    setKomunikat(null);
    setNr(nowy);
    requestAnimationFrame(() => {
      naglowek.current?.focus({ preventScroll: true });
      naglowek.current?.scrollIntoView({ block: 'start' });
    });
  };

  const dalej = (e: React.FormEvent) => {
    e.preventDefault();
    const nowe = bledyKroku(krok, data);
    if (nowe.length === 0) {
      idzDo(nr + 1);
      return;
    }
    setBledy(nowe);
    const pierwszy = nowe.find(b => b.klucz)?.klucz;
    if (pierwszy) requestAnimationFrame(() => document.getElementById(`k-${pierwszy}`)?.focus());
  };

  const pobierzPdf = async () => {
    setTworzyPdf(true);
    setKomunikat(null);
    try {
      const odpowiedz = await fetch('/api/pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ formType: kreator.id, data }),
      });
      if (!odpowiedz.ok) throw new Error(String(odpowiedz.status));
      const adres = URL.createObjectURL(await odpowiedz.blob());
      const a = document.createElement('a');
      a.href = adres;
      a.download = nazwaPliku(kreator, data);
      a.click();
      URL.revokeObjectURL(adres);
    } catch {
      setKomunikat({ rodzaj: 'blad', tekst: 'Nie udało się zrobić PDF. Skopiuj tekst karty albo spróbuj za chwilę.' });
    }
    setTworzyPdf(false);
  };

  const kopiuj = async () => {
    try {
      await navigator.clipboard.writeText(tekstKarty(kreator, oczyscDane(kreator, data)));
      setKomunikat({ rodzaj: 'dobrze', tekst: 'Skopiowano.' });
    } catch {
      setKomunikat({ rodzaj: 'blad', tekst: 'Przeglądarka nie pozwoliła skopiować. Pobierz PDF.' });
    }
  };

  const odNowa = () => {
    clearSaved();
    setData(puste);
    idzDo(0);
  };

  return (
    <main className="prosta">
      <section className="prosta-blok">
        <p className="etykieta">ZUS, {kreator.symbol}</p>
        <h1>{kreator.naglowek}</h1>
        <p className="pod">{kreator.opis}</p>
        <p className="mala" style={{ marginTop: 12 }}>
          <Link href="/wnioski">Wszystkie wnioski</Link>
        </p>
      </section>

      <section className="prosta-blok">
        <p className="etykieta">Krok {nr + 1} z {ileKrokow}</p>
        <h2 ref={naglowek} tabIndex={-1} style={{ scrollMarginTop: 'calc(var(--wzd-glowka, 64px) + 16px)', outline: 'none' }}>
          {krok ? krok.tytul : 'Twoja karta'}
        </h2>
        {krok ? (
          <>
            {krok.opis && <p className="pod">{krok.opis}</p>}
            {nr === 0 && <PrefillBanner status={prefillStatus} count={prefillCount} isLoggedIn={isLoggedIn} />}
            <form onSubmit={dalej} noValidate style={{ display: 'grid', gap: 20, marginTop: 20 }}>
              {widocznePola(krok, data).map(pole => (
                <PoleKarty key={pole.klucz} pole={pole} wymagane={wymaganePole(pole, data)} wartosc={data[pole.klucz] ?? ''} blad={bledy.some(b => b.klucz === pole.klucz)} ustaw={w => ustaw(pole.klucz, w)} />
              ))}
              {bledy.length > 0 && (
                <ul role="alert" style={{ margin: 0, padding: '12px 16px', listStyle: 'none', border: '1px solid var(--rdza)', color: 'var(--rdza)' }}>
                  {bledy.map(b => <li key={b.tekst}>{b.tekst}</li>)}
                </ul>
              )}
              <div className="przyciski">
                {nr > 0 && <button type="button" className="btn btn-ghost" onClick={() => idzDo(nr - 1)}>Wstecz</button>}
                <button type="submit" className="btn btn-primary">{nr === kreator.kroki.length - 1 ? 'Zobacz kartę' : 'Dalej'}</button>
              </div>
            </form>
          </>
        ) : (
          <>
            <p className="pod">Sprawdź dane i przepisz je do druku {kreator.symbol} albo do wniosku w eZUS.</p>
            <div className="przyciski">
              <button type="button" className="btn btn-primary" disabled={tworzyPdf} onClick={() => { void pobierzPdf(); }}>{tworzyPdf ? 'Tworzę PDF…' : 'Pobierz PDF'}</button>
              <button type="button" className="btn btn-ghost" onClick={() => { void kopiuj(); }}>Kopiuj tekst</button>
              <button type="button" className="btn btn-ghost" onClick={() => idzDo(nr - 1)}>Popraw dane</button>
            </div>
            <p role="status" className="mala" style={{ minHeight: 22, marginTop: 10, color: komunikat?.rodzaj === 'blad' ? 'var(--rdza)' : undefined }}>{komunikat?.tekst}</p>
            <PodgladKarty id={kreator.id} dane={data} />
            <ul className="linki">
              {kreator.linki.map(l => (
                <li key={l.adres}><a href={l.adres} target="_blank" rel="noopener noreferrer">{l.etykieta}</a></li>
              ))}
            </ul>
            <div className="przyciski">
              <button type="button" className="btn btn-ghost" style={{ flex: '0 0 auto' }} onClick={odNowa}>Wyczyść i zacznij od nowa</button>
            </div>
          </>
        )}
      </section>

      <section className="prosta-blok">
        <h2>Zanim wypełnisz</h2>
        <ul className="lista">
          {kreator.wstep.map(w => <li key={w.tytul}><b>{w.tytul}</b><br />{w.tresc}</li>)}
        </ul>
      </section>

      <section className="prosta-blok">
        <h2>Prywatność</h2>
        <p className="pod">
          Twoje dane zostają w tej karcie przeglądarki i znikają po jej zamknięciu. Na serwer trafiają tylko na chwilę, gdy pobierasz PDF.{' '}
          <Link href="/polityka-prywatnosci">Polityka prywatności</Link>.
        </p>
      </section>

      <FormChatWidget formType={kreator.id} />
    </main>
  );
}

function PoleKarty({ pole, wymagane, wartosc, blad, ustaw }: { pole: Pole; wymagane: boolean; wartosc: string; blad: boolean; ustaw: (w: string) => void }) {
  const id = `k-${pole.klucz}`;
  const opisId = pole.podpowiedz ? `${id}-opis` : undefined;
  const etykieta = wymagane ? pole.etykieta : `${pole.etykieta} (nieobowiązkowe)`;
  const podpowiedz = pole.podpowiedz && <p id={opisId} className="mala" style={{ margin: 0 }}>{pole.podpowiedz}</p>;

  if (pole.typ === 'wybor') {
    return (
      <div className="pole" role="group" aria-labelledby={`${id}-nazwa`} aria-describedby={opisId}>
        <span className="pole-etykieta" id={`${id}-nazwa`}>{etykieta}</span>
        {podpowiedz}
        <div className="filtry" style={{ marginTop: 4 }}>
          {pole.opcje.map((o, i) => (
            <button key={o.wartosc} type="button" id={i === 0 ? id : undefined} className="filtr" aria-pressed={wartosc === o.wartosc} onClick={() => ustaw(wartosc === o.wartosc ? '' : o.wartosc)}>
              {o.etykieta}
            </button>
          ))}
        </div>
      </div>
    );
  }

  const cyfry = pole.typ === 'tekst' && pole.rodzaj !== undefined && pole.rodzaj !== 'kod' && pole.rodzaj !== 'rachunek';
  return (
    <div className="pole">
      <label htmlFor={id}>{etykieta}</label>
      {podpowiedz}
      {pole.typ === 'data' ? (
        <DateInput id={id} opisId={opisId} bledne={blad} className="pole-wejscie" value={wartosc} onChange={ustaw} />
      ) : (
        <input
          id={id} className="pole-wejscie" value={wartosc} onChange={e => ustaw(e.target.value)} placeholder={pole.przyklad}
          inputMode={cyfry ? 'numeric' : undefined} maxLength={300} autoComplete="off" aria-describedby={opisId} aria-invalid={blad || undefined}
        />
      )}
    </div>
  );
}

function PodgladKarty({ id, dane }: { id: string; dane: DaneKarty }) {
  const kreator = KREATORY[id];
  return (
    <div data-testid="karta" style={{ marginTop: 16, border: '1px solid var(--linia)', padding: '4px 20px 20px', background: 'var(--papier)' }}>
      {sekcjeKarty(kreator, oczyscDane(kreator, dane)).filter(s => s.tytul !== 'Linki').map(s => (
        <div key={s.tytul} style={{ marginTop: 20 }}>
          <h3>{s.tytul}</h3>
          <ul style={{ margin: 0, padding: 0, listStyle: 'none', fontSize: 15, lineHeight: 1.6, overflowWrap: 'anywhere' }}>
            {s.wiersze.map((w, i) => <li key={i}>{w}</li>)}
          </ul>
        </div>
      ))}
    </div>
  );
}
