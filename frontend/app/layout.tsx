import './globals.css';
import React from 'react';
import Link from 'next/link';
import { Shield } from 'lucide-react';
import GearLayer from '@/components/GearLayer';

export const metadata = {
  title: 'VaultMark',
  description: 'Digital asset protection and detection.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="font-sans antialiased min-h-screen bg-background flex flex-col" style={{ position: 'relative' }}>
        <div className="fixed pointer-events-none" style={{ zIndex: 0, top: '-180px', left: '-80px', width: '600px', height: '600px', borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(0,210,160,0.16) 0%, transparent 70%)' }} />
        <div className="fixed pointer-events-none" style={{ zIndex: 0, bottom: '-80px', right: '-80px', width: '600px', height: '600px', borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(245,158,11,0.12) 0%, transparent 70%)' }} />
        <div className="fixed pointer-events-none" style={{ zIndex: 0, top: '40%', left: '50%', transform: 'translate(-50%,-50%)', width: '600px', height: '600px', borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(0,160,130,0.07) 0%, transparent 70%)' }} />

        <GearLayer />

        <nav className="sticky top-0 z-50 border-b border-border" style={{ background: 'rgba(2,13,15,0.75)', backdropFilter: 'blur(12px)' }}>
          <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2.5 group">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #00d2a0, #f59e0b)', boxShadow: '0 0 18px rgba(0,210,160,0.45)' }}>
                <Shield className="w-4 h-4" style={{ color: '#020d0f' }} />
              </div>
              <span className="font-display font-bold text-white tracking-widest text-[15px] uppercase">
                Vault<span style={{ color: '#00d2a0' }}>Mark</span>
              </span>
            </Link>
            <div className="flex items-center gap-1">
              {['protect', 'detect', 'dashboard'].map(route => (
                <Link key={route} href={`/${route}`} className="nav-link px-3 py-1.5 text-xs font-semibold uppercase tracking-widest rounded-md transition-colors"
                  style={{ color: 'rgba(180,240,220,0.6)', fontFamily: 'Rajdhani, sans-serif', letterSpacing: '2px' }}>
                  {route}
                </Link>
              ))}
              <Link href="/protect"
                className="ml-2 px-5 py-2 text-xs font-bold rounded uppercase tracking-widest transition-all"
                style={{ background: 'linear-gradient(135deg, #00d2a0, #059669)', color: '#020d0f', fontFamily: 'Rajdhani, sans-serif', letterSpacing: '2px', boxShadow: '0 0 22px rgba(0,210,160,0.4)' }}>
                Get Started
              </Link>
            </div>
          </div>
        </nav>

        <main className="flex-1 max-w-6xl w-full mx-auto px-6 py-10 relative" style={{ zIndex: 5 }}>
          {children}
        </main>

        <footer className="border-t border-border py-6 text-center text-xs relative" style={{ zIndex: 5, color: 'rgba(0,210,160,0.4)', fontFamily: 'Share Tech Mono, monospace' }}>
          VaultMark © {new Date().getFullYear()} — PROVE YOU MADE IT FIRST.
        </footer>
      </body>
    </html>
  );
}
