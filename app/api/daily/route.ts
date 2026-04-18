import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * GET /api/daily
 * Returns today's daily puzzle (image_url + puzzle_id). Assigns one on first access
 * of the day by picking a random unused puzzle from the library.
 */
export async function GET() {
  const db = supabaseAdmin();
  const today = new Date().toISOString().slice(0, 10); // YYYY-MM-DD in UTC

  // Is one already assigned?
  const { data: existing } = await db
    .from('daily_puzzles')
    .select('puzzle_id, puzzles(id, image_url)')
    .eq('date', today)
    .maybeSingle();

  if (existing?.puzzles) {
    const p = Array.isArray(existing.puzzles) ? existing.puzzles[0] : existing.puzzles;
    return NextResponse.json({
      date: today,
      puzzleId: p.id,
      imageUrl: p.image_url,
    });
  }

  // Pick a random puzzle not used in the last 60 days
  const sixtyDaysAgo = new Date(Date.now() - 60 * 86400 * 1000).toISOString().slice(0, 10);
  const { data: recent } = await db
    .from('daily_puzzles')
    .select('puzzle_id')
    .gte('date', sixtyDaysAgo);
  const usedIds = new Set((recent ?? []).map((r) => r.puzzle_id));

  const { data: pool } = await db.from('puzzles').select('id, image_url');
  const available = (pool ?? []).filter((p) => !usedIds.has(p.id));

  if (available.length === 0) {
    return NextResponse.json(
      { error: 'no puzzles seeded yet — visit /admin/seed' },
      { status: 503 }
    );
  }

  const pick = available[Math.floor(Math.random() * available.length)];
  await db.from('daily_puzzles').insert({ date: today, puzzle_id: pick.id });

  return NextResponse.json({
    date: today,
    puzzleId: pick.id,
    imageUrl: pick.image_url,
  });
}
