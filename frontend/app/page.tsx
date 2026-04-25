import React from 'react';
import { Shield, Search, Fingerprint, ArrowRight } from 'lucide-react';
import Link from 'next/link';

export default function Home() {
  return (
    <div className="flex flex-col items-center">
      <div className="text-center pt-16 pb-20 max-w-3xl" style={{ animation: 'fadeUp 0.4s ease-out forwards' }}>
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full mb-8 text-xs font-semibold tracking-widest uppercase"
          style={{ border: '1px solid rgba(0,210,160,0.4)', background: 'rgba(0,210,160,0.07)', color: 'rgba(0,210,160,0.9)', fontFamily: 'Share Tech Mono, monospace' }}>
          <span className="w-1.5 h-1.5 rounded-full inline-block" style={{ background: '#00d2a0', animation: 'blink 2s infinite', boxShadow: '0 0 8px #00d2a0' }}></span>
          Perceptual hashing + LSB watermarking
        </div>

        <h1 className="font-display font-black uppercase leading-none mb-6 tracking-tight" style={{ fontSize: 'clamp(42px, 6vw, 72px)' }}>
          <span className="block" style={{ background: 'linear-gradient(90deg, #34d399, #00d2a0, #6ee7b7)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
            Prove you
          </span>
          <span className="block" style={{ background: 'linear-gradient(90deg, #f59e0b, #fbbf24, #f97316)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text', filter: 'drop-shadow(0 0 20px rgba(245,158,11,0.4))' }}>
            made it first.
          </span>
        </h1>

        <p className="text-lg mb-10 leading-relaxed max-w-xl mx-auto" style={{ color: 'rgba(180,240,220,0.65)' }}>
          VaultMark fingerprints and invisibly watermarks your digital assets — so you can prove ownership, detect theft, and protect your work across the web.
        </p>

        <div className="flex gap-3 justify-center">
          <Link href="/protect"
            className="inline-flex items-center gap-2 px-6 py-3 font-bold rounded text-sm uppercase tracking-widest"
            style={{ background: 'linear-gradient(135deg, #00d2a0, #059669)', color: '#020d0f', fontFamily: 'Rajdhani', boxShadow: '0 0 28px rgba(0,210,160,0.45)' }}>
            Protect an asset <ArrowRight className="w-4 h-4" />
          </Link>
          <Link href="/detect"
            className="inline-flex items-center gap-2 px-6 py-3 font-bold rounded text-sm uppercase tracking-widest"
            style={{ border: '1px solid rgba(0,210,160,0.35)', color: '#d4f5ef', fontFamily: 'Rajdhani', background: 'rgba(0,210,160,0.06)' }}>
            Run Detection
          </Link>
        </div>
      </div>

      {/* Features */}
      <div className="w-full grid grid-cols-1 md:grid-cols-3 gap-4 mb-20">
        {[
          { icon: Fingerprint, title: 'Perceptual Hashing', desc: 'Generates a visual fingerprint that stays consistent across resizing, compression, and format changes.', tag: 'pHash', color: '#00d2a0' },
          { icon: Shield,      title: 'LSB Watermarking',  desc: 'Embeds invisible ownership payloads into pixel least-significant bits — imperceptible to the human eye.', tag: 'Steganography', color: '#f59e0b' },
          { icon: Search,      title: 'Async Detection',   desc: 'BullMQ-powered queue processes detection jobs in the background. Poll for results in real time.', tag: 'BullMQ + Redis', color: '#00d2a0' },
        ].map(({ icon: Icon, title, desc, tag, color }) => (
          <div key={title} className="card-hover rounded-xl p-6 transition-all"
            style={{ background: 'rgba(0,30,24,0.6)', border: '1px solid rgba(0,210,160,0.18)', backdropFilter: 'blur(8px)' }}>
            <div className="w-10 h-10 rounded-lg flex items-center justify-center mb-4" style={{ background: `${color}22`, border: `1px solid ${color}44` }}>
              <Icon className="w-5 h-5" style={{ color }} />
            </div>
            <div className="inline-block px-2 py-0.5 rounded mb-3 text-xs border" style={{ fontFamily: 'Share Tech Mono, monospace', color: 'rgba(180,240,220,0.5)', background: 'rgba(0,210,160,0.06)', borderColor: 'rgba(0,210,160,0.15)' }}>{tag}</div>
            <h3 className="font-bold text-sm mb-2 uppercase tracking-wider" style={{ fontFamily: 'Rajdhani', color: '#d4f5ef' }}>{title}</h3>
            <p className="text-sm leading-relaxed" style={{ color: 'rgba(180,240,220,0.6)' }}>{desc}</p>
          </div>
        ))}
      </div>

      {/* How it works */}
      <div className="w-full rounded-2xl p-8" style={{ background: 'rgba(0,30,24,0.6)', border: '1px solid rgba(0,210,160,0.18)', backdropFilter: 'blur(8px)' }}>
        <h2 className="font-display font-bold text-sm uppercase tracking-widest mb-6" style={{ color: '#00d2a0' }}>How it works</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { step: '01', title: 'Upload your asset',      desc: 'Drop any image or video into the Protect page.',                                         color: '#00d2a0' },
            { step: '02', title: 'Fingerprint & watermark',desc: 'We generate a pHash and embed your ownership payload invisibly.',                         color: '#f59e0b' },
            { step: '03', title: 'Detect with confidence', desc: 'Upload a suspicious file. We match against your registry instantly.',                     color: '#00d2a0' },
          ].map(({ step, title, desc, color }) => (
            <div key={step} className="flex gap-4">
              <div className="font-display text-2xl font-bold flex-shrink-0 w-8" style={{ color }}>{step}</div>
              <div>
                <div className="font-bold text-sm uppercase tracking-wider mb-1" style={{ fontFamily: 'Rajdhani', color: '#d4f5ef' }}>{title}</div>
                <div className="text-sm leading-relaxed" style={{ color: 'rgba(180,240,220,0.6)' }}>{desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
