import type { Metadata, Viewport } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';

const geistSans = Geist({ variable: '--font-geist-sans', subsets: ['latin'] });
const geistMono = Geist_Mono({ variable: '--font-geist-mono', subsets: ['latin'] });

export const metadata: Metadata = {
  title: {
    default: 'Malaysia Semiconductor Ecosystem Tracker',
    template: '%s · MY Chips Tracker',
  },
  description:
    "Interactive map of Malaysia's semiconductor value chain — IC design, wafer fabs, OSAT, equipment, materials and R&D — tracked against National Semiconductor Strategy (NSS) targets.",
  keywords: ['Malaysia', 'semiconductor', 'NSS', 'wafer fab', 'OSAT', 'IC design', 'Penang', 'Kulim', 'ecosystem map'],
  openGraph: {
    title: 'Malaysia Semiconductor Ecosystem Tracker',
    description: "Mapping Malaysia's semiconductor value chain against the National Semiconductor Strategy.",
    type: 'website',
  },
};

export const viewport: Viewport = {
  themeColor: '#ffffff',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="h-full">{children}</body>
    </html>
  );
}
