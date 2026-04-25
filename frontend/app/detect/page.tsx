'use client';
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '@/context/AuthContext';
import RequireAuth from '@/components/RequireAuth';
import UploadZone from '@/components/UploadZone';
import StatusBadge from '@/components/StatusBadge';
import ResultCard from '@/components/ResultCard';
import { Loader2 } from 'lucide-react';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
const card = { background: 'rgba(0,30,24,0.65)', border: '1px solid rgba(0,210,160,0.2)', backdropFilter: 'blur(10px)' };

function DetectPageInner() {
  const { authHeaders } = useAuth();
  const [jobId, setJobId]   = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [result, setResult] = useState<any>(null);

  const handleUpload = async (file: File) => {
    try {
      const fd = new FormData(); fd.append('file', file);
      setStatus('pending'); setJobId(null); setResult(null);
      const res = await axios.post(`${API_URL}/api/detect`, fd, { headers: authHeaders() });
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

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-8">
        <h1 className="font-display font-bold text-2xl uppercase tracking-widest mb-2" style={{ color: '#f59e0b' }}>Detect Theft</h1>
        <p className="text-sm" style={{ color: 'rgba(180,240,220,0.6)', fontFamily: 'Rajdhani' }}>Upload a suspicious image or video to check against the protected asset registry.</p>
      </div>

      <div className="rounded-xl p-6" style={card}>
        {!result && <UploadZone onUpload={handleUpload} isLoading={!!jobId && status !== 'failed' && status !== 'completed'} />}

        {status && !result && (
          <div className="mt-5 flex items-center justify-between p-4 rounded-lg" style={{ background: 'rgba(245,158,11,0.06)', border: '1px solid rgba(245,158,11,0.2)' }}>
            <div className="flex items-center gap-3">
              <Loader2 className="w-4 h-4 animate-spin" style={{ color: '#f59e0b' }} />
              <span className="text-sm font-semibold uppercase tracking-wider" style={{ color: 'rgba(180,240,220,0.7)', fontFamily: 'Rajdhani' }}>Analyzing identity...</span>
            </div>
            <StatusBadge status={status} />
          </div>
        )}
      </div>

      {result && (
        <>
          <ResultCard confidence={result.confidenceScore ?? 0} matchedFile={result.matchedAssetId} watermark={result.watermarkFound ?? null} distance={result.hammingDistance ?? 64} />
          <button onClick={() => { setResult(null); setStatus(null); setJobId(null); }}
            className="w-full mt-3 py-2 text-xs font-bold uppercase tracking-widest rounded-lg transition-all"
            style={{ color: 'rgba(180,240,220,0.5)', border: '1px solid rgba(0,210,160,0.18)', background: 'rgba(0,30,24,0.65)', fontFamily: 'Share Tech Mono' }}>
            Run another detection
          </button>
        </>
      )}
    </div>
  );
}

export default function DetectPage() {
  return <RequireAuth><DetectPageInner /></RequireAuth>;
}
