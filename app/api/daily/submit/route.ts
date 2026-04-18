import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';
import { embed } from '@/lib/embeddings';
import { cosine, displayScore } from '@/lib/scoring';

export const runtime = 'nodejs';

/**
 * POST /api/daily/submit
 * Body: { userId: string, puzzleId: string, prompt: string }
 * Returns: { score, cosine, submissionId, prompt, rank, totalPlayers }
 *
 * Locks in a single submission per user per puzzle. Further POSTs return the
 * existing score (you only get one shot at the daily).
 */
export async function POST(req: NextRequest) {
  try {
    const { userId, puzzleId, prompt } = await req.json();
    if (!userId || !puzzleId || typeof prompt !== 'string' || !prompt.trim()) {
      return NextResponse.json({ error: 'missing fields' }, { status: 400 });
    }

    const db = supabaseAdmin();

    // Already submitted today's?
    const { data: prior } = await db
      .from('submissions')
      .select('id, score, prompt')
      .eq('user_id', userId)
      .eq('puzzle_id', puzzleId)
      .is('duel_id', null)
      .maybeSingle();
    if (prior) {
      return NextResponse.json({
        score: prior.score,
        submissionId: prior.id,
        alreadySubmitted: true,
        prompt: prior.prompt,
      });
    }

    // Fetch target
    const { data: puzzle } = await db
      .from('puzzles')
      .select('target_embedding, original_prompt')
      .eq('id', puzzleId)
      .single();
    if (!puzzle) return NextResponse.json({ error: 'puzzle not found' }, { status: 404 });

    let target: number[] | null = puzzle.target_embedding as number[] | null;
    if (!target || !Array.isArray(target)) {
      target = await embed(puzzle.original_prompt);
      await db.from('puzzles').update({ target_embedding: target }).eq('id', puzzleId);
    }

    const candidate = await embed(prompt);
    const cos = cosine(target, candidate);
    const score = displayScore(cos);

    const { data: sub, error: insErr } = await db
      .from('submissions')
      .insert({ user_id: userId, puzzle_id: puzzleId, prompt, score })
      .select('id')
      .single();
    if (insErr || !sub) {
      return NextResponse.json({ error: insErr?.message ?? 'insert failed' }, { status: 500 });
    }

    // Rank within today's daily
    const { count: total } = await db
      .from('submissions')
      .select('*', { count: 'exact', head: true })
      .eq('puzzle_id', puzzleId)
      .is('duel_id', null);

    const { count: better } = await db
      .from('submissions')
      .select('*', { count: 'exact', head: true })
      .eq('puzzle_id', puzzleId)
      .is('duel_id', null)
      .gt('score', score);

    return NextResponse.json({
      score,
      cosine: cos,
      submissionId: sub.id,
      prompt,
      rank: (better ?? 0) + 1,
      totalPlayers: total ?? 1,
    });
  } catch (err: any) {
    console.error('[daily/submit]', err);
    return NextResponse.json({ error: err?.message ?? 'internal error' }, { status: 500 });
  }
}
