'use client';
import React from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { LogOut, User } from 'lucide-react';

export default function NavUser() {
  const { user, logout } = useAuth();
  const router = useRouter();

  if (!user) {
    return (
      <Link href="/login"
        className="ml-2 px-5 py-2 text-xs font-bold rounded uppercase tracking-widest transition-all"
        style={{ background: 'linear-gradient(135deg, #00d2a0, #059669)', color: '#020d0f', fontFamily: 'Rajdhani, sans-serif', letterSpacing: '2px', boxShadow: '0 0 22px rgba(0,210,160,0.4)' }}>
        Sign In
      </Link>
    );
  }

  return (
    <div className="ml-2 flex items-center gap-2 px-3 py-1.5 rounded-lg" style={{ border: '1px solid rgba(0,210,160,0.2)', background: 'rgba(0,210,160,0.06)' }}>
      <User className="w-3.5 h-3.5" style={{ color: '#00d2a0' }} />
      <span className="text-xs font-bold uppercase tracking-widest" style={{ color: '#d4f5ef', fontFamily: 'Share Tech Mono, monospace' }}>
        {user.username}
      </span>
      <button onClick={() => { logout(); router.replace('/login'); }} className="ml-1 p-0.5 rounded transition-colors hover:bg-red-500/20">
        <LogOut className="w-3 h-3" style={{ color: 'rgba(180,240,220,0.4)' }} />
      </button>
    </div>
  );
}
