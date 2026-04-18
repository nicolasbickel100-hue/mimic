import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';
import { embed } from '@/lib/embeddings';
import { cosine, displayScore } from '@/lib/scoring';

export const runtime = 'nodejs';

/**
 * POST /api/duel/submit
 * Body: { userId, duelId, prompt }
 * Replaces the user's prior submission for this duel (best attempt counts at reveal).
 */
export async function POST(req: NextRequest) {
  try {
    const { userId, duelId, prompt } = await req.json();
    if (!userId || !duelId || typeof prompt !== 'string' || !prompt.trim()) {
      return NextResponse.json({ error: 'missing fields' }, { status: 400 });
    }

    const db = supabaseAdmin();

    // Guard: duel must be active and not expired.
    const { data: duel } = await db
      .from('duels')
      .select('id, puzzle_id, status, ends_at')
      .eq('id', duelId)
      .single();
    if (!duel) return NextResponse.json({ error: 'duel not found' }, { status: 404 });
    if (duel.status !== 'active') {
      return NextResponse.json({ error: `duel ${duel.status}` }, { status: 400 });
    }
    if (duel.ends_at && new Date(duel.ends_at) < new Date()) {
      return NextResponse.json({ error: 'duel expired' }, { status: 400 });
    }

    const { data: puzzle } = await db
      .from('puzzles')
      .select('target_embedding, original_prompt')
      .eq('id', duel.puzzle_id)
      .single();
    if (!puzzle) return NextResponse.json({ error: 'puzzle missing' }, { status: 500 });

    let target: number[] | null = puzzle.target_embedding as number[] | null;
    if (!target || !Array.isArray(target)) {
      target = await embed(puzzle.original_prompt);
      await db.from('puzzles').update({ target_embedding: target }).eq('id', duel.puzzle_id);
    }
    const cand = await embed(prompt);
    const cos = cosine(target, cand);
    const score = displayScore(cos);

    // Keep only best-scoring submission per user in this duel.
    const { data: prior } = await db
      .from('submissions')
      .select('id, score')
      .eq('user_id', userId)
      .eq('duel_id', duelId)
      .maybeSingle();

    if (prior && prior.score >= score) {
      return NextResponse.json({ score: prior.score, kept: 'prior' });
    }

    if (prior) {
      await db
        .from('submissions')
        .update({ prompt, score })
        .eq('id', prior.id);
    } else {
      await db.from('submissions').insert({
        user_id: userId,
        puzzle_id: duel.puzzle_id,
        duel_id: duelId,
        prompt,
        score,
      });
    }

    return NextResponse.json({ score, cosine: cos, kept: 'new' });
  } catch (err: any) {
    console.error('[duel/submit]', err);
    return NextResponse.json({ error: err?.message ?? 'internal error' }, { status: 500 });
  }
}
