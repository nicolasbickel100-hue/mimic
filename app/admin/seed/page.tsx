'use client';

import { useState } from 'react';
import { Header } from '@/components/Header';

export default function SeedAdmin() {
  const [password, setPassword] = useState('');
  const [count, setCount] = useState(10);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const run = async () => {
    setBusy(true);
    setError(null);
    setResult(null);
    try {
      const res = await fetch('/api/seed', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password, count }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'failed');
      setResult(data);
    } catch (e: any) {
      setError(e?.message ?? 'failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <Header />
      <main className="mx-auto max-w-2xl px-6 py-12">
        <h1 className="font-serif text-3xl">Seed puzzle library</h1>
        <p className="mt-3 text-muted">
          Generates target images from the curated prompt list. Costs ~$0.003 per image.
          Run this once after deploying, or re-run any time to top up the library.
        </p>

        <div className="mt-8 space-y-4 rounded-md border border-line bg-white p-6">
          <div>
            <label className="text-xs uppercase tracking-wide text-muted">Seed password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 w-full rounded border border-line bg-paper px-3 py-2"
            />
          </div>
          <div>
            <label className="text-xs uppercase tracking-wide text-muted">
              How many puzzles to generate
            </label>
            <input
              type="number"
              min={1}
              max={50}
              value={count}
              onChange={(e) => setCount(parseInt(e.target.value, 10) || 1)}
              className="mt-1 w-full rounded border border-line bg-paper px-3 py-2"
            />
            <p className="mt-1 text-xs text-muted">
              Estimated cost: ${(count * 0.003).toFixed(3)} · ~{count * 3}s to run
            </p>
          </div>
          <button
            onClick={run}
            disabled={busy || !password}
            className="rounded-md bg-ink px-5 py-2.5 font-medium text-paper hover:bg-accent transition-colors disabled:opacity-40"
          >
            {busy ? 'Generating…' : `Generate ${count} puzzles`}
          </button>
        </div>

        {error && (
          <div className="mt-6 rounded-md border border-bad/30 bg-bad/5 p-4 text-sm text-bad">
            {error}
          </div>
        )}

        {result && (
          <div className="mt-6 rounded-md border border-line bg-white p-6">
            <div className="grid grid-cols-3 gap-4 text-center">
              <Stat label="Generated" value={result.generated} />
              <Stat label="Failed" value={result.failed} />
              <Stat label="Library size" value={result.totalInLibrary} />
            </div>
            {result.remainingToSeed > 0 && (
              <p className="mt-4 text-sm text-muted">
                {result.remainingToSeed} more in the curated list. Run again to keep generating.
              </p>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <div className="font-serif text-3xl">{value}</div>
      <div className="text-xs uppercase tracking-wide text-muted">{label}</div>
    </div>
  );
}
