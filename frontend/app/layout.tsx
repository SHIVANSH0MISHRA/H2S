import './globals.css';
import { Space_Mono, DM_Sans } from 'next/font/google';
import React from 'react';
import Link from 'next/link';

const spaceMono = Space_Mono({
  weight: ['400', '700'],
  subsets: ['latin'],
  variable: '--font-space-mono',
});

const dmSans = DM_Sans({
  weight: ['400', '500', '700'],
  subsets: ['latin'],
  variable: '--font-dm-sans',
});

export const metadata = {
  title: 'VaultMark',
  description: 'Prove you made it first. Digital asset protection and detection.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${spaceMono.variable} ${dmSans.variable}`}>
      <body className="font-sans antialiased min-h-screen bg-background flex flex-col">
        <nav className="border-b border-card p-6 flex items-center justify-between">
          <div className="font-mono text-xl font-bold tracking-tighter hover:text-accent transition-colors duration-300">
            <Link href="/">[VaultMark]</Link>
          </div>
          <div className="flex gap-6 font-mono text-sm">
            <Link href="/protect" className="hover:text-accent transition-colors">Protect</Link>
            <Link href="/detect" className="hover:text-accent transition-colors">Detect</Link>
            <Link href="/dashboard" className="hover:text-accent transition-colors">Dashboard</Link>
          </div>
        </nav>
        <main className="flex-1 max-w-6xl w-full mx-auto p-8">
          {children}
        </main>
      </body>
    </html>
  );
}
