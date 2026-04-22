'use client';
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import StatusBadge from '@/components/StatusBadge';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export default function DashboardPage() {
  const [tab, setTab] = useState<'assets' | 'detections'>('assets');
  const [assets, setAssets] = useState<any[]>([]);
  const [detections, setDetections] = useState<any[]>([]);

  const loadData = async () => {
    try {
      const [assetsRes, detectionsRes] = await Promise.all([
        axios.get(`${API_URL}/api/assets`),
        axios.get(`${API_URL}/api/detections`)
      ]);
      setAssets(assetsRes.data);
      setDetections(detectionsRes.data);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    loadData();
    const int = setInterval(loadData, 10000);
    return () => clearInterval(int);
  }, []);

  return (
    <div className="max-w-6xl mx-auto">
      <h1 className="text-3xl font-mono font-bold mb-8 text-accent">Security Dashboard</h1>
      
      <div className="flex gap-4 mb-8 border-b border-card-hover pb-4">
        <button 
          onClick={() => setTab('assets')}
          className={`font-mono px-4 py-2 rounded transition-colors ${tab === 'assets' ? 'bg-accent text-background font-bold' : 'text-gray-400 hover:text-white'}`}
        >
          Protected Assets ({assets.length})
        </button>
        <button 
          onClick={() => setTab('detections')}
          className={`font-mono px-4 py-2 rounded transition-colors ${tab === 'detections' ? 'bg-accent text-background font-bold' : 'text-gray-400 hover:text-white'}`}
        >
          Detection Results ({detections.length})
        </button>
      </div>

      <div className="bg-card rounded-lg border border-card-hover overflow-x-auto">
        {tab === 'assets' ? (
          <table className="w-full text-sm">
            <thead className="bg-background/50">
              <tr>
                <th>Filename</th>
                <th>Upload Date</th>
                <th>pHash (Truncated)</th>
                <th>Watermark Payload</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {assets.map(a => (
                <tr key={a.id} className="hover:bg-card-hover transition-colors">
                  <td className="font-mono">{a.filename}</td>
                  <td>{new Date(a.uploaded_at).toLocaleString()}</td>
                  <td className="font-mono tracking-widest">{a.phash.slice(0, 8)}...</td>
                  <td className="font-mono text-xs">{a.watermark}</td>
                  <td><StatusBadge status="completed" /></td>
                </tr>
              ))}
              {assets.length === 0 && (
                <tr>
                  <td colSpan={5} className="text-center py-8 text-gray-500">No assets protected yet.</td>
                </tr>
              )}
            </tbody>
          </table>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-background/50">
              <tr>
                <th>Query Image</th>
                <th>Date</th>
                <th>Matched Asset</th>
                <th>Confidence</th>
                <th>Watermark Extracted</th>
              </tr>
            </thead>
            <tbody>
              {detections.map(d => (
                <tr key={d.id} className="hover:bg-card-hover transition-colors">
                  <td className="font-mono">{d.query_image_path.split('/').pop()}</td>
                  <td>{new Date(d.detected_at).toLocaleString()}</td>
                  <td className="font-mono">{d.matched_filename || 'Unknown'}</td>
                  <td>
                    <span className={`font-bold ${d.confidence_score > 80 ? 'text-green-500' : d.confidence_score > 50 ? 'text-yellow-500' : 'text-red-500'}`}>
                      {d.confidence_score.toFixed(1)}%
                    </span>
                  </td>
                  <td className="font-mono text-xs break-all">
                    {d.watermark_found ? <span className="text-green-500">{d.watermark_found}</span> : <span className="text-gray-500">None</span>}
                  </td>
                </tr>
              ))}
              {detections.length === 0 && (
                <tr>
                  <td colSpan={5} className="text-center py-8 text-gray-500">No detections run yet.</td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
