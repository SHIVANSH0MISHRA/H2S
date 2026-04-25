import React from 'react';

const cfg: Record<string, { bg: string; color: string; border: string; dot: string }> = {
  pending:    { bg: 'rgba(245,158,11,0.1)',  color: '#f59e0b', border: 'rgba(245,158,11,0.3)', dot: '#f59e0b' },
  processing: { bg: 'rgba(0,210,160,0.1)',   color: '#00d2a0', border: 'rgba(0,210,160,0.3)',  dot: '#00d2a0' },
  completed:  { bg: 'rgba(0,210,160,0.1)',   color: '#00d2a0', border: 'rgba(0,210,160,0.3)',  dot: '#00d2a0' },
  failed:     { bg: 'rgba(239,68,68,0.1)',   color: '#ef4444', border: 'rgba(239,68,68,0.3)',  dot: '#ef4444' },
};

export default function StatusBadge({ status }: { status: string }) {
  const s = cfg[status?.toLowerCase()] || cfg.pending;
  const isPulsing = status === 'processing';
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-bold uppercase tracking-widest border"
      style={{ background: s.bg, color: s.color, border: `1px solid ${s.border}`, fontFamily: 'Share Tech Mono, monospace' }}>
      <span className="w-1.5 h-1.5 rounded-full" style={{ background: s.dot, boxShadow: `0 0 6px ${s.dot}`, animation: isPulsing ? 'blink 1s infinite' : undefined }}></span>
      {status || 'pending'}
    </span>
  );
}
