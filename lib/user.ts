import { supabase } from './supabase';

const KEY = 'mimic.userId';

/**
 * Get (or lazily create) an anonymous user record. We store the user id
 * in localStorage so returning visitors keep their history and Pro status.
 */
export async function getOrCreateUser(): Promise<{ id: string; handle: string | null; pro: boolean }> {
  if (typeof window === 'undefined') {
    throw new Error('getOrCreateUser must be called from the client');
  }

  const existing = localStorage.getItem(KEY);
  if (existing) {
    const { data, error } = await supabase
      .from('users')
      .select('id, handle, pro')
      .eq('id', existing)
      .single();
    if (!error && data) return data;
    // stale id — fall through and create a new one
    localStorage.removeItem(KEY);
  }

  const { data, error } = await supabase
    .from('users')
    .insert({})
    .select('id, handle, pro')
    .single();
  if (error || !data) throw error ?? new Error('failed to create user');
  localStorage.setItem(KEY, data.id);
  return data;
}

export async function setHandle(userId: string, handle: string) {
  const trimmed = handle.trim().slice(0, 24);
  if (!trimmed) return;
  await supabase.from('users').update({ handle: trimmed }).eq('id', userId);
}
