'use client';
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '@/context/AuthContext';
import RequireAuth from '@/components/RequireAuth';
import StatusBadge from '@/components/StatusBadge';
import { RefreshCw } from 'lucide-react';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
const card = { background: 'rgba(0,30,24,0.65)', border: '1px solid rgba(0,210,160,0.2)', backdropFilter: 'blur(10px)' };

function DashboardInner() {
  const { authHeaders } = useAuth();
  const [tab, setTab]               = useState<'assets' | 'detections'>('assets');
  const [assets, setAssets]         = useState<any[]>([]);
  const [detections, setDetections] = useState<any[]>([]);
  const [loading, setLoading]       = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const h = authHeaders();
      const [a, d] = await Promise.all([
        axios.get(`${API_URL}/api/assets`,     { headers: h }),
        axios.get(`${API_URL}/api/detections`, { headers: h }),
      ]);
      setAssets(a.data); setDetections(d.data);
    } finally { setLoading(false); }
  };

  useEffect(() => { loadData(); const i = setInterval(loadData, 10000); return () => clearInterval(i); }, []);

  const stats = [
    { label: 'Protected Assets',    value: assets.length,                                                color: '#00d2a0' },
    { label: 'Detections Run',      value: detections.length,                                            color: '#f59e0b' },
    { label: 'Matches Found',       value: detections.filter(d => (d.confidenceScore ?? 0) > 50).length, color: '#00d2a0' },
    { label: 'Watermarks Detected', value: detections.filter(d => d.watermarkFound).length,              color: '#f59e0b' },
  ];

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display font-bold text-2xl uppercase tracking-widest mb-2" style={{ color: '#00d2a0' }}>Dashboard</h1>
          <p className="text-sm" style={{ color: 'rgba(180,240,220,0.6)', fontFamily: 'Rajdhani' }}>Monitor your protected assets and detection history.</p>
        </div>
        <button onClick={loadData}
          className="flex items-center gap-2 px-4 py-2 text-xs font-bold uppercase tracking-widest rounded transition-all"
          style={{ color: 'rgba(180,240,220,0.6)', border: '1px solid rgba(0,210,160,0.2)', background: 'rgba(0,30,24,0.65)', fontFamily: 'Share Tech Mono' }}>
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} style={{ color: '#00d2a0' }} />
          Refresh
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {stats.map(({ label, value, color }) => (
          <div key={label} className="rounded-xl p-4" style={{ ...card, borderColor: `${color}30` }}>
            <p className="text-xs font-bold uppercase tracking-widest mb-1" style={{ color: 'rgba(180,240,220,0.45)', fontFamily: 'Share Tech Mono' }}>{label}</p>
            <p className="text-2xl font-bold font-display" style={{ color }}>{value}</p>
          </div>
        ))}
      </div>

      <div className="flex gap-1 mb-4 p-1 rounded-lg w-fit" style={{ background: 'rgba(0,210,160,0.04)', border: '1px solid rgba(0,210,160,0.15)' }}>
        {(['assets', 'detections'] as const).map(t => (
          <button key={t} onClick={() => setTab(t)}
            className="px-4 py-1.5 text-xs font-bold uppercase tracking-widest rounded transition-all"
            style={{
              fontFamily: 'Rajdhani',
              background: tab === t ? 'rgba(0,210,160,0.12)' : 'transparent',
              color: tab === t ? '#00d2a0' : 'rgba(180,240,220,0.45)',
              border: tab === t ? '1px solid rgba(0,210,160,0.3)' : '1px solid transparent',
            }}>
            {t} <span className="ml-1 opacity-60" style={{ fontFamily: 'Share Tech Mono' }}>{t === 'assets' ? assets.length : detections.length}</span>
          </button>
        ))}
      </div>

      <div className="rounded-xl overflow-hidden" style={card}>
        {tab === 'assets' ? (
          <table>
            <thead><tr><th>Filename</th><th>Upload Date</th><th>pHash</th><th>Watermark</th><th>Status</th></tr></thead>
            <tbody>
              {assets.map(a => (
                <tr key={a._id}>
                  <td className="font-semibold" style={{ color: '#d4f5ef' }}>{a.filename}</td>
                  <td style={{ fontFamily: 'Share Tech Mono', fontSize: '12px', color: 'rgba(180,240,220,0.6)' }}>{a.uploadedAt ? new Date(a.uploadedAt).toLocaleString() : '—'}</td>
                  <td style={{ fontFamily: 'Share Tech Mono', fontSize: '11px', color: 'rgba(180,240,220,0.45)' }}>{a.phash ? a.phash.slice(0, 12) + '…' : '—'}</td>
                  <td style={{ fontFamily: 'Share Tech Mono', fontSize: '11px', color: 'rgba(180,240,220,0.6)', maxWidth: '160px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{a.watermark || '—'}</td>
                  <td><StatusBadge status="completed" /></td>
                </tr>
              ))}
              {assets.length === 0 && <tr><td colSpan={5} className="text-center py-12" style={{ color: 'rgba(180,240,220,0.3)', fontFamily: 'Share Tech Mono', fontSize: '12px' }}>NO ASSETS PROTECTED YET.</td></tr>}
            </tbody>
          </table>
        ) : (
          <table>
            <thead><tr><th>Query File</th><th>Date</th><th>Matched Asset</th><th>Confidence</th><th>Watermark</th></tr></thead>
            <tbody>
              {detections.map(d => {
                const s = d.confidenceScore ?? 0;
                const c = s > 80 ? '#00d2a0' : s > 50 ? '#f59e0b' : '#ef4444';
                return (
                  <tr key={d._id}>
                    <td style={{ fontFamily: 'Share Tech Mono', fontSize: '11px', color: 'rgba(180,240,220,0.6)' }}>{d.queryFilename || '—'}</td>
                    <td style={{ fontFamily: 'Share Tech Mono', fontSize: '11px', color: 'rgba(180,240,220,0.6)' }}>{d.detectedAt ? new Date(d.detectedAt).toLocaleString() : '—'}</td>
                    <td style={{ fontFamily: 'Share Tech Mono', fontSize: '11px', color: 'rgba(180,240,220,0.6)' }}>{d.matchedAsset?.filename || 'Unknown'}</td>
                    <td><span className="font-bold font-display" style={{ color: c }}>{s.toFixed(1)}%</span></td>
                    <td style={{ fontFamily: 'Share Tech Mono', fontSize: '11px' }}>
                      {d.watermarkFound
                        ? <span style={{ color: '#00d2a0' }}>{String(d.watermarkFound).slice(0, 20)}…</span>
                        : <span style={{ color: 'rgba(180,240,220,0.3)' }}>None</span>}
                    </td>
                  </tr>
                );
              })}
              {detections.length === 0 && <tr><td colSpan={5} className="text-center py-12" style={{ color: 'rgba(180,240,220,0.3)', fontFamily: 'Share Tech Mono', fontSize: '12px' }}>NO DETECTIONS RUN YET.</td></tr>}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export default function DashboardPage() {
  return <RequireAuth><DashboardInner /></RequireAuth>;
}
