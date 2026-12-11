import type { Metadata } from 'next'
import '@jji/ui/styles.css'
import './globals.css'
import './pages.css'
import { TopButton } from '@jji/ui'
import Header from '@/components/layout/Header'
import GlobalClientEffects from '@/components/layout/GlobalClientEffects'

export const metadata: Metadata = {
  metadataBase: new URL('https://mo.jji.kr'),
  title: 'Studio | JJI-MO',
  description: '웹, 모바일, 디자인 — 디지털 경험을 만드는 크리에이티브 스튜디오',
  alternates: {
    canonical: '/',
  },
  openGraph: {
    title: 'Studio | JJI-MO',
    description: '웹, 모바일, 디자인 — 디지털 경험을 만드는 크리에이티브 스튜디오',
    url: '/',
    siteName: 'JJI-MO',
    locale: 'ko_KR',
    type: 'website',
    images: [
      {
        url: '/og/default.jpg',
        width: 1200,
        height: 630,
        alt: 'JJI-MO',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Studio | JJI-MO',
    description: '웹, 모바일, 디자인 — 디지털 경험을 만드는 크리에이티브 스튜디오',
    images: ['/og/default.jpg'],
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko" data-scroll-behavior="smooth">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* 영문 폰트 Satoshi (Fontshare 무료 웹폰트) */}
        <link href="https://api.fontshare.com/v2/css?f[]=satoshi@300,400,500,700,900&display=swap" rel="stylesheet" />
        {/* Zalando Sans (본문·디스플레이) + Fira Code (라벨·모노) */}
        <link href="https://fonts.googleapis.com/css2?family=Zalando+Sans:wght@200..900&family=Fira+Code:wght@300..700&display=swap" rel="stylesheet" />
      </head>
      <body>
        <GlobalClientEffects />
        <Header />
        <main style={{ minHeight: '100vh' }}>{children}</main>
        <TopButton />
      </body>
    </html>
  )
}
