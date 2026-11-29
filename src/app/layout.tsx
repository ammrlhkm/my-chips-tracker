import type { Metadata, Viewport } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';

const geistSans = Geist({ variable: '--font-geist-sans', subsets: ['latin'] });
const geistMono = Geist_Mono({ variable: '--font-geist-mono', subsets: ['latin'] });

// Absolute base for social preview URLs. Set NEXT_PUBLIC_SITE_URL to the public address when deployed.
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'Malaysia Semiconductor Ecosystem Tracker',
    template: '%s · MY Chips Tracker',
  },
  description:
    "Interactive map of Malaysia's semiconductor value chain (IC design, wafer fabs, OSAT, equipment, materials and R&D) tracked against National Semiconductor Strategy (NSS) targets.",
  keywords: ['Malaysia', 'semiconductor', 'NSS', 'wafer fab', 'OSAT', 'IC design', 'Penang', 'Kulim', 'ecosystem map'],
  openGraph: {
    title: 'Malaysia Semiconductor Ecosystem Tracker',
    description: "Every fab, OSAT, design house and lab on one live map, tracked against Malaysia's National Semiconductor Strategy.",
    type: 'website',
    siteName: 'MY Chips Tracker',
    locale: 'en_MY',
  },
  twitter: { card: 'summary_large_image' },
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: dark)', color: '#060a13' },
    { media: '(prefers-color-scheme: light)', color: '#e9eef6' },
  ],
  width: 'device-width',
  initialScale: 1,
};

// Applies the saved theme before first paint (no flash). Dark by default.
const themeScript = `try{var t=localStorage.getItem('theme');document.documentElement.dataset.theme=t==='light'?'light':'dark'}catch(e){document.documentElement.dataset.theme='dark'}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="h-full">{children}</body>
    </html>
  );
}
