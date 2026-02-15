import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'ErrorFluent - Human-Readable Error Processing',
  description: 'Transform cryptic error codes into user-friendly messages with AI',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-bg-base text-text-primary font-sans antialiased">
        {children}
      </body>
    </html>
  )
}