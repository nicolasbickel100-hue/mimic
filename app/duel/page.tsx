'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Header } from '@/components/Header';
import { getOrCreateUser } from '@/lib/user';

export default function DuelLobby() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);

  const createDuel = async () => {
    setBusy(true);
    setError(null);
    try {
      const u = await getOrCreateUser();
      const res = await fetch('/api/duel/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: u.id }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'failed');
      router.push(`/duel/${data.code}`);
    } catch (e: any) {
      setError(e?.message ?? 'failed to create duel');
    } finally {
      setBusy(false);
    }
  };

  const join = () => {
    const c = code.trim().toUpperCase();
    if (c.length >= 4) router.push(`/duel/${c}`);
  };

  return (
    <div>
      <Header />
      <main className="mx-auto max-w-2xl px-6 py-12">
        <h1 className="font-serif text-3xl">1v1 Duel</h1>
        <p className="mt-3 text-muted leading-relaxed">
          Create a room, send the link. Two-minute round. Top two prompts get re-generated
          into images so you see exactly how close you got.
        </p>

        {error && (
          <div className="mt-6 rounded-md border border-bad/30 bg-bad/5 p-4 text-sm text-bad">
            {error}
          </div>
        )}

        <div className="mt-10 grid gap-8 md:grid-cols-2">
          <div className="rounded-md border border-line bg-white p-6">
            <h2 className="font-serif text-xl">Create a room</h2>
            <p className="mt-1 text-sm text-muted">
              Generates a share link. Round starts when you click Start.
            </p>
            <button
              onClick={createDuel}
              disabled={busy}
              className="mt-4 w-full rounded-md bg-ink px-5 py-2.5 font-medium text-paper hover:bg-accent transition-colors disabled:opacity-40"
            >
              {busy ? 'Creating…' : 'New duel'}
            </button>
          </div>

          <div className="rounded-md border border-line bg-white p-6">
            <h2 className="font-serif text-xl">Join by code</h2>
            <input
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="e.g. A3F9K2"
              className="mt-3 w-full rounded-md border border-line bg-paper px-3 py-2 font-mono text-lg outline-none focus:border-accent"
              maxLength={6}
            />
            <button
              onClick={join}
              disabled={code.trim().length < 4}
              className="mt-3 w-full rounded-md border border-ink px-5 py-2.5 font-medium hover:bg-ink hover:text-paper transition-colors disabled:opacity-40"
            >
              Join
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
