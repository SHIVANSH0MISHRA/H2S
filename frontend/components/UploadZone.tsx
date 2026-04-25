'use client';
import React, { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { UploadCloud } from 'lucide-react';

interface Props { onUpload: (file: File) => void; isLoading?: boolean; }

export default function UploadZone({ onUpload, isLoading }: Props) {
  const onDrop = useCallback((files: File[]) => { if (files.length > 0) onUpload(files[0]); }, [onUpload]);
  const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop, disabled: isLoading });

  return (
    <div {...getRootProps()} className="rounded-xl p-12 text-center cursor-pointer transition-all duration-200 border-2 border-dashed"
      style={{
        borderColor: isDragActive ? '#00d2a0' : 'rgba(0,210,160,0.3)',
        background: isDragActive ? 'rgba(0,210,160,0.08)' : 'rgba(0,210,160,0.03)',
        boxShadow: isDragActive ? '0 0 30px rgba(0,210,160,0.15) inset' : 'none',
        opacity: isLoading ? 0.5 : 1,
        pointerEvents: isLoading ? 'none' : 'auto',
      }}>
      <input {...getInputProps()} />
      <div className="w-12 h-12 rounded-xl mx-auto mb-4 flex items-center justify-center transition-all"
        style={{ background: isDragActive ? '#00d2a0' : 'rgba(0,210,160,0.1)', border: `1px solid ${isDragActive ? '#00d2a0' : 'rgba(0,210,160,0.3)'}` }}>
        <UploadCloud className="w-6 h-6" style={{ color: isDragActive ? '#020d0f' : '#00d2a0' }} />
      </div>
      {isDragActive ? (
        <p className="font-bold uppercase tracking-widest text-sm" style={{ color: '#00d2a0', fontFamily: 'Rajdhani' }}>Drop it here</p>
      ) : (
        <div>
          <p className="font-bold text-sm mb-1 uppercase tracking-wider" style={{ color: '#d4f5ef', fontFamily: 'Rajdhani' }}>
            Drag & drop your file, or <span style={{ color: '#00d2a0' }}>browse</span>
          </p>
          <p className="text-xs" style={{ color: 'rgba(180,240,220,0.4)', fontFamily: 'Share Tech Mono' }}>JPG, PNG, MP4, MOV — up to 100MB</p>
        </div>
      )}
    </div>
  );
}
