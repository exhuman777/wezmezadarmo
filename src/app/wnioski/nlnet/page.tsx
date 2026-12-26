import Link from 'next/link';
import { StronaJsonLd } from '@/components/JsonLd';
import { metadaneStrony } from '@/lib/strony';

export const metadata = metadaneStrony('/wnioski/nlnet');

/**
 * Grant NLnet: spis pytań formularza, bez pól i bez AI. Od 20.10.2026 NLnet nie pozwala pisać wniosków
 * z pomocą AI (https://nlnet.nl/foundation/policies/generativeAI/), dlatego 26.12.2026 zniknął kreator, który pisał szkic.
 * Pytania i zasady sprawdzone 26.12.2026 na https://nlnet.nl/propose i https://nlnet.nl/funding.
 */
const PYTANIA: { nazwa: string; opis: string }[] = [
  { nazwa: 'Abstract', opis: 'Cały projekt i to, co powstanie. Najwyżej 1000 znaków, najważniejsze pole.' },
  { nazwa: 'Prior involvement', opis: 'Czy Ty albo Twój zespół braliście już udział w podobnych projektach.' },
  { nazwa: 'Requested amount', opis: 'Od 5 000 do 50 000 euro przy pierwszym grancie.' },
  { nazwa: 'Budget', opis: 'Na co pójdą pieniądze: zadania, godziny i stawka.' },
  { nazwa: 'Other funding sources', opis: 'Inne pieniądze na ten projekt: dawne, obecne i te, o które się starasz.' },
  { nazwa: 'Comparison', opis: 'Czym projekt różni się od tego, co już istnieje.' },
  { nazwa: 'Technical challenges', opis: 'Co będzie trudne technicznie i jak to rozwiążesz.' },
  { nazwa: 'Ecosystem', opis: 'Kto skorzysta z projektu i jak do nich dotrzesz.' },
  { nazwa: 'Generative AI', opis: 'Czy i jak korzystasz z AI.' },
];

const LINKI = [
  { etykieta: 'Formularz wniosku na nlnet.nl', adres: 'https://nlnet.nl/propose' },
  { etykieta: 'Otwarte nabory NLnet', adres: 'https://nlnet.nl/funding' },
  { etykieta: 'Zasady NLnet o AI', adres: 'https://nlnet.nl/foundation/policies/generativeAI/' },
];

export default function Page() {
  return (
    <main className="prosta">
      <StronaJsonLd sciezka="/wnioski/nlnet" />

      <section className="prosta-blok">
        <p className="etykieta">Grant na otwarte oprogramowanie</p>
        <h1>Wniosek o grant NLnet: lista pytań</h1>
        <p className="pod">Holenderska fundacja NLnet płaci za otwarte oprogramowanie, sprzęt i treści. Tu sprawdzisz, o co pyta, zanim zaczniesz pisać.</p>
        <p className="mala" style={{ marginTop: 12 }}>
          <Link href="/wnioski">Wszystkie wnioski</Link>
        </p>
      </section>

      <section className="prosta-blok">
        <h2>Zanim zaczniesz</h2>
        <ul className="lista">
          <li><b>Pisz bez AI</b><br />Od 20 października 2026 NLnet nie pozwala pisać wniosków z pomocą AI, także skracać ich i tłumaczyć. Wyjątkiem są potrzeby związane z dostępnością. Za złamanie zasady może odrzucić wniosek.</li>
          <li><b>Terminy</b><br />Nabory kończą się 3. dnia każdego nieparzystego miesiąca o 12:00, najbliższe 3 stycznia i 3 marca 2027.</li>
          <li><b>Otwarta licencja</b><br />Wszystko, co powstanie z grantu, musi być dostępne na otwartej licencji.</li>
          <li><b>Zamknięty fundusz</b><br />NGI Zero Commons Fund nie przyjmuje wniosków od 1 czerwca 2026. Na stronie NLnet wybierasz inny otwarty fundusz.</li>
        </ul>
      </section>

      <section className="prosta-blok">
        <h2>Pytania z formularza</h2>
        <p className="pod">Formularz jest po angielsku. Odpowiedzi wpisujesz od razu na nlnet.nl, własnymi słowami.</p>
        <ol className="lista" style={{ paddingLeft: 0 }}>
          {PYTANIA.map(p => <li key={p.nazwa}><b lang="en">{p.nazwa}</b><br />{p.opis}</li>)}
        </ol>
      </section>

      <section className="prosta-blok">
        <h2>Formularz i zasady</h2>
        <ul className="linki">
          {LINKI.map(l => (
            <li key={l.adres}><a href={l.adres} target="_blank" rel="noopener noreferrer">{l.etykieta}</a></li>
          ))}
        </ul>
        <p className="mala" style={{ marginTop: 12 }}>Sprawdzone 26 grudnia 2026. Ta strona niczego nie zapisuje i nie wysyła.</p>
      </section>
    </main>
  );
}
