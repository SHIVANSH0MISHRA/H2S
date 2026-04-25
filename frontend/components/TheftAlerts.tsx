'use client';
import React from 'react';
import { useAuth } from '@/context/AuthContext';
import { AlertTriangle, X } from 'lucide-react';

export default function TheftAlerts() {
  const { alerts, dismissAlert } = useAuth();
  if (alerts.length === 0) return null;

  return (
    <div className="fixed bottom-6 right-6 z-[100] flex flex-col gap-3 max-w-sm w-full">
      {alerts.map(a => (
        <div key={a.id} className="rounded-xl p-4 shadow-lg flex gap-3 items-start"
          style={{ background: 'rgba(239,68,68,0.12)', border: '1px solid rgba(239,68,68,0.4)', backdropFilter: 'blur(12px)', animation: 'fadeUp 0.3s ease-out' }}>
          <div className="w-8 h-8 rounded-lg flex-shrink-0 flex items-center justify-center" style={{ background: 'rgba(239,68,68,0.2)' }}>
            <AlertTriangle className="w-4 h-4" style={{ color: '#ef4444' }} />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-bold uppercase tracking-widest mb-1" style={{ color: '#ef4444', fontFamily: 'Share Tech Mono, monospace' }}>
              ⚠ Theft Alert
            </p>
            <p className="text-xs leading-relaxed" style={{ color: 'rgba(255,200,200,0.85)' }}>
              <span className="font-semibold" style={{ color: '#fca5a5' }}>@{a.detectorUsername}</span> tried to copy your asset{' '}
              <span className="font-semibold" style={{ color: '#fca5a5' }}>"{a.assetFilename}"</span>
            </p>
            <p className="text-xs mt-1" style={{ color: 'rgba(255,200,200,0.5)', fontFamily: 'Share Tech Mono, monospace' }}>
              File: {a.queryFilename} · {a.confidenceScore.toFixed(1)}% match · {new Date(a.timestamp).toLocaleTimeString()}
            </p>
          </div>
          <button onClick={() => dismissAlert(a.id)} className="flex-shrink-0 p-1 rounded transition-colors hover:bg-red-500/20">
            <X className="w-3.5 h-3.5" style={{ color: 'rgba(255,200,200,0.5)' }} />
          </button>
        </div>
      ))}
    </div>
  );
}
