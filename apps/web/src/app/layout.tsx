import type { Metadata, Viewport } from 'next';
import { cinzel, cormorant, inter } from '@/lib/fonts';
import { Navigation } from '@/components/layout/Navigation';
import { Footer } from '@/components/layout/Footer';
import { CustomCursor } from '@/components/layout/CustomCursor';
import { Toaster } from '@/components/ui/Toast';
import './globals.css';

export const viewport: Viewport = {
  themeColor: '#0A0A0F',
};

export const metadata: Metadata = {
  title: {
    default: 'Jazet — Premium Fits, Designed by You',
    template: '%s | Jazet',
  },
  description:
    'Fully contactless AI-powered custom traditional clothing. Design your Agbada, Kaftan, or Jallabiya — measured, made, and delivered to your door.',
  keywords: ['agbada', 'kaftan', 'traditional fashion', 'custom clothing', 'Nigeria', 'AI fashion'],
  authors: [{ name: 'Jazet', url: 'https://jazet.ng' }],
  openGraph: {
    type: 'website',
    locale: 'en_NG',
    url: 'https://jazet.ng',
    siteName: 'Jazet',
    title: 'Jazet — Premium Fits, Designed by You',
    description: 'AI-powered custom traditional clothing. Designed by you. Delivered to your door.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${cinzel.variable} ${cormorant.variable} ${inter.variable}`}
      suppressHydrationWarning
    >
      <body className="bg-obsidian text-ivory font-body antialiased">
        <CustomCursor />
        <Navigation />
        <main className="min-h-screen">{children}</main>
        <Footer />
        <Toaster />
      </body>
    </html>
  );
}
