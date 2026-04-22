import React from 'react';

interface Props {
  confidence: number;
  matchedFile?: string;   // marked optional — can be undefined/empty
  watermark: string | null;
  distance: number;
}

export default function ResultCard({ confidence, matchedFile, watermark, distance }: Props) {
  let confColor = 'text-green-500';
  if (confidence < 50) confColor = 'text-red-500';
  else if (confidence < 80) confColor = 'text-yellow-500';  // explicit: 50–79 = yellow, 80+ = green

  return (
    <div className="bg-card p-6 rounded-lg border border-card-hover mt-8 animate-fade-in shadow-2xl">
      <h3 className="font-mono text-xl mb-4 border-b border-card-hover pb-2">Analysis Result</h3>
      <div className="grid grid-cols-2 gap-6">
        <div>
          <p className="text-sm text-gray-400 mb-1">Confidence Score</p>
          <p className={`text-4xl font-mono font-bold ${confColor}`}>
            {confidence.toFixed(2)}%
          </p>
        </div>
        <div>
          <p className="text-sm text-gray-400 mb-1">Hamming Distance</p>
          <p className="text-2xl font-mono">{distance} / 64</p>  {/* removed inconsistent mt-2 */}
        </div>
        <div className="col-span-2 bg-background p-4 rounded border border-card-hover">
          <p className="text-sm text-gray-400 mb-1">Matched Asset</p>
          <p className="font-mono text-accent text-lg truncate">
            {matchedFile?.trim() ? matchedFile : 'No match found'}  {/* handles empty string too */}
          </p>
        </div>
        {watermark && (
          <div className="col-span-2 mt-2 bg-green-500/10 p-4 border border-green-500/30 rounded">
            <p className="text-sm font-bold text-green-500 mb-1">✔️ LSB Watermark Detected</p>
            <p className="font-mono text-xs break-all text-white">{watermark}</p>
          </div>
        )}
      </div>
    </div>
  );
}