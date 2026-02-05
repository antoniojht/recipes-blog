import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { headers } from 'next/headers';
import './globals.css';
import { AuthProvider } from '@/contexts/AuthContext';
import { Toaster } from 'react-hot-toast';

const inter = Inter({ subsets: ['latin'] });

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: 'miKitchen - Blog de Cocina',
  description: 'Descubre y comparte las mejores recetas de cocina',
  openGraph: {
    type: 'website',
    locale: 'es_ES',
    siteName: 'miKitchen',
    title: 'miKitchen - Blog de Cocina',
    description: 'Descubre y comparte las mejores recetas de cocina',
    url: SITE_URL,
  },
  twitter: {
    card: 'summary_large_image',
    title: 'miKitchen - Blog de Cocina',
    description: 'Descubre y comparte las mejores recetas de cocina',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const nonce = headers().get('x-nonce') || '';

  return (
    <html lang="es" data-nonce={nonce}>
      <body className={inter.className}>
        <AuthProvider>
          {children}
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: '#363636',
                color: '#fff',
              },
              success: {
                iconTheme: {
                  primary: '#10b981',
                  secondary: '#fff',
                },
              },
              error: {
                iconTheme: {
                  primary: '#ef4444',
                  secondary: '#fff',
                },
              },
            }}
          />
        </AuthProvider>
      </body>
    </html>
  );
}
