import Link from 'next/link';
import type { Metadata } from 'next';
import { StronaJsonLd } from '@/components/JsonLd';
import { metadaneStrony } from '@/lib/strony';
import { getBenefitById } from '@/engine/benefits';

export const metadata: Metadata = metadaneStrony('/wnioski');

/** Kwoty tylko z bazy świadczeń: poprawka w bazie poprawia też tę stronę. */
function kwotaZBazy(id: string): string {
  const swiadczenie = getBenefitById(id);
  if (!swiadczenie) throw new Error(`Brak świadczenia w bazie: ${id}`);
  return swiadczenie.kwota;
}

interface Form {
  slug: string;
  symbol?: string;
  name: string;
  institution: string;
  amount: string;
  deadline?: string;
  deadlineUrgent?: boolean;
  description: string;
  /** Napis na przycisku, domyślnie „Przygotuj wniosek”. */
  przycisk?: string;
}

interface Category {
  id: string;
  label: string;
  icon: string;
  forms: Form[];
}

const CATEGORIES: Category[] = [
  {
    id: 'zus',
    label: 'ZUS',
    icon: '01',
    forms: [
      {
        slug: 'zus-z15',
        symbol: 'Z-15',
        name: 'Zasiłek opiekuńczy: chore dziecko albo inny członek rodziny',
        institution: 'ZUS / pracodawca',
        amount: '80% podstawy',
        description: 'Gdy nie pracujesz, bo opiekujesz się chorym dzieckiem albo innym członkiem rodziny, albo nagle zamknięto żłobek, przedszkole lub szkołę. Od 24 października 2026 jeden druk zamiast Z-15A i Z-15B.',
      },
      {
        slug: 'zus-zas53',
        symbol: 'ZAS-53',
        name: 'Zasiłek chorobowy: wniosek bezpośrednio do ZUS',
        institution: 'ZUS',
        amount: '80% podstawy (100% w ciąży)',
        description: 'Gdy prowadzisz firmę albo chorujesz po ustaniu zatrudnienia. Za pracownika i zleceniobiorcę dokumenty przekazuje pracodawca.',
      },
      {
        slug: 'zus-z3',
        symbol: 'Z-3',
        name: 'Zaświadczenie płatnika składek: przewodnik dla pracownika',
        institution: 'ZUS / pracodawca',
        amount: 'narzędzie informacyjne',
        description: 'Zaświadczenie wypełnia pracodawca. Ten kreator pomaga sprawdzić dokument i przygotować pismo do działu kadr.',
      },
      {
        slug: 'zus-emp',
        symbol: 'EMP',
        name: 'Wniosek o emeryturę',
        institution: 'ZUS',
        amount: 'indywidualnie',
        description: 'Dane i lista dokumentów do wniosku EMP. Druk ERPO, często mylony z tym wnioskiem, służy tylko do przeliczenia emerytury.',
      },
      {
        slug: 'zus-pel',
        symbol: 'PEL',
        name: 'Pełnomocnictwo do ZUS',
        institution: 'ZUS',
        amount: 'pełnomocnictwo',
        description: 'Upoważnij kogoś do reprezentowania Cię przed ZUS: w sprawach ubezpieczeniowych, PIT lub w eZUS.',
      },
      {
        slug: 'zus-ersu',
        symbol: 'ERSU + ERU',
        name: 'Mama 4+ / Tata 4+: rodzicielskie świadczenie uzupełniające',
        institution: 'ZUS',
        amount: kwotaZBazy('mama-4-plus'),
        description: 'Dla rodziców 4+ dzieci którzy zrezygnowali z pracy by wychowywać dzieci i nie mają prawa do emerytury lub mają ją poniżej minimum.',
      },
    ],
  },
  {
    id: 'granty',
    label: 'Granty',
    icon: '02',
    forms: [
      {
        slug: 'nlnet',
        name: 'Grant NLnet: lista pytań z formularza',
        institution: 'NLnet Foundation',
        amount: 'do 50 000 EUR',
        deadline: '3. dzień każdego nieparzystego miesiąca, najbliższe 3 stycznia i 3 marca 2027',
        description: 'Dla projektów na otwartej licencji. NLnet nie pozwala pisać wniosków z pomocą AI, dlatego tu jest tylko lista pytań i zasady.',
        przycisk: 'Zobacz pytania',
      },
    ],
  },
];

interface RoadmapItem {
  category: string;
  symbol?: string;
  name: string;
  amount: string;
}

const ROADMAP: RoadmapItem[] = [
  { category: 'ZUS', symbol: 'ERN', name: 'Renta z tytułu niezdolności do pracy', amount: kwotaZBazy('renta-niezdolnosc-pracy') },
  { category: 'ZUS', symbol: 'ESUN', name: 'Świadczenie uzupełniające dla niezdolnych do samodzielnej egzystencji', amount: kwotaZBazy('swiadczenie-uzupelniajace-500') },
  { category: 'PFRON', name: 'Aktywny samorząd: moduł I i moduł II', amount: kwotaZBazy('pfron-aktywny-samorzad') },
  { category: 'PFRON', name: 'Dofinansowanie do turnusu rehabilitacyjnego', amount: kwotaZBazy('turnusy-rehabilitacyjne') },
  { category: 'ZUS', name: 'Świadczenie 800+ (wniosek składa się przez eZUS)', amount: kwotaZBazy('800-plus') },
  { category: 'MOPS', name: 'Becikowe (gmina albo MOPS)', amount: kwotaZBazy('becikowe') },
  { category: 'ZUS', name: 'Dobry Start 300+', amount: kwotaZBazy('dobry-start') },
  { category: 'MOPS', name: 'Zasiłek stały', amount: kwotaZBazy('zasilek-staly-mops') },
  { category: 'MOPS', name: 'Zasiłek okresowy', amount: kwotaZBazy('zasilek-okresowy-mops') },
  { category: 'Gmina', name: 'Dodatek mieszkaniowy', amount: kwotaZBazy('dodatek-mieszkaniowy') },
  { category: 'PUP', name: 'Jednorazowe środki na podjęcie działalności', amount: kwotaZBazy('dotacja-dzialalnosc-gospodarcza') },
  { category: 'PUP', name: 'Bon na kształcenie ustawiczne', amount: kwotaZBazy('bon-szkoleniowy') },
  { category: 'PUP', name: 'Bon na zasiedlenie', amount: kwotaZBazy('bon-na-zasiedlenie') },
  { category: 'PUP', name: 'Wniosek o staż z urzędu pracy', amount: kwotaZBazy('stypendium-stazowe') },
  { category: 'NFZ', name: 'Refundacja okularów i soczewek kontaktowych', amount: kwotaZBazy('refundacja-okularow-nfz') },
  { category: 'NFZ', name: 'Aparat słuchowy i inne wyroby medyczne', amount: kwotaZBazy('refundacja-wyrobow-medycznych') },
];

const STEPS = [
  { n: '01', text: 'Wybierz formularz i wpisz dane, których wymaga (np. PESEL, imię, adres, nr konta).' },
  { n: '02', text: 'Masz pytanie: asystent AI na stronie wniosku odpowiada od razu. Nie widzi danych, które wpisujesz w pola.' },
  { n: '03', text: 'Szkic zostaje w tej karcie przeglądarki i znika po jej zamknięciu.' },
  { n: '04', text: 'Dostajesz swoje dane w kolejności z druku: jako PDF (Z-15, ZAS-53, EMP) albo tekst. Przepisujesz je na druk z zus.pl albo do wniosku w eZUS.' },
];

export default function WnioskiPage() {
  return (
    <main className="prosta">
      <StronaJsonLd sciezka="/wnioski" />

      <section className="prosta-blok">
        <p className="etykieta">Narzędzie obywatelskie, bezpłatne</p>
        <h1>Przygotuj wniosek do ZUS</h1>
        <p className="pod">Odpowiadasz na pytania z druku, a na końcu masz dane gotowe do przepisania. Czego nie wiesz, o to pytasz asystenta AI.</p>
        <p className="mala" style={{ marginTop: 12 }}>
          Dane zostają w Twojej przeglądarce. Serwis nie składa wniosków za Ciebie.
        </p>
      </section>

      {CATEGORIES.map((cat) => (
        <section key={cat.id} className="prosta-blok">
          <h2>{cat.label}</h2>
          <ul style={{ margin: '12px 0 0', padding: 0, listStyle: 'none' }}>
            {cat.forms.map((form) => (
              <FormCard key={form.slug} form={form} />
            ))}
          </ul>
        </section>
      ))}

      <section className="prosta-blok">
        <h2>Jak to działa</h2>
        <ol style={{ margin: '12px 0 0', padding: 0, listStyle: 'none' }}>
          {STEPS.map((s) => (
            <li key={s.n} style={{ padding: '12px 0', borderTop: '1px solid var(--linia)' }}>
              <span className="mono" style={{ color: 'var(--rdza)', fontWeight: 700, marginRight: 10 }}>{s.n}</span>
              {s.text}
            </li>
          ))}
        </ol>
      </section>

      <section className="prosta-blok">
        <h2>Następne formularze</h2>
        <p className="pod">Kolejność ustalamy według potrzeb. <a href="/dla-firm#kontakt" style={{ textDecoration: 'underline' }}>Napisz, którego potrzebujesz</a>.</p>
        <ul style={{ margin: '12px 0 0', padding: 0, listStyle: 'none' }}>
          {ROADMAP.map((r, i) => (
            <li key={i} style={{ padding: '10px 0', borderTop: '1px solid var(--linia)', display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
              <span><span className="mono mala" style={{ marginRight: 8 }}>{r.category}{r.symbol ? ` ${r.symbol}` : ''}</span>{r.name}</span>
              <span className="mono" style={{ color: 'var(--szary)', fontSize: 14 }}>{r.amount}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="prosta-blok">
        <h2>Prywatność</h2>
        <p className="pod">PESEL, imię i adres zostają w tej karcie przeglądarki i znikają po jej zamknięciu. Na serwer trafiają tylko na chwilę, gdy pobierasz PDF. <a href="/polityka-prywatnosci" style={{ textDecoration: 'underline' }}>Polityka prywatności</a>.</p>
      </section>

    </main>
  );
}

function FormCard({ form }: { form: Form }) {
  return (
    <li style={{ padding: '16px 0', borderTop: '1px solid var(--linia)' }}>
      <h3 style={{ fontSize: 18, margin: '0 0 4px' }}>
        {form.symbol && <span style={{ color: 'var(--rdza)', marginRight: 8 }}>{form.symbol}</span>}
        {form.name}
      </h3>
      <p className="mala" style={{ margin: '0 0 6px' }}>{form.institution} · <span className="mono">{form.amount}</span></p>
      <p style={{ margin: 0 }}>{form.description}</p>
      {form.deadline && (
        <p style={{ margin: '6px 0 0', fontSize: 15, fontWeight: form.deadlineUrgent ? 700 : 400, color: form.deadlineUrgent ? 'var(--red-600)' : 'var(--szary)' }}>
          Termin: {form.deadline}{form.deadlineUrgent ? ' (pilne)' : ''}
        </p>
      )}
      <div className="przyciski" style={{ marginTop: 12 }}>
        <Link href={`/wnioski/${form.slug}`} className="btn btn-primary" style={{ flex: '0 0 auto' }}>
          {form.przycisk ?? 'Przygotuj wniosek'}
        </Link>
      </div>
    </li>
  );
}
