import type { Metadata, Viewport } from 'next'

import { SITE_URL as SITE } from '@/lib/site-url'

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: 'Bazaarly Digital Technology · Digital services for shops in Bengaluru',
  description: 'Google listing, WhatsApp, websites, online stores, social media and business software for local shops in Bengaluru. One team, free shop visit, we stay with you after setup.',
  openGraph: { title: 'Bazaarly Digital Technology', description: 'Don’t let your next customer walk into the shop next door. Digital services for local shops in Bengaluru.', type: 'website' },
}
export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#6b1230' }

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" suppressHydrationWarning>
      <head>
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link href="https://fonts.googleapis.com/css2?family=Baloo+Tamma+2:wght@500;600;700;800&display=swap" rel="stylesheet" />
        {/* Animations only when the visitor has not asked for less motion; set before the page paints */}
        <script dangerouslySetInnerHTML={{ __html: "try{if(!matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.classList.add('motion')}catch(e){}" }} />
      </head>
      <body>{children}</body>
    </html>
  )
}
