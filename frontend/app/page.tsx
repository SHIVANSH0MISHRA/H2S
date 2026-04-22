import React from 'react';
import { Shield, Search, Database } from 'lucide-react';
import Link from 'next/link';

export default function Home() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] text-center">
      <h1 className="text-6xl font-mono font-bold mb-6 animate-glitch tracking-tighter">
        Prove you made it first.
      </h1>
      <p className="text-xl text-gray-400 max-w-2xl mb-12">
        VaultMark provides military-grade perceptual hashing and invisible LSB watermarking to track and protect your digital assets across the web.
      </p>
      
      <div className="flex gap-6 mb-20">
        <Link href="/protect" className="px-8 py-4 bg-accent text-background font-bold font-mono rounded hover:bg-white transition-colors duration-300">
          Protect My Asset
        </Link>
        <Link href="/detect" className="px-8 py-4 bg-card text-white font-bold font-mono border border-card-hover rounded hover:border-accent transition-colors duration-300">
          Detect Theft
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full max-w-4xl text-left">
        <div className="bg-card p-6 rounded-lg border border-card-hover hover:border-accent/50 transition-colors">
          <Shield className="text-accent mb-4 h-8 w-8" />
          <h3 className="font-mono text-xl font-bold mb-2">pHash Extraction</h3>
          <p className="text-gray-400 text-sm">Visual fingerprinting maps structural similarities regardless of compression or resizing.</p>
        </div>
        <div className="bg-card p-6 rounded-lg border border-card-hover hover:border-accent/50 transition-colors">
          <Database className="text-accent mb-4 h-8 w-8" />
          <h3 className="font-mono text-xl font-bold mb-2">LSB Watermarking</h3>
          <p className="text-gray-400 text-sm">Invisible payloads embedded directly into pixel least-significant bits for absolute proof of ownership.</p>
        </div>
        <div className="bg-card p-6 rounded-lg border border-card-hover hover:border-accent/50 transition-colors">
          <Search className="text-accent mb-4 h-8 w-8" />
          <h3 className="font-mono text-xl font-bold mb-2">Async BullMQ</h3>
          <p className="text-gray-400 text-sm">Distributed queue architecture handles video pipelines securely and asynchronously.</p>
        </div>
      </div>
    </div>
  );
}
