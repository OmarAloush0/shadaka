import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Tarteel Studio - صمم فيديوهات قرآنية باحترافية',
  description: 'استديو متكامل لتحويل التلاوات الصوتية إلى مرئيات مذهلة',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="ar" dir="rtl">
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Noto+Naskh+Arabic:wght@400;500;600;700&family=Scheherazade+New:wght@400;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  )
}
