import type { Metadata, Viewport } from 'next'
import { DM_Sans, Inter } from 'next/font/google'
import './globals.css'
import SwRegister from '@/components/SwRegister'
import InstallPrompt from '@/components/InstallPrompt'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-body',
  display: 'swap',
})

const dmSans = DM_Sans({
  subsets: ['latin'],
  variable: '--font-display',
  weight: ['400', '500', '600', '700'],
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'BrainDump',
  description: 'ADHD-friendly task manager. Brain dump, AI organizes.',
  manifest: '/manifest.json',
  icons: {
    icon:     [{ url: '/favicon.svg', type: 'image/svg+xml' }, { url: '/icon', type: 'image/png' }],
    shortcut: '/favicon.svg',
    apple:    '/icon',
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'BrainDump',
  },
}

export const viewport: Viewport = {
  themeColor: '#0c0c10',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: 'cover',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={`${inter.variable} ${dmSans.variable}`}>
      <body>
        {children}
        <SwRegister />
        <InstallPrompt />
      </body>
    </html>
  )
}
