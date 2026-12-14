import type { Metadata, Viewport } from 'next';
import { Bricolage_Grotesque, Figtree } from 'next/font/google';
import { branding } from '@/lib/branding';
import Link from 'next/link';
import TopBar from '@/components/TopBar';
import SWRegister from '@/components/SWRegister';
import Cloak from '@/components/Cloak';
import './globals.css';

const display = Bricolage_Grotesque({ subsets: ['latin'], variable: '--font-display' });
const body = Figtree({ subsets: ['latin'], variable: '--font-body' });

export const metadata: Metadata = {
  title: { default: branding.siteTitle, template: `%s · ${branding.siteTitle}` },
  description: branding.description,
  openGraph: { title: branding.siteTitle, description: branding.description, type: 'website' },
  twitter: { card: 'summary', title: branding.siteTitle, description: branding.description },
};

// maximumScale/userScalable lock pinch-zoom on iPad: a stray two-finger pinch used to rescale
// the page and drag the game out of view. The game surface also blocks gesture* events.
export const viewport: Viewport = {
  themeColor: branding.themeColor,
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(branding.jsonLd) }}
        />
        <SWRegister />
        <TopBar />
        {children}
        <Cloak />
        <footer className="frame small muted" style={{ paddingBlock: '24px 40px' }}>
          <Link href="/about">Credits and licenses</Link>
        </footer>
      </body>
    </html>
  );
}
