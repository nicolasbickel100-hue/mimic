/**
 * Scoring utilities for Mimic.
 *
 * Raw cosine similarity between two text embeddings on OpenAI's
 * text-embedding-3-small typically lands in 0.15 (random) to 0.85 (near-identical
 * prompt). We remap that range to a 0-100 display score that feels rewarding:
 *  - ≥ 0.85 cosine → 95-100 ("matched")
 *  - ≥ 0.70       → 80-95  ("excellent")
 *  - ≥ 0.55       → 60-80  ("good")
 *  - ≥ 0.40       → 40-60  ("ok")
 *  - ≥ 0.25       → 20-40  ("cold")
 *  - <  0.25      → 0-20
 */

export function cosine(a: number[], b: number[]): number {
  if (a.length !== b.length) throw new Error('embedding length mismatch');
  let dot = 0;
  let na = 0;
  let nb = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    na += a[i] * a[i];
    nb += b[i] * b[i];
  }
  const denom = Math.sqrt(na) * Math.sqrt(nb);
  return denom === 0 ? 0 : dot / denom;
}

export function displayScore(cos: number): number {
  // Piecewise linear remap: makes mid-range cosines feel meaningful.
  const bands: Array<[number, number]> = [
    [0.85, 95],
    [0.70, 80],
    [0.55, 60],
    [0.40, 40],
    [0.25, 20],
    [0.00, 0],
  ];
  for (let i = 0; i < bands.length - 1; i++) {
    const [cHi, sHi] = bands[i];
    const [cLo, sLo] = bands[i + 1];
    if (cos >= cLo) {
      const clamped = Math.min(cos, cHi);
      const t = (clamped - cLo) / (cHi - cLo || 1);
      return Math.round(sLo + t * (sHi - sLo));
    }
  }
  return 0;
}

export function scoreTier(score: number): {
  label: string;
  tone: 'bad' | 'warn' | 'good' | 'great';
} {
  if (score >= 90) return { label: 'Matched', tone: 'great' };
  if (score >= 75) return { label: 'Excellent', tone: 'good' };
  if (score >= 55) return { label: 'Close', tone: 'good' };
  if (score >= 35) return { label: 'Warm', tone: 'warn' };
  return { label: 'Cold', tone: 'bad' };
}
