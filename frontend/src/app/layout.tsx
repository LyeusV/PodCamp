import type { Metadata } from 'next';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { GlobalPlayer } from '@/components/podcast/GlobalPlayer/GlobalPlayer';
import './globals.css';

export const metadata: Metadata = {
  title: 'PodCamp - Sesini Dünyaya Duyur',
  description: 'Podcast yükle, paylaş ve keşfet. PodCamp ile podcast dünyasını keşfet.',
  keywords: ['podcast', 'podcamp', 'ses', 'paylaşım', 'sosyal medya', 'keşfet'],
  openGraph: {
    title: 'PodCamp',
    description: 'Podcast yükle, paylaş ve keşfet',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr" data-theme="dark" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body>
        <Header />
        {children}
        <Footer />
        <GlobalPlayer />
      </body>
    </html>
  );
}
