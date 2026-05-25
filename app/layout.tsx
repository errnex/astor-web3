// app/layout.tsx
import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'ASTOR — Web3 & RealFi AI Assistant',
  description: 'Your intelligent navigator for Web3, NFTs, wallets, and RealFi on the Pharos Network.',
  keywords: ['Web3', 'AI', 'NFT', 'DeFi', 'RealFi', 'Pharos', 'blockchain', 'wallet'],
  authors: [{ name: 'Pharos Agent Center' }],
  icons: {
    icon: '/favicon.ico',
  },
  openGraph: {
    title: 'ASTOR — Web3 & RealFi AI Assistant',
    description: 'Your intelligent navigator for Web3, NFTs, wallets, and RealFi on the Pharos Network.',
    type: 'website',
  },
};

export const viewport: Viewport = {
  themeColor: '#050B18',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body className="antialiased star-bg" style={{ background: 'var(--astor-bg)', minHeight: '100vh' }}>
        {children}
      </body>
    </html>
  );
}
