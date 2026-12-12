import type { Metadata, Viewport } from 'next'

const SITE = process.env.NEXT_PUBLIC_SITE_URL || 'https://bazaarlydigital.in'

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: 'Bazaarly Digital Technology · Online stores and digital services for shops in Bengaluru',
  description: 'Your own online store from ₹8,000, plus Google listing, WhatsApp, websites, social media and business software for local shops. One team, free shop visit, we stay with you after setup.',
  openGraph: { title: 'Bazaarly Digital Technology', description: 'Your shop, open online 24 hours a day. Online stores and digital services for local shops.', type: 'website' },
}
export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#6b1230' }

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN">
      <head>
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link href="https://fonts.googleapis.com/css2?family=Baloo+Tamma+2:wght@500;600;700;800&display=swap" rel="stylesheet" />
      </head>
      <body>{children}</body>
    </html>
  )
}
