'use client';
import React, { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { UploadCloud } from 'lucide-react';

interface Props {
  onUpload: (file: File) => void;
  isLoading?: boolean;
}

export default function UploadZone({ onUpload, isLoading }: Props) {
  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      onUpload(acceptedFiles[0]);
    }
  }, [onUpload]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop });

  return (
    <div
      {...getRootProps()}
      className={`border-2 border-dashed rounded-lg p-12 text-center cursor-pointer transition-all duration-300 ${
        isDragActive ? 'border-accent bg-accent/10' : 'border-card hover:border-accent/50 hover:bg-card-hover'
      } ${isLoading ? 'opacity-50 pointer-events-none' : ''}`}
    >
      <input {...getInputProps()} />
      <UploadCloud className="mx-auto h-12 w-12 text-accent mb-4 animate-bounce" />
      {isDragActive ? (
        <p className="font-mono text-accent">Drop the asset here...</p>
      ) : (
        <div>
          <p className="font-mono mb-2 text-lg">Drag & drop your asset here, or click to browse.</p>
          <p className="text-sm text-gray-500">Supports JPG, PNG, MP4, MOV</p>
        </div>
      )}
    </div>
  );
}
