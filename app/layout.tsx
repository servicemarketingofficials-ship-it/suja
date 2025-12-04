'use client';

import './globals.css';
import { AppProvider } from '@/lib/context/AppContext';

const metadata = {
  title: 'Suja Tanger – Restaurant Fusion Surinamais & Javanais de Classe',
  description: 'Un voyage culinaire raffiné entre Suriname et Java au cœur de Tanger',
  keywords: 'restaurant haut de gamme Tanger, cuisine fusion Surinam Java, Suja restaurant',
  manifest: '/manifest.json',
  themeColor: '#d97706',
  viewport: {
    width: 'device-width',
    initialScale: 1,
    maximumScale: 1,
  },
  openGraph: {
    title: 'Suja Tanger – Restaurant Fusion Surinamais & Javanais',
    description: 'Un voyage culinaire raffiné entre Suriname et Java au cœur de Tanger',
    type: 'website',
    locale: 'fr_FR',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr">
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=5" />
        <link rel="manifest" href="/manifest.json" />
        <link rel="apple-touch-icon" href="/icon.svg" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="theme-color" content="#d97706" />
      </head>
      <body>
        <AppProvider initialLocale="fr">
          {children}
        </AppProvider>
        <script dangerouslySetInnerHTML={{
          __html: `
            if ('serviceWorker' in navigator) {
              window.addEventListener('load', () => {
                navigator.serviceWorker.register('/sw.js').then(
                  (registration) => {
                    console.log('SW registered:', registration);
                  },
                  (error) => {
                    console.log('SW registration failed:', error);
                  }
                );
              });

              navigator.serviceWorker.addEventListener('message', (event) => {
                if (event.data.type === 'ORDERS_SYNCED') {
                  console.log(event.data.count + ' offline orders synced');
                }
              });
            }
          `
        }} />
      </body>
    </html>
  );
}
