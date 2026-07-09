import type { Metadata, Viewport } from 'next';
import { GeistSans } from 'geist/font/sans';
import { GeistMono } from 'geist/font/mono';

import { Providers } from './providers';
import './globals.css';

export const metadata: Metadata = {
  title: 'KIWI House — Taichung short stays',
  description:
    'Tech-forward short-stay residences in Taichung, Taiwan. Two locations, one unforgettable city.',
};

export const viewport: Viewport = {
  themeColor: '#080d0f',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="zh-Hant"
      suppressHydrationWarning
      className={`${GeistSans.variable} ${GeistMono.variable}`}
    >
      <body className="min-h-dvh bg-background font-sans text-foreground antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
