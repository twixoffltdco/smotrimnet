import type { Metadata, Viewport } from 'next'
import { Inter } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import './globals.css'

const inter = Inter({ subsets: ["latin", "cyrillic"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: {
    default: 'Smotrim-net — Смотреть ТВ онлайн бесплатно',
    template: '%s | Smotrim-net'
  },
  description: 'Смотрите телеканалы онлайн бесплатно в прямом эфире. Новости, спорт, развлечения и многое другое. Качественное ТВ без регистрации.',
  keywords: ['ТВ онлайн', 'смотреть телевизор', 'прямой эфир', 'телеканалы бесплатно', 'онлайн ТВ', 'IPTV', 'StreamLIVETV'],
  authors: [{ name: 'Smotrim-net' }],
  creator: 'Smotrim-net',
  publisher: 'Smotrim-net',
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  openGraph: {
    type: 'website',
    locale: 'ru_RU',
    url: 'https://smotrim-net.vercel.app',
    siteName: 'Smotrim-net',
    title: 'Smotrim-net — Смотреть ТВ онлайн бесплатно',
    description: 'Смотрите телеканалы онлайн бесплатно в прямом эфире. Лучшие каналы России и мира.',
    images: [
      {
        url: '/og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'Smotrim-net - Онлайн ТВ',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Smotrim-net — Смотреть ТВ онлайн бесплатно',
    description: 'Смотрите телеканалы онлайн бесплатно в прямом эфире.',
  },
  alternates: {
    canonical: 'https://smotrim-net.vercel.app',
  },
}

export const viewport: Viewport = {
  themeColor: '#0a0a0a',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="ru" className="dark">
      <head>
        <link rel="icon" href="/favicon.ico" sizes="any" />
      </head>
      <body className={`${inter.variable} font-sans antialiased min-h-screen bg-background`}>
        {children}
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
