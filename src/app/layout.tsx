import type { Metadata, Viewport } from 'next';
import {
  Inter,
  Lora,
  Noto_Serif_Devanagari,
  Architects_Daughter,
} from 'next/font/google';
import './globals.css';
import { ThemeProvider } from '@/providers/theme-provider';
import { Toaster } from '@/components/ui/toast';
import { SessionProvider } from '@/providers/session-provider';
import { GlobalErrorListener } from '@/components/providers/global-error-listener';

import QueryProvider from '@/providers/query-provider';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const lora = Lora({
  subsets: ['latin'],
  style: ['normal', 'italic'],
  variable: '--font-lora',
  display: 'swap',
});

const notoSerifDevanagari = Noto_Serif_Devanagari({
  subsets: ['devanagari', 'latin'],
  variable: '--font-devanagari',
  display: 'swap',
});

const architectsDaughter = Architects_Daughter({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-hand',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'),
  title: {
    default: 'Smriti (स्मृति) — Preserve Your Family Story',
    template: '%s | Smriti',
  },
  description:
    'A living digital family archive for preserving generations, photographs, relationships, and shared memories.',
  applicationName: 'Smriti',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'Smriti',
  },
  openGraph: {
    title: 'Smriti (स्मृति) — Preserve Your Family Story',
    description:
      'Preserve generations, photographs, relationships, and memories in a living family archive.',
    siteName: 'Smriti',
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Smriti (स्मृति)',
    description:
      'Preserve generations, photographs, relationships, and memories in a living family archive.',
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#EFE2C8' },
    { media: '(prefers-color-scheme: dark)', color: '#14100C' },
  ],
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${inter.variable} ${lora.variable} ${notoSerifDevanagari.variable} ${architectsDaughter.variable} antialiased`}
      >
        <GlobalErrorListener />
        <SessionProvider>
          <ThemeProvider
            attribute="class"
            defaultTheme="light"
            enableSystem={false}
            disableTransitionOnChange
          >
            <QueryProvider>
              {children}
            </QueryProvider>
            <Toaster />
          </ThemeProvider>
        </SessionProvider>
      </body>
    </html>
  );
}
