import type { Metadata } from 'next'
import { Inter, Lexend, JetBrains_Mono } from 'next/font/google'
import './globals.css'
import ThemeProvider from '@/components/providers/ThemeProvider'
import ToastMount from '@/components/ui/Toast'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

const lexend = Lexend({
  subsets: ['latin'],
  variable: '--font-lexend',
  display: 'swap',
})

const mono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'PRMM-Next-2 | Rakuten Ads Platform',
  description: 'Unified Ad Platform — Campaign Management, ECC, Agency, Admin',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="ja"
      data-theme="dark"
      className={`${inter.variable} ${lexend.variable} ${mono.variable}`}
    >
      <body>
        <ThemeProvider>
          {children}
          <ToastMount />
        </ThemeProvider>
      </body>
    </html>
  )
}
