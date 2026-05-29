import type { Metadata, Viewport } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import { Toaster } from '@/components/ui/sonner'
import { ThemeProvider } from '@/components/theme-provider'
import './globals.css'

const geist = Geist({ 
  subsets: ['latin'],
  variable: '--font-geist-sans'
})

const geistMono = Geist_Mono({ 
  subsets: ['latin'],
  variable: '--font-geist-mono'
})

export const metadata: Metadata = {
  title: 'World Stickers 2026 | Colecione, Troque e Venda',
  description: 'A maior comunidade de colecionadores de figurinhas da Copa do Mundo 2026. Gerencie seu álbum, troque com outros fãs e complete sua coleção!',
  keywords: ['figurinhas', 'copa do mundo', '2026', 'coleção', 'troca', 'álbum', 'stickers', 'world cup'],
  authors: [{ name: 'World Stickers 2026' }],
  creator: 'World Stickers 2026',
  openGraph: {
    type: 'website',
    locale: 'pt_BR',
    url: 'https://worldstickers2026.app',
    title: 'World Stickers 2026 | Colecione, Troque e Venda',
    description: 'A maior comunidade de colecionadores de figurinhas da Copa do Mundo 2026.',
    siteName: 'World Stickers 2026',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'World Stickers 2026',
    description: 'Colecione, troque e venda figurinhas da Copa do Mundo 2026',
  },
  icons: {
    icon: [
      { url: '/icon-light-32x32.png', media: '(prefers-color-scheme: light)' },
      { url: '/icon-dark-32x32.png', media: '(prefers-color-scheme: dark)' },
      { url: '/icon.svg', type: 'image/svg+xml' },
    ],
    apple: '/apple-icon.png',
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: '#22c55e',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="pt-BR" className="bg-background" suppressHydrationWarning>
      <body className={`${geist.variable} ${geistMono.variable} font-sans antialiased min-h-screen`}>
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem={false}
          disableTransitionOnChange
        >
          {children}
          <Toaster richColors position="top-center" />
          {process.env.NODE_ENV === 'production' && <Analytics />}
        </ThemeProvider>
      </body>
    </html>
  )
}
