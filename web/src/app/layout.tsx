import type { Metadata, Viewport } from 'next';
import { DM_Sans, Libre_Baskerville } from 'next/font/google';
import Providers from '@/components/providers/Providers';
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from '@/lib/site';
import './globals.css';

const sans = DM_Sans({ subsets: ['latin'], variable: '--font-sans', display: 'swap' });
const serif = Libre_Baskerville({ subsets: ['latin'], weight: ['400', '700'], style: ['normal', 'italic'], variable: '--font-serif', display: 'swap' });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: 'Scent Studio | Premium Fragrances in Pakistan - Affordable Luxury Perfumes', template: '%s | Scent Studio' },
  description: SITE_DESCRIPTION,
  keywords: ['scent studio', 'perfumes Pakistan', 'luxury fragrances Pakistan', 'affordable perfumes Karachi', 'long lasting perfume', 'men perfume Pakistan', 'women perfume Pakistan'],
  authors: [{ name: SITE_NAME }],
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    siteName: SITE_NAME,
    title: 'Scent Studio | Premium Fragrances in Pakistan',
    description: 'Premium-inspired fragrances at affordable prices. Crafted in Karachi with high-quality fragrance oils. Fast nationwide delivery with COD.',
    url: SITE_URL,
    images: ['/favicon-512.png'],
  },
  twitter: { card: 'summary_large_image', images: ['/favicon-512.png'] },
  robots: { index: true, follow: true },
  icons: { icon: [{ url: '/favicon.ico', sizes: 'any' }, { url: '/favicon-32.png', sizes: '32x32', type: 'image/png' }, { url: '/favicon-192.png', sizes: '192x192', type: 'image/png' }], apple: '/apple-touch-icon.png' },
};

export const viewport: Viewport = { width: 'device-width', initialScale: 1 };

// Runs before paint so a saved dark-mode preference never flashes light.
const themeScript = `try{var t=localStorage.getItem('theme');if(t==='dark'){var r=document.documentElement;r.classList.add('dark');r.setAttribute('data-theme','dark');r.style.colorScheme='dark'}}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${serif.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="bg-luxury-cream text-luxury-charcoal font-sans antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
