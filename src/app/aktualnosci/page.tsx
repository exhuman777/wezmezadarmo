import type { Metadata } from 'next';
import { StronaJsonLd } from '@/components/JsonLd';
import { metadaneStrony } from '@/lib/strony';
import { fetchAllWithCache, FEEDS } from './rss';
import FeedClient from './FeedClient';
import Link from 'next/link';
import { AirQualityWidget } from '@/components/AirQualityWidget';
import { NbpRatesWidget } from '@/components/NbpRatesWidget';
import { ImgwAlertWidget } from '@/components/ImgwAlertWidget';
import { EliChangesWidget } from '@/components/EliChangesWidget';

export const revalidate = 1800;

export const metadata: Metadata = metadaneStrony('/aktualnosci');

export default async function AktualnosciPage() {
  const { items, active, failed } = await fetchAllWithCache();

  return (
    <main className="prosta">
      <StronaJsonLd sciezka="/aktualnosci" />

      <section className="prosta-blok">
        <p className="etykieta">Komunikaty urzędów, odświeżane co najmniej 2 razy dziennie</p>
        <h1>Aktualności z polskich instytucji</h1>
        <p className="pod">Komunikaty z {FEEDS.length} źródeł w jednym miejscu, bez odwiedzania osobnych stron.</p>
        <p className="mono mala" style={{ marginTop: 10 }}>
          {FEEDS.map((f, i) => (
            <span key={f.id} title={active.includes(f.id) ? f.fullName : `${f.fullName} (chwilowo niedostępne)`} style={{ color: active.includes(f.id) ? 'var(--tusz)' : 'var(--szary)' }}>
              {i > 0 ? ' · ' : ''}{f.name}
            </span>
          ))}
        </p>
      </section>

      <section className="prosta-blok">
        <h2>Dla firm</h2>
        <p className="pod">Wszystkie komunikaty czytasz bez konta. Nabory dla firm i wyszukiwarka programów są na stronie dotacji.</p>
        <div className="przyciski">
          <Link href="/dotacje" className="btn btn-primary btn-lg">Dotacje dla firm</Link>
        </div>
      </section>

      <section className="prosta-blok">
        <h2>Na żywo</h2>
        <div style={{ marginTop: 16 }}>
          <AirQualityWidget />
          <NbpRatesWidget />
          <ImgwAlertWidget />
          <EliChangesWidget />
        </div>
      </section>

      <section className="prosta-blok">
        <FeedClient
          items={items}
          active={active}
          failed={failed}
          fetchedAt={new Date().toISOString()}
        />
      </section>

      <section className="prosta-blok">
        <p className="mala">Treści pochodzą prosto z kanałów RSS i stron instytucji publicznych.</p>
        <p className="mala" style={{ marginTop: 8 }}>
          <Link href="/" style={{ textDecoration: 'underline' }}>Strona główna</Link>
          {' · '}
          <a href="/swiadczenia" style={{ textDecoration: 'underline' }}>Baza świadczeń</a>
          {' · '}
          <a href="/regulamin" style={{ textDecoration: 'underline' }}>Regulamin</a>
        </p>
      </section>

    </main>
  );
}
