'use client';
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import UploadZone from '@/components/UploadZone';
import StatusBadge from '@/components/StatusBadge';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export default function ProtectPage() {
  const [jobId, setJobId] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [result, setResult] = useState<any>(null);

  const handleUpload = async (file: File) => {
    try {
      const formData = new FormData();
      formData.append('file', file);
      
      setStatus('pending');
      setJobId(null);
      setResult(null);

      const res = await axios.post(`${API_URL}/api/protect`, formData);
      setJobId(res.data.jobId);
    } catch (err) {
      console.error(err);
      setStatus('failed');
    }
  };

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (jobId && status !== 'completed' && status !== 'failed') {
      interval = setInterval(async () => {
        try {
          const res = await axios.get(`${API_URL}/api/job/${jobId}`);
          setStatus(res.data.status);
          if (res.data.status === 'completed') {
            setResult(res.data.result);
          }
        } catch (err) {
          console.error(err);
        }
      }, 2000);
    }
    return () => clearInterval(interval);
  }, [jobId, status]);

  return (
    <div className="max-w-3xl mx-auto">
      <h1 className="text-3xl font-mono font-bold mb-2 text-accent">Protect Asset</h1>
      <p className="text-gray-400 mb-8">Upload an image or video to fingerprint and embed an invisible LSB watermark.</p>
      
      {!result && (
        <UploadZone onUpload={handleUpload} isLoading={!!jobId && status !== 'failed'} />
      )}

      {status && !result && (
        <div className="mt-8 text-center bg-card p-6 rounded-lg border border-card-hover">
          <p className="mb-4">Processing Job...</p>
          <StatusBadge status={status} />
        </div>
      )}

      {result && (
        <div className="mt-8 bg-card p-6 rounded-lg border border-accent/50 shadow-[0_0_15px_rgba(0,255,136,0.2)]">
          <h3 className="font-mono text-xl mb-4 text-accent">Protection Complete</h3>
          <div className="space-y-4">
            <div>
              <p className="text-sm text-gray-400">Original pHash</p>
              <p className="font-mono bg-background p-2 rounded break-all mt-1">{Array.isArray(result) ? result[0].phash : result.phash}</p>
            </div>
            <div>
              <p className="text-sm text-gray-400 mb-2">Protected File Downloads</p>
              <div className="mt-2 space-y-2">
                {Array.isArray(result) ? result.map((r, i) => (
                  <a key={i} href={`${API_URL}${r.watermarkedPath}`} target="_blank" rel="noreferrer" className="block px-4 py-2 bg-background border border-card-hover rounded text-accent hover:border-accent transition-colors font-mono text-sm">
                    Download Protected Frame {i + 1}
                  </a>
                )) : (
                  <a href={`${API_URL}${result.watermarkedPath}`} target="_blank" rel="noreferrer" className="inline-block px-4 py-2 bg-background border border-card-hover rounded text-accent hover:border-accent transition-colors font-mono text-sm">
                    Download Protected Asset
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
