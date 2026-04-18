'use client';

import { useState } from 'react';

/**
 * Wordle-style shareable result. Renders a small emoji grid + score.
 */
export function ShareResult({
  score,
  puzzleDate,
  kind = 'daily',
}: {
  score: number;
  puzzleDate?: string;
  kind?: 'daily' | 'duel';
}) {
  const [copied, setCopied] = useState(false);

  const tenths = Math.min(10, Math.max(0, Math.round(score / 10)));
  const bar =
    '🟩'.repeat(Math.max(0, Math.min(tenths, 7))) +
    '🟨'.repeat(Math.max(0, Math.min(tenths - 7, 2))) +
    '🟦'.repeat(Math.max(0, Math.min(tenths - 9, 1))) +
    '⬜'.repeat(Math.max(0, 10 - tenths));

  const header =
    kind === 'daily'
      ? `Mimic · Daily ${puzzleDate ?? ''}`.trim()
      : 'Mimic · Duel';
  const url = typeof window !== 'undefined' ? window.location.origin : 'mimic.app';
  const text = `${header}\n${bar} ${score}/100\n${url}`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // noop
    }
  };

  return (
    <div className="rounded-md border border-line bg-white p-4">
      <pre className="whitespace-pre-wrap font-mono text-sm leading-relaxed">{text}</pre>
      <button
        onClick={copy}
        className="mt-3 rounded bg-ink px-3 py-1.5 text-xs font-medium text-paper hover:bg-accent transition-colors"
      >
        {copied ? 'Copied ✓' : 'Copy result'}
      </button>
    </div>
  );
}
