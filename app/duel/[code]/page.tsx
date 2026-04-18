'use client';

import { useEffect, useState, useCallback } from 'react';
import { useParams } from 'next/navigation';
import { Header } from '@/components/Header';
import { TargetImage } from '@/components/TargetImage';
import { PromptInput } from '@/components/PromptInput';
import { ScoreBar } from '@/components/ScoreBar';
import { Countdown } from '@/components/Countdown';
import { ShareResult } from '@/components/ShareResult';
import { getOrCreateUser } from '@/lib/user';
import { supabase } from '@/lib/supabase';

type DuelState = {
  duelId: string;
  puzzleId: string;
  imageUrl: string;
  status: 'waiting' | 'active' | 'complete';
  endsAt: string | null;
};

type FinishPayload = {
  targetImageUrl: string;
  originalPrompt: string;
  submissions: Array<{
    id: string;
    prompt: string;
    score: number;
    imageUrl?: string;
    handle: string;
  }>;
};

export default function DuelRoom() {
  const params = useParams<{ code: string }>();
  const code = (params?.code ?? '').toString().toUpperCase();

  const [userId, setUserId] = useState<string | null>(null);
  const [state, setState] = useState<DuelState | null>(null);
  const [players, setPlayers] = useState<number>(1);
  const [prompt, setPrompt] = useState('');
  const [liveScore, setLiveScore] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [finish, setFinish] = useState<FinishPayload | null>(null);

  // Join the duel on mount
  useEffect(() => {
    (async () => {
      try {
        const u = await getOrCreateUser();
        setUserId(u.id);
        const res = await fetch('/api/duel/join', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ userId: u.id, code }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error ?? 'failed');
        setState(data);
      } catch (e: any) {
        setError(e?.message ?? 'failed to join');
      }
    })();
  }, [code]);

  // Subscribe to realtime updates on this duel
  useEffect(() => {
    if (!state?.duelId) return;
    const channel = supabase
      .channel(`duel:${state.duelId}`)
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'duels', filter: `id=eq.${state.duelId}` },
        (payload) => {
          const d: any = payload.new;
          setState((prev) =>
            prev ? { ...prev, status: d.status, endsAt: d.ends_at } : prev
          );
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'duel_players', filter: `duel_id=eq.${state.duelId}` },
        async () => {
          const { count } = await supabase
            .from('duel_players')
            .select('*', { count: 'exact', head: true })
            .eq('duel_id', state.duelId);
          setPlayers(count ?? 1);
        }
      )
      .subscribe();

    // initial player count
    (async () => {
      const { count } = await supabase
        .from('duel_players')
        .select('*', { count: 'exact', head: true })
        .eq('duel_id', state.duelId);
      setPlayers(count ?? 1);
    })();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [state?.duelId]);

  // When timer expires, trigger finish
  const triggerFinish = useCallback(async () => {
    if (!state?.duelId || finish) return;
    setBusy(true);
    try {
      const res = await fetch('/api/duel/finish', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ duelId: state.duelId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'failed');
      setFinish(data);
    } catch (e: any) {
      setError(e?.message ?? 'failed to finish');
    } finally {
      setBusy(false);
    }
  }, [state?.duelId, finish]);

  const start = async () => {
    if (!state?.duelId) return;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch('/api/duel/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ duelId: state.duelId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'failed');
      setState((s) => (s ? { ...s, status: 'active', endsAt: data.endsAt } : s));
    } catch (e: any) {
      setError(e?.message ?? 'failed to start');
    } finally {
      setBusy(false);
    }
  };

  const submit = async () => {
    if (!userId || !state?.duelId || !prompt.trim()) return;
    setBusy(true);
    try {
      const res = await fetch('/api/duel/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, duelId: state.duelId, prompt }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'failed');
      setLiveScore(data.score);
    } catch (e: any) {
      setError(e?.message ?? 'failed to submit');
    } finally {
      setBusy(false);
    }
  };

  const endsAtMs = state?.endsAt ? new Date(state.endsAt).getTime() : 0;
  const shareUrl = typeof window !== 'undefined' ? window.location.href : '';
  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
    } catch {}
  };

  return (
    <div>
      <Header />
      <main className="mx-auto max-w-4xl px-6 py-10">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <div className="text-xs uppercase tracking-wide text-muted">Duel</div>
            <h1 className="font-mono text-2xl">{code}</h1>
          </div>
          <div className="flex items-center gap-4 text-sm text-muted">
            <span>{players} player{players === 1 ? '' : 's'}</span>
            {state?.status === 'active' && endsAtMs > 0 && (
              <Countdown endsAt={endsAtMs} onExpire={triggerFinish} />
            )}
          </div>
        </div>

        {error && (
          <div className="mb-6 rounded-md border border-bad/30 bg-bad/5 p-4 text-sm text-bad">
            {error}
          </div>
        )}

        {!state ? (
          <div className="text-muted">Joining room…</div>
        ) : finish ? (
          <ResultsView finish={finish} />
        ) : (
          <div className="grid gap-10 md:grid-cols-2">
            <TargetImage src={state.imageUrl} alt="duel target" />
            <div className="space-y-5">
              {state.status === 'waiting' && (
                <div className="rounded-md border border-line bg-white p-5">
                  <h2 className="font-serif text-xl">Room open</h2>
                  <p className="mt-2 text-muted">
                    Share this link so a friend can join. Start when you're ready — everyone
                    joining after the round begins can still play out the timer.
                  </p>
                  <div className="mt-4 flex gap-2">
                    <input
                      readOnly
                      value={shareUrl}
                      className="flex-1 rounded border border-line bg-paper px-3 py-2 text-sm"
                    />
                    <button
                      onClick={copyLink}
                      className="rounded border border-ink px-3 py-2 text-sm hover:bg-ink hover:text-paper"
                    >
                      Copy
                    </button>
                  </div>
                  <button
                    onClick={start}
                    disabled={busy}
                    className="mt-4 w-full rounded-md bg-ink px-5 py-2.5 font-medium text-paper hover:bg-accent transition-colors disabled:opacity-40"
                  >
                    {busy ? 'Starting…' : 'Start round'}
                  </button>
                </div>
              )}

              {state.status === 'active' && (
                <>
                  <PromptInput
                    value={prompt}
                    onChange={setPrompt}
                    onSubmit={submit}
                    disabled={busy}
                  />
                  {liveScore !== null && (
                    <div>
                      <div className="mb-2 text-xs uppercase tracking-wide text-muted">
                        Your best so far
                      </div>
                      <ScoreBar score={liveScore} />
                      <p className="mt-2 text-xs text-muted">
                        Submit as many times as you want. Your best score is what counts at reveal.
                      </p>
                    </div>
                  )}
                </>
              )}

              {state.status === 'complete' && !finish && (
                <button
                  onClick={triggerFinish}
                  disabled={busy}
                  className="rounded-md border border-ink px-5 py-2.5 font-medium hover:bg-ink hover:text-paper disabled:opacity-40"
                >
                  {busy ? 'Generating reveal…' : 'Show results'}
                </button>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

function ResultsView({ finish }: { finish: FinishPayload }) {
  const winner = finish.submissions[0];
  return (
    <div className="space-y-10">
      <section>
        <h2 className="font-serif text-2xl">Results</h2>
        <p className="mt-1 text-muted">
          Original prompt: <span className="font-serif text-ink">{finish.originalPrompt}</span>
        </p>
      </section>

      <section className="grid gap-6 md:grid-cols-2">
        <div>
          <div className="mb-2 text-xs uppercase tracking-wide text-muted">Target</div>
          <TargetImage src={finish.targetImageUrl} />
        </div>
        {winner?.imageUrl && (
          <div>
            <div className="mb-2 text-xs uppercase tracking-wide text-muted">
              Winner's prompt, regenerated
            </div>
            <TargetImage src={winner.imageUrl} />
          </div>
        )}
      </section>

      <section className="space-y-4">
        {finish.submissions.map((s, i) => (
          <div key={s.id} className="rounded-md border border-line bg-white p-4">
            <div className="mb-2 flex items-baseline justify-between">
              <div className="font-serif">
                #{i + 1} · {s.handle}
              </div>
              <div className="font-mono text-lg tabular-nums">{s.score}</div>
            </div>
            <p className="text-muted">{s.prompt}</p>
          </div>
        ))}
      </section>

      {winner && <ShareResult score={winner.score} kind="duel" />}
    </div>
  );
}
