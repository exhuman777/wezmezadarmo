import type { Metadata, Viewport } from 'next';
import Script from 'next/script';
import { Inter, JetBrains_Mono } from 'next/font/google';
import { Analytics } from '@vercel/analytics/react';
import { SpeedInsights } from '@vercel/speed-insights/next';
import { CookieConsent } from '@/components/CookieConsent';
import { SiteNav } from '@/components/SiteNav';
import { SiteFooter } from '@/components/SiteFooter';
import { SerwisJsonLd } from '@/components/JsonLd';
import { ProRuch } from '@/components/ProRuch';
import { AUTOR, OG_IMAGES, OBRAZ_OG, OBRAZ_OG_ALT, SITE_URL } from '@/lib/seo';
import './globals.css';

// Kroje z serwera strony (next/font): bez blokującego CSS z Google Fonts przy pierwszym wyświetleniu.
const inter = Inter({ subsets: ['latin', 'latin-ext'], weight: ['400', '500', '600', '700'], variable: '--font-inter', display: 'swap' });
const jetbrainsMono = JetBrains_Mono({ subsets: ['latin', 'latin-ext'], weight: ['400', '500', '700'], variable: '--font-jbmono', display: 'swap' });

const GA_ID = process.env.NEXT_PUBLIC_GA_ID || 'G-57R2TFXNH7';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#f6f0e4',
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: 'Jakie świadczenia mi się należą? Kalkulator świadczeń 2026 | wezmezadarmo',
  description: 'Bezpłatny kalkulator świadczeń 2026: sprawdź w 2 minuty, jakie zasiłki, ulgi podatkowe, dopłaty i darmowe badania Ci się należą. Bez logowania, ze źródłami urzędowymi.',
  applicationName: 'wezmezadarmo',
  authors: [{ name: AUTOR.name, url: AUTOR.url }],
  creator: AUTOR.name,
  publisher: AUTOR.name,
  category: 'świadczenia, ulgi i dotacje',
  appleWebApp: {
    capable: true,
    title: 'wezmezadarmo',
    statusBarStyle: 'default',
  },
  formatDetection: { telephone: false },
  openGraph: {
    title: 'Jakie świadczenia mi się należą? Kalkulator świadczeń 2026',
    description: 'Zasiłki, ulgi, dotacje, darmowe badania. Sprawdź w 2 minuty, co Ci się należy od państwa.',
    siteName: 'wezmezadarmo',
    locale: 'pl_PL',
    type: 'website',
    images: OG_IMAGES,
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Jakie świadczenia mi się należą? Kalkulator świadczeń 2026',
    description: 'Zasiłki, ulgi, dotacje, darmowe badania. Sprawdź w 2 minuty, co Ci się należy od państwa. Bezpłatnie.',
    images: [{ url: OBRAZ_OG, alt: OBRAZ_OG_ALT, width: 1200, height: 630 }],
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // Styl pro sieci tuKamil (od 3.12.2026): zestaw w public/pro/ (kopia pixelkamil dist-pro, nie poprawiamy kopii).
    // pro-motyw.js ustawia data-theme przed pierwszym malowaniem (dlatego bez defer i suppressHydrationWarning na <html>),
    // pro.js rusza pasek postępu, przełącznik motywu i wjazd treści; ProRuch dokłada wjazd treści po nawigacji w aplikacji.
    <html lang="pl" data-tkp-klucz="wezmezadarmo-motyw" className={`${inter.variable} ${jetbrainsMono.variable}`} suppressHydrationWarning>
      <head>
        {/* eslint-disable-next-line @next/next/no-sync-scripts */}
        <script src="/pro/pro-motyw.js" />
        {/* eslint-disable-next-line @next/next/no-css-tags */}
        <link rel="stylesheet" href="/pro/pro.css" />
        {GA_ID && (
          <>
            <Script id="ga-consent-default" strategy="beforeInteractive">
              {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('consent','default',{'analytics_storage':'denied'});`}
            </Script>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
              strategy="lazyOnload"
            />
            <Script id="google-analytics" strategy="lazyOnload">
              {`gtag('js',new Date());gtag('config','${GA_ID}',{anonymize_ip:true});if(typeof localStorage!=='undefined'&&localStorage.getItem('wzd_cookie_consent')==='accepted'){gtag('consent','update',{'analytics_storage':'granted'});}`}
            </Script>
          </>
        )}
      </head>
      <body>
        <SerwisJsonLd />
        <SiteNav />
        {children}
        <SiteFooter />
        <CookieConsent />
        <ProRuch />
        <Script src="/pro/pro.js" strategy="afterInteractive" />
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
