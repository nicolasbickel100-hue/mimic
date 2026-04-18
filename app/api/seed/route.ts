import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';
import { embed } from '@/lib/embeddings';
import { generateImage } from '@/lib/replicate';
import seedData from '@/data/seed-prompts.json';

export const runtime = 'nodejs';
export const maxDuration = 300; // 5 minutes

/**
 * POST /api/seed
 * Body: { password, count? }
 * Generates puzzle rows from data/seed-prompts.json. Skips prompts already in the DB.
 */
export async function POST(req: NextRequest) {
  try {
    const { password, count } = await req.json();
    if (password !== process.env.SEED_PASSWORD) {
      return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
    }

    const db = supabaseAdmin();

    const { data: existing } = await db.from('puzzles').select('original_prompt');
    const existingSet = new Set((existing ?? []).map((r) => r.original_prompt));

    const pending = (seedData as Array<{ prompt: string; difficulty: number; category: string }>)
      .filter((s) => !existingSet.has(s.prompt))
      .slice(0, Math.max(1, Math.min(count ?? 10, 50)));

    const results: Array<{ prompt: string; ok: boolean; error?: string }> = [];

    // Serial to be gentle on Replicate / keep cost predictable
    for (const seed of pending) {
      try {
        const imageUrl = await generateImage(seed.prompt);
        const emb = await embed(seed.prompt);
        const { error: insErr } = await db.from('puzzles').insert({
          image_url: imageUrl,
          original_prompt: seed.prompt,
          target_embedding: emb,
          difficulty: seed.difficulty,
          category: seed.category,
        });
        if (insErr) throw insErr;
        results.push({ prompt: seed.prompt, ok: true });
      } catch (err: any) {
        results.push({ prompt: seed.prompt, ok: false, error: err?.message });
      }
    }

    const { count: totalPuzzles } = await db
      .from('puzzles')
      .select('*', { count: 'exact', head: true });

    return NextResponse.json({
      generated: results.filter((r) => r.ok).length,
      failed: results.filter((r) => !r.ok).length,
      totalInLibrary: totalPuzzles ?? 0,
      remainingToSeed: Math.max(0, (seedData as any[]).length - (totalPuzzles ?? 0)),
      results,
    });
  } catch (err: any) {
    console.error('[seed]', err);
    return NextResponse.json({ error: err?.message ?? 'internal error' }, { status: 500 });
  }
}
