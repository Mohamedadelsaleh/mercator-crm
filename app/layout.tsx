import type { Metadata, Viewport } from 'next';
import { Space_Grotesk, JetBrains_Mono } from 'next/font/google';
import { Providers } from './providers';
import { Shell } from '@/components/shell';

const grotesk = Space_Grotesk({
  subsets: ['latin'],
  variable: '--font-grotesk',
  weight: ['400', '500', '600', '700'],
});
const mono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-mono', weight: ['400', '500', '600'] });

export const viewport: Viewport = {
  themeColor: '#070A0E',
};

export const metadata: Metadata = {
  openGraph: {
    images: [
      {
        url: "https://mercator-crm-dun.vercel.app/og.png",
        width: 1200,
        height: 630,
        alt: "Mercator revenue operations overview: open pipeline, won this quarter and the revenue chart",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    images: ["https://mercator-crm-dun.vercel.app/og.png"],
  },
  title: 'Mercator — revenue operations',
  description: 'Pipeline, accounts and activity for a revenue team that works the numbers.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${grotesk.variable} ${mono.variable}`}>
      <body>
        <Providers>
          <Shell>{children}</Shell>
        </Providers>
      </body>
    </html>
  );
}
