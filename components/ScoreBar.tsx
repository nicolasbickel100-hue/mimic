'use client';

import { scoreTier } from '@/lib/scoring';

export function ScoreBar({ score, size = 'md' }: { score: number; size?: 'sm' | 'md' | 'lg' }) {
  const tier = scoreTier(score);
  const color =
    tier.tone === 'great'
      ? 'bg-good'
      : tier.tone === 'good'
      ? 'bg-accent'
      : tier.tone === 'warn'
      ? 'bg-warn'
      : 'bg-bad';

  const textSize = size === 'lg' ? 'text-6xl' : size === 'sm' ? 'text-2xl' : 'text-4xl';
  const labelSize = size === 'lg' ? 'text-lg' : 'text-sm';

  return (
    <div>
      <div className="flex items-baseline gap-3">
        <span className={`${textSize} font-serif font-semibold tabular-nums`}>{score}</span>
        <span className="text-muted">/ 100</span>
        <span className={`${labelSize} ml-auto text-muted`}>{tier.label}</span>
      </div>
      <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-line">
        <div
          className={`h-full ${color} transition-all duration-700 ease-out`}
          style={{ width: `${Math.max(2, score)}%` }}
        />
      </div>
    </div>
  );
}
