import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';

export const runtime = 'nodejs';

function shortCode() {
  const chars = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // no 0/O/1/I/L
  let out = '';
  for (let i = 0; i < 6; i++) out += chars[Math.floor(Math.random() * chars.length)];
  return out;
}

/**
 * POST /api/duel/create
 * Body: { userId: string }
 * Returns: { code, duelId, puzzleId, imageUrl }
 *
 * Picks a random puzzle and creates a duel room. Creator is auto-added as first player.
 */
export async function POST(req: NextRequest) {
  try {
    const { userId } = await req.json();
    if (!userId) return NextResponse.json({ error: 'userId required' }, { status: 400 });

    const db = supabaseAdmin();

    const { data: pool } = await db.from('puzzles').select('id, image_url');
    if (!pool || pool.length === 0) {
      return NextResponse.json({ error: 'no puzzles seeded yet' }, { status: 503 });
    }
    const pick = pool[Math.floor(Math.random() * pool.length)];

    let code = shortCode();
    let tries = 0;
    while (tries < 5) {
      const { data: exists } = await db.from('duels').select('id').eq('code', code).maybeSingle();
      if (!exists) break;
      code = shortCode();
      tries++;
    }

    const { data: duel, error } = await db
      .from('duels')
      .insert({ code, puzzle_id: pick.id, status: 'waiting' })
      .select('id')
      .single();
    if (error || !duel) {
      return NextResponse.json({ error: error?.message ?? 'insert failed' }, { status: 500 });
    }

    await db.from('duel_players').insert({ duel_id: duel.id, user_id: userId });

    return NextResponse.json({
      code,
      duelId: duel.id,
      puzzleId: pick.id,
      imageUrl: pick.image_url,
    });
  } catch (err: any) {
    console.error('[duel/create]', err);
    return NextResponse.json({ error: err?.message ?? 'internal error' }, { status: 500 });
  }
}
