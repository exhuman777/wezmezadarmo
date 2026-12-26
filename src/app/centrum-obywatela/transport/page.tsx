import Link from 'next/link';

// Metadane i WebPage w layout.tsx (rejestr src/lib/strony.ts).

const ULGI = [
  { grupa: 'Dziecko do 4 lat', ulga: '100%', warunek: 'Bilet za 0 zł, ale trzeba go pobrać; dokument z wiekiem dziecka' },
  { grupa: 'Dziecko od 4 lat do zerówki', ulga: '37%', warunek: 'Bilety jednorazowe; dokument z wiekiem dziecka' },
  { grupa: 'Uczeń do 24 lat', ulga: '37%', warunek: 'Legitymacja szkolna; bilety jednorazowe' },
  { grupa: 'Uczeń - bilety miesięczne', ulga: '49%', warunek: 'Legitymacja szkolna + bilet miesięczny imienny' },
  { grupa: 'Student do 26 lat', ulga: '51%', warunek: 'Legitymacja studencka; jednorazowe i miesięczne' },
  { grupa: 'Senior 60+', ulga: '30%', warunek: 'Bilet Seniora w PKP Intercity (oferta przewoźnika), 1. i 2. klasa; dokument tożsamości' },
  { grupa: 'Emeryt lub rencista', ulga: '37%', warunek: 'Dwa przejazdy w roku; zaświadczenie z organizacji emerytów i rencistów, np. PZERiI' },
  { grupa: 'Karta Dużej Rodziny - rodzic lub jego małżonek', ulga: '37%', warunek: 'KDR + bilet jednorazowy' },
  { grupa: 'Karta Dużej Rodziny - rodzic, bilet miesięczny', ulga: '49%', warunek: 'KDR + bilet miesięczny imienny; dzieci mają ulgę ucznia albo studenta' },
  { grupa: 'Osoba ze znacznym stopniem niepełnosprawności + opiekun', ulga: '37-49% / 95%', warunek: '49% w pociągach osobowych, 37% w pozostałych; opiekun 95% (bilet jednorazowy)' },
  { grupa: 'Niewidomy + przewodnik', ulga: '37-93% / 95%', warunek: 'Znaczny stopień: 93% w pociągach osobowych, 51% w pozostałych; umiarkowany: 37%; przewodnik 95%' },
  { grupa: 'Dziecko niepełnosprawne + opiekun', ulga: '78%', warunek: 'Rodzic lub opiekun też 78%; tylko dojazd do szkoły, placówki, na leczenie albo turnus i z powrotem' },
  { grupa: 'Kombatant (emeryt, rencista lub inwalida)', ulga: '51%', warunek: 'Bilety jednorazowe w 2. klasie; zaświadczenie z Urzędu do Spraw Kombatantów i Osób Represjonowanych' },
  { grupa: 'Żołnierz niezawodowej służby wojskowej (np. WOT, dobrowolna zasadnicza)', ulga: '78%', warunek: 'Bilety jednorazowe; książeczka wojskowa z aktualnym wpisem' },
];

const LINKI = [
  { tytul: 'Portal Pasażera (rozkład PKP PLK)', url: 'https://portalpasazera.pl', desc: 'Oficjalny rozkład jazdy wszystkich przewoźników kolejowych' },
  { tytul: 'PKP Intercity', url: 'https://www.intercity.pl', desc: 'Bilety na pociągi dalekobieżne EIC/EIP/IC/TLK' },
  { tytul: 'Polregio', url: 'https://polregio.pl', desc: 'Pociągi regionalne (R, RE)' },
];

const th: React.CSSProperties = { textAlign: 'left', padding: '10px 12px', fontSize: 11, fontFamily: 'var(--f-mono)', textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--ink-500)', fontWeight: 600 };
const td: React.CSSProperties = { padding: '10px 12px', verticalAlign: 'top' };

export default function TransportPage() {
  return (
    <main style={{ maxWidth: 880, margin: '0 auto', padding: '32px 24px 60px' }}>
      <Link href="/centrum-obywatela" style={{ fontSize: 13, color: '#2b7353', textDecoration: 'none', marginBottom: 18, display: 'inline-block' }}>
        ← Centrum Obywatela
      </Link>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
        <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#a01818' }} />
        <span style={{ fontFamily: 'var(--f-mono)', fontSize: 11, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--ink-500)' }}>
          PKP · ulgi transportowe
        </span>
      </div>
      <h1 style={{ fontSize: 26, fontWeight: 700, marginBottom: 6, color: 'var(--ink-900)' }}>Ulgi PKP - kto ile płaci</h1>
      <p style={{ fontSize: 13, color: 'var(--ink-500)', marginBottom: 24, lineHeight: 1.6 }}>
        Najważniejsze ulgi ustawowe w pociągach, takie same u wszystkich przewoźników (PKP Intercity, Polregio, Koleje Mazowieckie i inni). Wyjątek: 30% dla osób 60+ to oferta PKP Intercity.
      </p>

      <div style={{ overflow: 'auto', marginBottom: 28, border: '1px solid var(--line)', borderRadius: 2, background: 'var(--white)' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
          <thead>
            <tr style={{ background: 'var(--green-50)' }}>
              <th style={th}>Grupa uprawniona</th>
              <th style={{ ...th, width: 90 }}>Ulga</th>
              <th style={th}>Warunek</th>
            </tr>
          </thead>
          <tbody>
            {ULGI.map((u, i) => (
              <tr key={i} style={{ borderTop: '1px solid var(--line)' }}>
                <td style={td}>{u.grupa}</td>
                <td style={{ ...td, fontFamily: 'var(--f-mono)', fontWeight: 600, color: 'var(--green-900)' }}>{u.ulga}</td>
                <td style={{ ...td, color: 'var(--ink-600)' }}>{u.warunek}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2 style={{ fontSize: 18, fontWeight: 600, color: 'var(--ink-900)', marginBottom: 12 }}>Sprawdź połączenie i ceny</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 10 }}>
        {LINKI.map(l => (
          <a key={l.url} href={l.url} target="_blank" rel="noopener noreferrer"
            style={{ display: 'block', padding: 14, background: 'var(--white)', border: '1px solid var(--line)', borderRadius: 2, textDecoration: 'none', color: 'inherit' }}>
            <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--ink-900)', marginBottom: 4 }}>{l.tytul}</div>
            <div style={{ fontSize: 12, color: 'var(--ink-500)', lineHeight: 1.5 }}>{l.desc}</div>
          </a>
        ))}
      </div>

      <p style={{ marginTop: 24, fontSize: 11, color: 'var(--ink-400)' }}>
        Źródło: ustawa z 20.06.1992 o uprawnieniach do ulgowych przejazdów środkami publicznego transportu zbiorowego, tabela ulg ustawowych i Bilet Seniora na intercity.pl. Sprawdzone 26.12.2026.
      </p>
    </main>
  );
}
