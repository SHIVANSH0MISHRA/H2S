import React from 'react';

export default function StatusBadge({ status }: { status: string }) {
  const colors: Record<string, string> = {
    pending: 'bg-yellow-500/20 text-yellow-500 border-yellow-500/50',
    processing: 'bg-blue-500/20 text-blue-500 border-blue-500/50',
    completed: 'bg-green-500/20 text-green-500 border-green-500/50',
    failed: 'bg-red-500/20 text-red-500 border-red-500/50',
  };

  const className = colors[status?.toLowerCase()] || colors.pending;

  return (
    <span className={`px-2 py-1 rounded text-xs font-mono font-bold border uppercase tracking-wider ${className}`}>
      {status || 'pending'}
    </span>
  );
}
