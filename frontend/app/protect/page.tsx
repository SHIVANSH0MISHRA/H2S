'use client';
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '@/context/AuthContext';
import RequireAuth from '@/components/RequireAuth';
import UploadZone from '@/components/UploadZone';
import StatusBadge from '@/components/StatusBadge';
import { Download, Hash, Loader2 } from 'lucide-react';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
const card = { background: 'rgba(0,30,24,0.65)', border: '1px solid rgba(0,210,160,0.2)', backdropFilter: 'blur(10px)' };

function ProtectPageInner() {
  const { authHeaders } = useAuth();
  const [jobId, setJobId]   = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [result, setResult] = useState<any>(null);

  const handleUpload = async (file: File) => {
    try {
      const fd = new FormData(); fd.append('file', file);
      setStatus('pending'); setJobId(null); setResult(null);
      const res = await axios.post(`${API_URL}/api/protect`, fd, { headers: authHeaders() });
      setJobId(res.data.jobId);
    } catch { setStatus('failed'); }
  };

  useEffect(() => {
    let t: NodeJS.Timeout;
    if (jobId && status !== 'completed' && status !== 'failed') {
      t = setInterval(async () => {
        try {
          const res = await axios.get(`${API_URL}/api/job/${jobId}`, { headers: authHeaders() });
          setStatus(res.data.status);
          if (res.data.status === 'completed') setResult(res.data.result);
        } catch {}
      }, 2000);
    }
    return () => clearInterval(t);
  }, [jobId, status]);

  const results = result ? (Array.isArray(result) ? result : [result]) : [];

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-8">
        <h1 className="font-display font-bold text-2xl uppercase tracking-widest mb-2" style={{ color: '#00d2a0' }}>Protect Asset</h1>
        <p className="text-sm" style={{ color: 'rgba(180,240,220,0.6)', fontFamily: 'Rajdhani' }}>Upload an image or video to fingerprint and embed an invisible LSB watermark.</p>
      </div>

      <div className="rounded-xl p-6" style={card}>
        {!result && <UploadZone onUpload={handleUpload} isLoading={!!jobId && status !== 'failed' && status !== 'completed'} />}

        {status && !result && (
          <div className="mt-5 flex items-center justify-between p-4 rounded-lg" style={{ background: 'rgba(0,210,160,0.06)', border: '1px solid rgba(0,210,160,0.2)' }}>
            <div className="flex items-center gap-3">
              <Loader2 className="w-4 h-4 animate-spin" style={{ color: '#00d2a0' }} />
              <span className="text-sm font-semibold uppercase tracking-wider" style={{ color: 'rgba(180,240,220,0.7)', fontFamily: 'Rajdhani' }}>Processing job...</span>
            </div>
            <StatusBadge status={status} />
          </div>
        )}

        {result && (
          <div className="space-y-4" style={{ animation: 'fadeUp 0.4s ease-out forwards' }}>
            <div className="flex items-center justify-between mb-2">
              <span className="font-display font-bold text-xs uppercase tracking-widest" style={{ color: '#00d2a0' }}>Protection Complete</span>
              <StatusBadge status="completed" />
            </div>
            <div className="rounded-lg p-4" style={{ background: 'rgba(0,210,160,0.06)', border: '1px solid rgba(0,210,160,0.2)' }}>
              <p className="text-xs font-bold uppercase tracking-widest mb-2 flex items-center gap-1.5" style={{ color: 'rgba(180,240,220,0.5)', fontFamily: 'Share Tech Mono' }}>
                <Hash className="w-3 h-3" style={{ color: '#f59e0b' }} /> Original pHash
              </p>
              <p className="text-xs break-all" style={{ fontFamily: 'Share Tech Mono', color: '#d4f5ef' }}>{results[0]?.phash || '—'}</p>
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-widest mb-2" style={{ color: 'rgba(180,240,220,0.5)', fontFamily: 'Share Tech Mono' }}>Protected Downloads</p>
              <div className="space-y-2">
                {results.map((r: any, i: number) => (
                  <a key={i} href={`${API_URL}${r.watermarkedPath}`} target="_blank" rel="noreferrer"
                    className="flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-bold uppercase tracking-wider transition-all"
                    style={{ background: 'rgba(245,158,11,0.06)', border: '1px solid rgba(245,158,11,0.25)', color: '#d4f5ef', fontFamily: 'Rajdhani' }}>
                    <Download className="w-4 h-4" style={{ color: '#f59e0b' }} />
                    {Array.isArray(result) ? `Protected Frame ${i + 1}` : 'Download Protected Asset'}
                  </a>
                ))}
              </div>
            </div>
            <button onClick={() => { setResult(null); setStatus(null); setJobId(null); }}
              className="w-full mt-2 py-2 text-xs font-bold uppercase tracking-widest rounded-lg transition-all"
              style={{ color: 'rgba(180,240,220,0.5)', border: '1px solid rgba(0,210,160,0.18)', background: 'transparent', fontFamily: 'Share Tech Mono' }}>
              Protect another asset
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default function ProtectPage() {
  return <RequireAuth><ProtectPageInner /></RequireAuth>;
}
