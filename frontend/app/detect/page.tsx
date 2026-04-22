'use client';
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import UploadZone from '@/components/UploadZone';
import StatusBadge from '@/components/StatusBadge';
import ResultCard from '@/components/ResultCard';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export default function DetectPage() {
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

      const res = await axios.post(`${API_URL}/api/detect`, formData);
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
      <h1 className="text-3xl font-mono font-bold mb-2 text-accent">Detect Theft</h1>
      <p className="text-gray-400 mb-8">Upload a suspicious image or video to check against the protected asset registry.</p>
      
      {!result && (
        <UploadZone onUpload={handleUpload} isLoading={!!jobId && status !== 'failed'} />
      )}

      {status && !result && (
        <div className="mt-8 text-center bg-card p-6 rounded-lg border border-card-hover">
          <p className="mb-4">Analyzing Identity...</p>
          <StatusBadge status={status} />
        </div>
      )}

      {result && (
        <ResultCard
          confidence={result.confidenceScore}
          matchedFile={result.matchedAssetId}
          watermark={result.watermarkFound}
          distance={result.hammingDistance}
        />
      )}
    </div>
  );
}
