import '@/app/globals.css'
import { AppRouterCacheProvider } from '@mui/material-nextjs/v15-appRouter'
import { Montserrat } from 'next/font/google'
import type { Metadata, Viewport } from 'next'
import { getMainOrganizationSchema } from './lib/structured-data'
import { Analytics } from '@vercel/analytics/next'

const montserrat = Montserrat({
  subsets: ['latin'],
  weight: ['100', '200', '300', '400', '500', '600', '700', '800', '900'],
  variable: '--font-montserrat',
  display: 'swap',
  preload: true,
})

export const metadata: Metadata = {
  title: {
    default: 'Pick and Travel',
    template: '%s | Pick and Travel'
  },
  description: 'Izaberite agencijsko putovanje brže i lakše nego ikad',
  manifest: '/manifest.json',
  keywords: [
    // Brand variations
    'pick and travel',
    'pickandtravel',
    'pick & travel',

    // Core travel services
    'putovanja',
    'turizam',

    // Agencies
    'turističke agencije',
    'turistička agencija',
    'turističke agencije srbija',
    'turističke agencije beograd',
    'turističke agencije novi sad',
    'turističke agencije niš',
    'agencije za putovanja',

    // Booking terms
    'first minute ponude',
    'last minute ponude',

    // Popular summer destinations
    'letovanje grčka',
    'letovanje turska',
    'letovanje italija',
    'letovanje španija',
    'letovanje egipat',
    'letovanje crna gora',
    'letovanje hrvatska',
    'letovanje bugarska',
    'letovanje tunis',
    'letovanje kipar',
    'letovanje malta',
    'letovanje slovenija',
    'letovanje albanija',
    'grčka leto 2026',
    'last minute grčka',
    'crna gora leto 2026',
    'last minute crna gora',
    'last minute italija',
    'italija leto 2026',
    'turska leto 2026',
    'last minute turska',
    'španija leto 2026',
    'last minute španija',
    'last minute egipat',
    'egipat leto 2026',
    'tunis leto 2026',
    'last minute tunis',
    'last minute kipar',
    'kipar leto 2026',
    'malta leto 2026',
    'last minute malta',
    'last minute bugarska',
    'bugarska leto 2026',
    'slovenija leto 2026',
    'last minute slovenija',
    'hrvatska leto 2026',
    'last minute hrvatska',
    'last minute albanija',
    'albanija leto 2026',

    // Winter destinations
    'skijanje 2025',
    'skijanje 2026',
    'last minute zimovanje',
    'last minute skijanje',
    'skijanje kopaonik',
    'last minute kopaonik',
    'skijanje alpi',
    'italija skijanje',
    'francuska skijanje',
    'austrija skijanje',
    'švajcarska skijanje',
    'srbija skijanje',
    'bugarska skijanje',
    'bansko skijanje',
    'slovenija skijanje',
    'jahorina skijanje',

    // New Year destinations
    'nova godina 2026',
    'docek nove godine',
    'docek nove godine 2026',
    'nova godina 2026 putovanja',
    'nova godina last minute',
    'nova godina budimpešta',
    'nova godina rim',
    'nova godina prag',
    'nova godina amsterdam',
    'nova godina beč',
    'malta nova godina',
    'solun nova godina',

    // Cruise destinations
    'krstarenje 2025',
    'krstarenje 2026',
    'krstarenje mediteranom',
    'krstarenje dunavom',
    'krstarenje srbija',

    // World destinations
    'tajland putovanje',
    'kina putovanje',
    'japan putovanje',
    'indija putovanje',
    'maldivi putovanje',
    'dubai putovanje',
    'brazil putovanje',
    'meksiko putovanje',
    'kuba putovanje',
    'dominikanska republika putovanje',
    'amerika putovanje',

    // European cities and destinations
    'gradovi evrope',
    'jeftina putovanja evropski gradovi',

    // Property types & amenities
    'hoteli',
    'apartmani',
    'aranžmani'
  ],
  metadataBase: new URL('https://pickandtravel.com'),
  twitter: {
    card: 'summary_large_image',
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#000000' },
  ],
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const organizationSchema = getMainOrganizationSchema()

  return (
    <html lang="sr" className={montserrat.variable}>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organizationSchema)
          }}
        />
      </head>
      <body className={montserrat.className}>
        <AppRouterCacheProvider>
          {children}
          <Analytics />
        </AppRouterCacheProvider>
      </body>
    </html>
  )
}
