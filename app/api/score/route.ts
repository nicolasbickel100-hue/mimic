import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';
import { embed } from '@/lib/embeddings';
import { cosine, displayScore } from '@/lib/scoring';

export const runtime = 'nodejs';

/**
 * POST /api/score
 * Body: { prompt: string, puzzleId: string }
 * Returns: { score: number (0-100), cosine: number }
 *
 * Does NOT persist anything — use /api/daily/submit or /api/duel/submit to save.
 * Useful for live "warm / cold" feedback as the player types.
 */
export async function POST(req: NextRequest) {
  try {
    const { prompt, puzzleId } = await req.json();
    if (typeof prompt !== 'string' || !prompt.trim()) {
      return NextResponse.json({ error: 'prompt required' }, { status: 400 });
    }
    if (typeof puzzleId !== 'string') {
      return NextResponse.json({ error: 'puzzleId required' }, { status: 400 });
    }

    const db = supabaseAdmin();
    const { data: puzzle, error } = await db
      .from('puzzles')
      .select('target_embedding, original_prompt')
      .eq('id', puzzleId)
      .single();
    if (error || !puzzle) {
      return NextResponse.json({ error: 'puzzle not found' }, { status: 404 });
    }

    // Lazy-embed the target if it wasn't stored at seed time.
    let target: number[] | null = puzzle.target_embedding as number[] | null;
    if (!target || !Array.isArray(target)) {
      target = await embed(puzzle.original_prompt);
      await db.from('puzzles').update({ target_embedding: target }).eq('id', puzzleId);
    }

    const candidate = await embed(prompt);
    const cos = cosine(target, candidate);
    const score = displayScore(cos);

    return NextResponse.json({ score, cosine: cos });
  } catch (err: any) {
    console.error('[score]', err);
    return NextResponse.json({ error: err?.message ?? 'internal error' }, { status: 500 });
  }
}
