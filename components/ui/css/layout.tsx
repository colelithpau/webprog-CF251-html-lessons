import type { Metadata, Viewport } from 'next'
import { Amatic_SC, Patrick_Hand } from 'next/font/google'
import './globals.css'

const display = Amatic_SC({ subsets: ['latin'], weight: ['400', '700'], variable: '--font-amatic' })
const body = Patrick_Hand({ subsets: ['latin'], weight: '400', variable: '--font-patrick' })

export const metadata: Metadata = {
  title: 'Lith | Player Profile',
  description: 'Meet Lith, a computer science student and aspiring SOC analyst exploring cybersecurity and machine learning.',
}
export const viewport: Viewport = { themeColor: '#10282d' }

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" className="bg-background"><body className={`${display.variable} ${body.variable} font-sans antialiased`}>{children}</body></html>
}
