import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { ThemeProvider } from 'next-themes';

import { Toaster } from '@/components/ui/sonner';
import './globals.css';

const inter = Inter({ variable: '--font-sans', subsets: ['latin', 'vietnamese'] });

export const metadata: Metadata = {
  title: 'Athena',
  description: 'Trợ lý học tập AI: nói mục tiêu, nhận lộ trình.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi" className={`${inter.variable} antialiased`} suppressHydrationWarning>
      <body className="min-h-dvh">
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          {children}
          <Toaster position="top-center" />
        </ThemeProvider>
      </body>
    </html>
  );
}
