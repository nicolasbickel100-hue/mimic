import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';

export const runtime = 'nodejs';

/**
 * POST /api/duel/join
 * Body: { userId: string, code: string }
 * Returns: { duelId, puzzleId, imageUrl, status, endsAt }
 */
export async function POST(req: NextRequest) {
  try {
    const { userId, code } = await req.json();
    if (!userId || !code) return NextResponse.json({ error: 'missing fields' }, { status: 400 });

    const db = supabaseAdmin();
    const { data: duel } = await db
      .from('duels')
      .select('id, puzzle_id, status, ends_at, puzzles(image_url)')
      .eq('code', code.toUpperCase())
      .single();
    if (!duel) return NextResponse.json({ error: 'duel not found' }, { status: 404 });

    // Upsert membership
    await db.from('duel_players').upsert({ duel_id: duel.id, user_id: userId });

    const puzzle = Array.isArray(duel.puzzles) ? duel.puzzles[0] : duel.puzzles;
    return NextResponse.json({
      duelId: duel.id,
      puzzleId: duel.puzzle_id,
      imageUrl: puzzle?.image_url,
      status: duel.status,
      endsAt: duel.ends_at,
    });
  } catch (err: any) {
    console.error('[duel/join]', err);
    return NextResponse.json({ error: err?.message ?? 'internal error' }, { status: 500 });
  }
}
