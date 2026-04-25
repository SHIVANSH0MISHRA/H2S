'use client';
import React, { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { Shield, Loader2 } from 'lucide-react';

const card = { background: 'rgba(0,30,24,0.65)', border: '1px solid rgba(0,210,160,0.2)', backdropFilter: 'blur(10px)' };

export default function LoginPage() {
  const { login, register } = useAuth();
  const router = useRouter();
  const [mode, setMode]       = useState<'login' | 'register'>('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError]     = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      if (mode === 'login') await login(username, password);
      else await register(username, password);
      router.replace('/dashboard');
    } catch (err: any) {
      setError(err?.response?.data?.error || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="w-12 h-12 rounded-xl mx-auto mb-4 flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg, #00d2a0, #f59e0b)', boxShadow: '0 0 24px rgba(0,210,160,0.4)' }}>
            <Shield className="w-6 h-6" style={{ color: '#020d0f' }} />
          </div>
          <h1 className="font-display font-bold text-xl uppercase tracking-widest mb-1" style={{ color: '#00d2a0' }}>
            {mode === 'login' ? 'Sign In' : 'Create Account'}
          </h1>
          <p className="text-xs uppercase tracking-widest" style={{ color: 'rgba(180,240,220,0.4)', fontFamily: 'Share Tech Mono, monospace' }}>
            VaultMark — Prove you made it first
          </p>
        </div>

        <div className="rounded-xl p-6" style={card}>
          {/* Tab toggle */}
          <div className="flex gap-1 mb-6 p-1 rounded-lg" style={{ background: 'rgba(0,210,160,0.04)', border: '1px solid rgba(0,210,160,0.12)' }}>
            {(['login', 'register'] as const).map(m => (
              <button key={m} onClick={() => { setMode(m); setError(''); }}
                className="flex-1 py-1.5 text-xs font-bold uppercase tracking-widest rounded transition-all"
                style={{
                  fontFamily: 'Rajdhani, sans-serif',
                  background: mode === m ? 'rgba(0,210,160,0.12)' : 'transparent',
                  color: mode === m ? '#00d2a0' : 'rgba(180,240,220,0.4)',
                  border: mode === m ? '1px solid rgba(0,210,160,0.3)' : '1px solid transparent',
                }}>
                {m === 'login' ? 'Sign In' : 'Register'}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-widest mb-1.5"
                style={{ color: 'rgba(180,240,220,0.5)', fontFamily: 'Share Tech Mono, monospace' }}>Username</label>
              <input
                type="text" value={username} onChange={e => setUsername(e.target.value)}
                required autoComplete="username" placeholder="your_username"
                className="w-full px-4 py-2.5 rounded-lg text-sm outline-none transition-all"
                style={{
                  background: 'rgba(0,210,160,0.05)', border: '1px solid rgba(0,210,160,0.25)',
                  color: '#d4f5ef', fontFamily: 'Share Tech Mono, monospace',
                }}
                onFocus={e => e.target.style.borderColor = 'rgba(0,210,160,0.6)'}
                onBlur={e  => e.target.style.borderColor = 'rgba(0,210,160,0.25)'}
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-widest mb-1.5"
                style={{ color: 'rgba(180,240,220,0.5)', fontFamily: 'Share Tech Mono, monospace' }}>Password</label>
              <input
                type="password" value={password} onChange={e => setPassword(e.target.value)}
                required autoComplete={mode === 'login' ? 'current-password' : 'new-password'} placeholder="••••••••"
                className="w-full px-4 py-2.5 rounded-lg text-sm outline-none transition-all"
                style={{
                  background: 'rgba(0,210,160,0.05)', border: '1px solid rgba(0,210,160,0.25)',
                  color: '#d4f5ef', fontFamily: 'Share Tech Mono, monospace',
                }}
                onFocus={e => e.target.style.borderColor = 'rgba(0,210,160,0.6)'}
                onBlur={e  => e.target.style.borderColor = 'rgba(0,210,160,0.25)'}
              />
            </div>

            {error && (
              <p className="text-xs py-2 px-3 rounded-lg" style={{ color: '#ef4444', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', fontFamily: 'Share Tech Mono, monospace' }}>
                {error}
              </p>
            )}

            <button type="submit" disabled={loading}
              className="w-full py-2.5 text-xs font-bold uppercase tracking-widest rounded-lg transition-all flex items-center justify-center gap-2"
              style={{ background: 'linear-gradient(135deg, #00d2a0, #059669)', color: '#020d0f', fontFamily: 'Rajdhani, sans-serif', boxShadow: '0 0 20px rgba(0,210,160,0.35)', opacity: loading ? 0.7 : 1 }}>
              {loading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              {mode === 'login' ? 'Sign In' : 'Create Account'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
