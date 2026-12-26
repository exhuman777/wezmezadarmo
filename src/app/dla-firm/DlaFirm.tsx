'use client';

import { useState } from 'react';
import { ZgodyKontaktu } from '@/components/ZgodyKontaktu';
import { BLAD_ZGODY, ZGODY_PUSTE, type Zgody } from '@/lib/zgody';
import { NARZEDZIA } from '@/lib/narzedzia/lista';

/* ── Terminal code window ── */
function TerminalWindow() {
  // Kolory składni z palety strony (jasne odcienie na tle tuszu, kontrast powyżej 4,5:1)
  const C = {
    cmd:    '#e3978d',
    flag:   '#97c4ad',
    method: '#e8722c',
    url:    '#f6f0e4',
    str:    '#97c4ad',
    key:    '#e3978d',
    num:    '#e8722c',
    dim:    '#b5a993',
    base:   '#f6f0e4',
  };
  return (
    <div style={{ margin: '16px 0 0', border: '2px solid var(--tusz)' }}>
      <div className="mono" style={{ background: 'var(--tusz)', color: 'var(--papier)', padding: '6px 12px', fontSize: 12 }}>
        api-request.sh
      </div>
      {/* Code area */}
      <div style={{
        background: '#191510',
        padding: '16px 18px',
        overflowX: 'auto',
      }}>
        <pre style={{
          margin: 0, fontFamily: 'var(--font-mono)', fontSize: 12.5,
          lineHeight: 1.75, whiteSpace: 'pre',
        }}>
          <span style={{ color: C.cmd }}>curl</span>
          <span style={{ color: C.base }}> </span>
          <span style={{ color: C.flag }}>-X</span>
          <span style={{ color: C.base }}> </span>
          <span style={{ color: C.method }}>POST</span>
          <span style={{ color: C.base }}> </span>
          <span style={{ color: C.url }}>https://www.wezmezadarmo.com/api/verify</span>
          <span style={{ color: C.dim }}> \{'\n'}</span>
          <span style={{ color: C.base }}>  </span>
          <span style={{ color: C.flag }}>-H</span>
          <span style={{ color: C.base }}> </span>
          <span style={{ color: C.str }}>&quot;Content-Type: application/json&quot;</span>
          <span style={{ color: C.dim }}> \{'\n'}</span>
          <span style={{ color: C.base }}>  </span>
          <span style={{ color: C.flag }}>-H</span>
          <span style={{ color: C.base }}> </span>
          <span style={{ color: C.str }}>&quot;X-API-Key: TWOJ_KLUCZ_API&quot;</span>
          <span style={{ color: C.dim }}> \{'\n'}</span>
          <span style={{ color: C.base }}>  </span>
          <span style={{ color: C.flag }}>-d</span>
          <span style={{ color: C.base }}> </span>
          <span style={{ color: C.dim }}>&apos;{'{ '}</span>
          <span style={{ color: C.key }}>&quot;profile&quot;</span>
          <span style={{ color: C.dim }}>: {'{ '}</span>
          <span style={{ color: C.key }}>&quot;wiek&quot;</span>
          <span style={{ color: C.dim }}>: </span>
          <span style={{ color: C.num }}>35</span>
          <span style={{ color: C.dim }}>, </span>
          <span style={{ color: C.key }}>&quot;plec&quot;</span>
          <span style={{ color: C.dim }}>: </span>
          <span style={{ color: C.str }}>&quot;K&quot;</span>
          <span style={{ color: C.dim }}>,{'\n'}    </span>
          <span style={{ color: C.key }}>&quot;liczbaDzieci&quot;</span>
          <span style={{ color: C.dim }}>: </span>
          <span style={{ color: C.num }}>2</span>
          <span style={{ color: C.dim }}>, </span>
          <span style={{ color: C.key }}>&quot;dochodNaOsobe&quot;</span>
          <span style={{ color: C.dim }}>: </span>
          <span style={{ color: C.num }}>1500</span>
          <span style={{ color: C.dim }}>{' } }'}&apos;</span>
        </pre>
      </div>
    </div>
  );
}

/* ── Kto korzysta z API: firmy, instytucje i organizacje wspierające ludzi ── */
const ODBIORCY = [
  { ikona: 'N', tytul: 'NGO i ośrodki pomocy', opis: 'Jedno zapytanie zamiast przeszukiwania wielu stron urzędów.' },
  { ikona: 'S', tytul: 'Pracownicy socjalni i doradcy', opis: 'W trakcie rozmowy widać, co danej osobie może przysługiwać.' },
  { ikona: 'B', tytul: 'Biblioteki i punkty pomocy cyfrowej', opis: 'Szybkie sprawdzenie uprawnień osoby, której pomagają.' },
  { ikona: 'R', tytul: 'Uczelnie i badacze', opis: 'Otwarte dane (CC-BY-4.0) i otwarty kod (AGPL-3.0).' },
];

const FEATURES = [
  '133 świadczenia w 13 kategoriach, każde ze źródłem',
  'API nie zapisuje danych osób, o które pytasz',
  'Kod AGPL-3.0, dane CC-BY-4.0',
  'Bezpłatne, także dla NGO i instytucji publicznych',
  'Dokumentacja dla AI: wezmezadarmo.com/llms.txt i /llm.md',
];

export default function DlaFirmPage() {
  const [form, setForm] = useState({ imie: '', firma: '', email: '', wiadomosc: '' });
  const [status, setStatus] = useState<'idle' | 'sending' | 'ok' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');
  const [zgody, setZgody] = useState<Zgody>(ZGODY_PUSTE);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!zgody.email) { setErrorMsg(BLAD_ZGODY); setStatus('error'); return; }
    setStatus('sending');
    setErrorMsg('');
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, zgody }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error ?? 'Błąd wysyłania.');
        setStatus('error');
      } else {
        setStatus('ok');
      }
    } catch {
      setErrorMsg('Błąd połączenia. Spróbuj ponownie.');
      setStatus('error');
    }
  }

  const pole: React.CSSProperties = {
    width: '100%', boxSizing: 'border-box', minHeight: 48,
    padding: '10px 14px', fontSize: 16,
    background: 'var(--surface)', color: 'var(--tusz)',
    border: '2px solid var(--tusz)', borderRadius: 0,
  };

  return (
    <main className="prosta">

      <section className="prosta-blok" style={{ padding: 0 }}>
        <h1>Za darmo dla firm: sprawdź księgę KPiR, plik JPK_V7 i dofinansowania</h1>
        <p className="pod">Wgrywasz plik, a przeglądarka pokazuje, co sprawdzić przed wysyłką. Pliki zostają u Ciebie. Bez konta i bez formularza, e-mail i telefon tylko przy sprawdzeniu firmy po NIP.</p>
        <div className="przyciski">
          <a href="/dla-firm/narzedzia" className="btn btn-rdza btn-lg">Otwórz narzędzia dla firm</a>
        </div>
        <ul className="linki" style={{ marginTop: 16 }}>
          {NARZEDZIA.map((n) => (
            <li key={n.slug}><a href={n.email ? n.adres : n.cel}><span>{n.nazwa}</span><span aria-hidden="true">→</span></a></li>
          ))}
        </ul>
      </section>

      <section className="prosta-blok" style={{ padding: '32px 0 0' }}>
        <h2>Dotacje dla firm w 2026</h2>
        <p className="pod">Największe nabory z listopada 2026 według budżetu, każdy z linkiem do ogłoszenia.</p>
        <ul className="linki">
          <li><a href="/blog/najwieksze-dotacje-dla-firm-2026"><span>10 największych dotacji dla firm<small>Ranking według budżetu naboru, źródło MFiPR.</small></span><span aria-hidden="true">→</span></a></li>
          <li><a href="/dotacje#wyszukiwarka"><span>Wyszukiwarka programów<small>Programy z bazy bez konta i bez e-maila.</small></span><span aria-hidden="true">→</span></a></li>
        </ul>
      </section>

      <section className="prosta-blok" style={{ padding: '32px 0 0' }}>
        <h2>Faktury, płatności i telefony</h2>
        <ul className="linki">
          <li><a href="https://doginvoice.com" target="_blank" rel="noopener"><span>DogInvoice<small>Faktury z KSeF wpadają same, wpłaty dopasowują się do faktur. Widzisz, czy zapłacili Ci za fakturę.</small></span><span aria-hidden="true">→</span></a></li>
          <li><a href="https://doganswer.com" target="_blank" rel="noopener"><span>DogAnswer<small>Asystent AI odbiera telefon w firmie, gdy Ty nie możesz, i wysyła podsumowanie rozmowy.</small></span><span aria-hidden="true">→</span></a></li>
        </ul>
      </section>

      <section className="prosta-blok" style={{ padding: '32px 0 0' }}>
        <p className="etykieta">Otwarte API dla firm, NGO i instytucji</p>
        <h2>Jedno API do świadczeń, które należą się ludziom</h2>
        <p className="pod">Bezpłatna baza zweryfikowanych świadczeń jako REST API. Nie przechowujemy danych osób.</p>
        <div className="przyciski">
          <a href="#api" className="btn btn-primary btn-lg">Zobacz API</a>
          <a href="#kontakt" className="btn btn-lg">Napisz po klucz API</a>
        </div>
      </section>

      <section id="api" className="prosta-blok" style={{ padding: '32px 0 0', scrollMarginTop: 80 }}>
        <h2>API bazy świadczeń</h2>
        <p className="pod">Jeden endpoint REST. Otwarty kod i otwarte dane, bezpłatnie także dla NGO i instytucji publicznych.</p>
        <TerminalWindow />
        <ul style={{ margin: '16px 0 0', padding: 0, listStyle: 'none' }}>
          {FEATURES.map(item => (
            <li key={item} style={{ padding: '10px 0', borderTop: '1px solid var(--linia)' }}>{item}</li>
          ))}
        </ul>
      </section>

      <section className="prosta-blok" style={{ padding: '32px 0 0' }}>
        <h2>Kto korzysta z API</h2>
        <p className="pod">Głównie ci, którzy pomagają ludziom.</p>
        <ul style={{ margin: '16px 0 0', padding: 0, listStyle: 'none' }}>
          {ODBIORCY.map(k => (
            <li key={k.tytul} style={{ padding: '14px 0', borderTop: '1px solid var(--linia)' }}>
              <h3 style={{ fontSize: 18, margin: '0 0 4px' }}>{k.tytul}</h3>
              <p className="pod" style={{ margin: 0 }}>{k.opis}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="prosta-blok" style={{ padding: '32px 0 0' }}>
        <h2>Więcej dla firm</h2>
        <ul className="linki">
          <li><a href="/dotacje"><span>Dotacje dla firm<small>Wyszukiwarka programów bez konta.</small></span><span aria-hidden="true">&rarr;</span></a></li>
          <li><a href="/za-darmo-dla-biznesu"><span>Narzędzia dla firm<small>DogInvoice i DogAnswer.</small></span><span aria-hidden="true">&rarr;</span></a></li>
          <li><a href="/automatyzacje"><span>Automatyzacje<small>KSeF, faktury zagraniczne i własne procesy.</small></span><span aria-hidden="true">&rarr;</span></a></li>
        </ul>
      </section>

      <section id="kontakt" className="prosta-blok" style={{ padding: '32px 0 0', scrollMarginTop: 80 }}>
        <h2>Porozmawiajmy o współpracy</h2>
        <p className="pod">Wszystkie funkcje są bezpłatne. Napisz, jeśli chcesz klucz API albo integrację bazy świadczeń.</p>

        <div style={{ marginTop: 20, padding: 20, background: 'var(--surface)', border: '2px solid var(--tusz)' }}>
          {status === 'ok' ? (
            <div role="status">
              <h3 style={{ fontSize: 20, margin: '0 0 8px', color: 'var(--green-800)' }}>Wiadomość wysłana</h3>
              <p style={{ margin: 0 }}>Odpiszemy w ciągu jednego dnia roboczego na podany adres e-mail.</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {([
                { key: 'imie', label: 'Imię (opcjonalnie)', placeholder: 'Jan', type: 'text', autocomplete: 'given-name', required: false },
                { key: 'firma', label: 'Organizacja lub firma (opcjonalnie)', placeholder: 'Fundacja / firma', type: 'text', autocomplete: 'organization', required: false },
                { key: 'email', label: 'Adres e-mail', placeholder: 'jan@przyklad.pl', type: 'email', autocomplete: 'email', required: true },
              ] as const).map(f => (
                <div key={f.key}>
                  <label htmlFor={`kontakt-${f.key}`} className="mono" style={{ display: 'block', fontSize: 14, fontWeight: 700, marginBottom: 6 }}>{f.label}</label>
                  <input
                    id={`kontakt-${f.key}`}
                    type={f.type}
                    autoComplete={f.autocomplete}
                    required={f.required}
                    placeholder={f.placeholder}
                    value={form[f.key]}
                    onChange={e => setForm(prev => ({ ...prev, [f.key]: e.target.value }))}
                    style={pole}
                  />
                </div>
              ))}
              <div>
                <label htmlFor="kontakt-wiadomosc" className="mono" style={{ display: 'block', fontSize: 14, fontWeight: 700, marginBottom: 6 }}>Opisz swój przypadek użycia</label>
                <textarea
                  id="kontakt-wiadomosc"
                  required
                  rows={4}
                  placeholder="Np. jesteśmy fundacją i chcemy sprawdzać uprawnienia podopiecznych przez API..."
                  value={form.wiadomosc}
                  onChange={e => setForm(prev => ({ ...prev, wiadomosc: e.target.value }))}
                  style={{ ...pole, resize: 'vertical' }}
                />
              </div>
              <ZgodyKontaktu telefon={false} wartosci={zgody} onChange={setZgody} prefiks="kontakt" />
              {status === 'error' && (
                <p role="alert" style={{ fontSize: 15, color: 'var(--red-600)', margin: 0 }}>{errorMsg}</p>
              )}
              <div>
                <button type="submit" disabled={status === 'sending'} className="btn btn-rdza btn-lg">
                  {status === 'sending' ? 'Wysyłanie...' : 'Wyślij wiadomość'}
                </button>
                <p className="mala" style={{ marginTop: 10 }}>Odpiszemy w ciągu jednego dnia roboczego.</p>
              </div>
            </form>
          )}
        </div>
      </section>

    </main>
  );
}
