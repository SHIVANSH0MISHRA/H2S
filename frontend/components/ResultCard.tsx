import React from 'react';
import { CheckCircle, XCircle, Minus } from 'lucide-react';

interface Props {
  confidence: number | null | undefined;
  matchedFile?: string;
  watermark: string | null;
  distance: number | null | undefined;
}

export default function ResultCard({ confidence, matchedFile, watermark, distance }: Props) {
  const c = confidence ?? 0;
  const d = distance ?? 64;

  const confColor  = c >= 80 ? '#00d2a0' : c >= 50 ? '#f59e0b' : '#ef4444';
  const confBorder = c >= 80 ? 'rgba(0,210,160,0.35)' : c >= 50 ? 'rgba(245,158,11,0.35)' : 'rgba(239,68,68,0.35)';
  const confBg     = c >= 80 ? 'rgba(0,210,160,0.08)' : c >= 50 ? 'rgba(245,158,11,0.08)' : 'rgba(239,68,68,0.08)';

  return (
    <div className="rounded-xl overflow-hidden mt-6" style={{ background: 'rgba(0,30,24,0.7)', border: '1px solid rgba(0,210,160,0.25)', backdropFilter: 'blur(10px)', animation: 'fadeUp 0.4s ease-out forwards' }}>
      <div className="px-6 py-4 border-b flex items-center justify-between" style={{ borderColor: 'rgba(0,210,160,0.15)', background: 'rgba(0,210,160,0.05)' }}>
        <h3 className="font-display font-bold text-xs uppercase tracking-widest" style={{ color: '#00d2a0' }}>Analysis Result</h3>
        {c >= 50
          ? <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest" style={{ color: '#00d2a0', fontFamily: 'Share Tech Mono' }}><CheckCircle className="w-4 h-4" /> Match found</span>
          : <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest" style={{ color: 'rgba(180,240,220,0.4)', fontFamily: 'Share Tech Mono' }}><Minus className="w-4 h-4" /> No match</span>
        }
      </div>

      <div className="p-6 grid grid-cols-2 gap-6">
        <div className="rounded-lg border p-4" style={{ background: confBg, border: `1px solid ${confBorder}` }}>
          <p className="text-xs font-bold uppercase tracking-widest mb-1" style={{ color: 'rgba(180,240,220,0.5)', fontFamily: 'Share Tech Mono' }}>Confidence</p>
          <p className="text-3xl font-bold font-display" style={{ color: confColor }}>{c.toFixed(1)}%</p>
        </div>
        <div className="rounded-lg border p-4" style={{ background: 'rgba(0,210,160,0.04)', border: '1px solid rgba(0,210,160,0.18)' }}>
          <p className="text-xs font-bold uppercase tracking-widest mb-1" style={{ color: 'rgba(180,240,220,0.5)', fontFamily: 'Share Tech Mono' }}>Hamming Distance</p>
          <p className="text-3xl font-bold font-display" style={{ color: '#d4f5ef' }}>{d}<span className="text-lg" style={{ color: 'rgba(180,240,220,0.4)' }}> / 64</span></p>
        </div>

        <div className="col-span-2 rounded-lg border p-4" style={{ background: 'rgba(0,210,160,0.04)', border: '1px solid rgba(0,210,160,0.18)' }}>
          <p className="text-xs font-bold uppercase tracking-widest mb-1" style={{ color: 'rgba(180,240,220,0.5)', fontFamily: 'Share Tech Mono' }}>Matched Asset</p>
          <p className="text-sm truncate" style={{ fontFamily: 'Share Tech Mono', color: '#d4f5ef' }}>{matchedFile?.trim() || 'No asset matched'}</p>
        </div>

        {watermark && (
          <div className="col-span-2 rounded-lg border p-4" style={{ background: 'rgba(0,210,160,0.08)', border: '1px solid rgba(0,210,160,0.35)' }}>
            <div className="flex items-center gap-2 mb-1">
              <CheckCircle className="w-4 h-4" style={{ color: '#00d2a0' }} />
              <p className="text-xs font-bold uppercase tracking-widest" style={{ color: '#00d2a0', fontFamily: 'Share Tech Mono' }}>LSB Watermark Detected</p>
            </div>
            <p className="text-xs break-all" style={{ fontFamily: 'Share Tech Mono', color: 'rgba(180,240,220,0.7)' }}>{watermark}</p>
          </div>
        )}
      </div>
    </div>
  );
}
