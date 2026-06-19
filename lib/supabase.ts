import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SUPABASE_URL, SUPABASE_ANON_KEY } from './constants';
import type { Profile, UserRole } from '@/types';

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
      storage: AsyncStorage,        // persiste la sesion en el dispositivo
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: false,    // no aplica en React Native
    },
  }
);

export interface SignUpMeta {
  full_name: string;
  role: UserRole;
  country?: string;
  institution?: string;
}

/** Registro con email/password. El perfil se crea via trigger (approved=false). */
export async function signUpWithEmail(email: string, password: string, meta: SignUpMeta) {
  if (!isSupabaseConfigured) throw new Error('El backend no está configurado.');
  const { data, error } = await supabase.auth.signUp({
    email: email.trim().toLowerCase(),
    password,
    options: { data: meta },
  });
  if (error) throw error;
  return data;
}

export async function signInWithEmail(email: string, password: string) {
  if (!isSupabaseConfigured) throw new Error('El backend no está configurado.');
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim().toLowerCase(),
    password,
  });
  if (error) throw error;
  return data;
}

export async function signOut() {
  if (!isSupabaseConfigured) return;
  await supabase.auth.signOut();
}

export async function getSession() {
  if (!isSupabaseConfigured) return null;
  const { data } = await supabase.auth.getSession();
  return data.session;
}

export async function fetchProfile(userId: string): Promise<Profile | null> {
  if (!isSupabaseConfigured) return null;
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle();
  if (error) return null;
  return (data as Profile) ?? null;
}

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
