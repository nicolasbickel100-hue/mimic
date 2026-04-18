import OpenAI from 'openai';

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

/**
 * Get a 1536-dim embedding vector for a piece of text using
 * OpenAI's text-embedding-3-small model (~$0.02 per 1M tokens).
 */
export async function embed(text: string): Promise<number[]> {
  const cleaned = text.trim().slice(0, 2000);
  if (!cleaned) throw new Error('empty text');

  const res = await openai.embeddings.create({
    model: 'text-embedding-3-small',
    input: cleaned,
  });
  return res.data[0].embedding;
}

/**
 * Batch helper — cheaper than N single calls.
 */
export async function embedMany(texts: string[]): Promise<number[][]> {
  const cleaned = texts.map((t) => t.trim().slice(0, 2000)).filter(Boolean);
  if (cleaned.length === 0) return [];
  const res = await openai.embeddings.create({
    model: 'text-embedding-3-small',
    input: cleaned,
  });
  return res.data.map((d) => d.embedding);
}
