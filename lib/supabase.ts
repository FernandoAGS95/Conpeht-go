import { createClient } from '@supabase/supabase-js';
import { SUPABASE_URL, SUPABASE_ANON_KEY } from './constants';

/**
 * true solo si hay credenciales reales en el .env.
 * Permite que la app corra 100% offline (seed local) cuando no hay backend,
 * y active sync/auth cuando se configura Supabase.
 */
export const isSupabaseConfigured =
  SUPABASE_URL.startsWith('http') && SUPABASE_ANON_KEY.length > 20;

// Cuando no hay credenciales usamos placeholders validos para que createClient
// no lance en el arranque; ningun request se dispara salvo que isSupabaseConfigured.
export const supabase = createClient(
  isSupabaseConfigured ? SUPABASE_URL : 'http://localhost:54321',
  isSupabaseConfigured ? SUPABASE_ANON_KEY : 'public-anon-placeholder',
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
    },
  }
);

export async function signInAnonymously() {
  if (!isSupabaseConfigured) return null;
  const { data, error } = await supabase.auth.signInAnonymously();
  if (error) throw error;
  return data;
}

export async function getCurrentUser() {
  if (!isSupabaseConfigured) return null;
  const { data: { user } } = await supabase.auth.getUser();
  return user;
}
