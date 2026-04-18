'use client';

import { useEffect, useMemo, useState } from 'react';
import { Header } from '@/components/Header';
import { TargetImage } from '@/components/TargetImage';
import { PromptInput } from '@/components/PromptInput';
import { ScoreBar } from '@/components/ScoreBar';
import { Countdown } from '@/components/Countdown';
import { ShareResult } from '@/components/ShareResult';
import { getOrCreateUser } from '@/lib/user';

type Puzzle = { date: string; puzzleId: string; imageUrl: string };
type Result = {
  score: number;
  rank: number;
  totalPlayers: number;
  submissionId: string;
  prompt: string;
};

const ROUND_SECONDS = 120;

export default function DailyPage() {
  const [puzzle, setPuzzle] = useState<Puzzle | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [pro, setPro] = useState(false);
  const [prompt, setPrompt] = useState('');
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [started, setStarted] = useState(false);
  const [endsAt] = useState<number>(() => Date.now() + ROUND_SECONDS * 1000);
  const [reveal, setReveal] = useState<{
    originalPrompt: string;
    targetImageUrl: string;
    yourImageUrl?: string;
  } | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const u = await getOrCreateUser();
        setUserId(u.id);
        setPro(u.pro);
        const res = await fetch('/api/daily');
        const data = await res.json();
        if (!res.ok) throw new Error(data.error ?? 'failed');
        setPuzzle(data);
      } catch (e: any) {
        setError(e?.message ?? 'failed to load');
      }
    })();
  }, []);

  const submit = async () => {
    if (!puzzle || !userId) return;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch('/api/daily/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, puzzleId: puzzle.puzzleId, prompt }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'failed');
      setResult({
        score: data.score,
        rank: data.rank ?? 1,
        totalPlayers: data.totalPlayers ?? 1,
        submissionId: data.submissionId,
        prompt: data.prompt ?? prompt,
      });
    } catch (e: any) {
      setError(e?.message ?? 'failed to submit');
    } finally {
      setBusy(false);
    }
  };

  const loadReveal = async () => {
    if (!result) return;
    setBusy(true);
    try {
      const res = await fetch('/api/daily/reveal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ submissionId: result.submissionId, pro }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'failed');
      setReveal(data);
    } catch (e: any) {
      setError(e?.message ?? 'failed to reveal');
    } finally {
      setBusy(false);
    }
  };

  const expired = useMemo(() => Date.now() >= endsAt, [endsAt]);

  return (
    <div>
      <Header />
      <main className="mx-auto max-w-4xl px-6 py-10">
        {error && (
          <div className="mb-6 rounded-md border border-bad/30 bg-bad/5 p-4 text-sm text-bad">
            {error}
          </div>
        )}

        {!puzzle ? (
          <div className="text-muted">Loading today's puzzle…</div>
        ) : (
          <div className="grid gap-10 md:grid-cols-2">
            <div>
              <div className="mb-4 flex items-center justify-between">
                <h1 className="font-serif text-2xl">Daily · {puzzle.date}</h1>
                {started && !result && <Countdown endsAt={endsAt} onExpire={submit} />}
              </div>
              <TargetImage src={puzzle.imageUrl} alt="today's target image" />
            </div>

            <div className="space-y-6">
              {!started && !result && (
                <div className="rounded-md border border-line bg-white p-5">
                  <h2 className="font-serif text-xl">You get one shot.</h2>
                  <p className="mt-2 text-muted leading-relaxed">
                    Study the image. When you click Start, a 2-minute timer begins. Write the
                    prompt you think made this image. Your prompt is compared to the original via
                    AI embeddings — closer wording, higher score.
                  </p>
                  <button
                    onClick={() => setStarted(true)}
                    className="mt-5 rounded-md bg-ink px-5 py-2.5 font-medium text-paper hover:bg-accent transition-colors"
                  >
                    Start
                  </button>
                </div>
              )}

              {started && !result && (
                <>
                  <PromptInput
                    value={prompt}
                    onChange={setPrompt}
                    onSubmit={submit}
                    disabled={busy || expired}
                    placeholder="What prompt made this image?"
                  />
                  <p className="text-xs text-muted">
                    Be specific: subject, medium, mood, style. You can only submit once.
                  </p>
                </>
              )}

              {result && (
                <div className="space-y-5">
                  <ScoreBar score={result.score} size="lg" />
                  <div className="rounded-md border border-line bg-white p-4">
                    <div className="text-xs uppercase tracking-wide text-muted">Your prompt</div>
                    <p className="mt-1 font-serif">{result.prompt}</p>
                  </div>
                  <div className="text-sm text-muted">
                    Ranked #{result.rank} of {result.totalPlayers} today
                  </div>

                  {!reveal && (
                    <button
                      onClick={loadReveal}
                      disabled={busy}
                      className="rounded-md border border-ink px-5 py-2.5 font-medium hover:bg-ink hover:text-paper transition-colors disabled:opacity-40"
                    >
                      {busy ? 'Revealing…' : 'Reveal original prompt'}
                    </button>
                  )}

                  {reveal && (
                    <div className="space-y-4">
                      <div className="rounded-md border border-line bg-white p-4">
                        <div className="text-xs uppercase tracking-wide text-muted">
                          Original prompt
                        </div>
                        <p className="mt-1 font-serif">{reveal.originalPrompt}</p>
                      </div>
                      {reveal.yourImageUrl && (
                        <div>
                          <div className="mb-2 text-xs uppercase tracking-wide text-muted">
                            Your prompt, regenerated
                          </div>
                          <TargetImage src={reveal.yourImageUrl} />
                        </div>
                      )}
                      <ShareResult score={result.score} puzzleDate={puzzle.date} />
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
