import type { Metadata, Viewport } from 'next';
import { cookies } from 'next/headers';
import { asLocale } from '../lib/i18n';
import './globals.css';

export const metadata: Metadata = {
  title: 'AI HUB · Builders',
  description: 'AI HUB Builders workspace',
  manifest: '/manifest.webmanifest',
  icons: { icon: '/icon-192.png', apple: '/icon-192.png' },
  appleWebApp: { capable: true, title: 'AI HUB', statusBarStyle: 'black-translucent' },
  robots: { index: false, follow: false },
};
export const viewport: Viewport = { themeColor: '#071012', viewportFit: 'cover' };

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const locale = asLocale((await cookies()).get('ai_hub_locale')?.value);
  return <html lang={locale} dir={locale === 'ar' ? 'rtl' : 'ltr'}><body>{children}</body></html>;
}
