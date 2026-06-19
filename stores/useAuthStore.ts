import { create } from 'zustand';
import type { Session } from '@supabase/supabase-js';
import type { Profile, UserRole } from '@/types';
import {
  signInWithEmail,
  signUpWithEmail,
  signOut as sbSignOut,
  getSession,
  fetchProfile,
  type SignUpMeta,
} from '@/lib/supabase';

interface AuthState {
  // Onboarding (perfil local, sin login)
  isOnboarded: boolean;
  userRole: UserRole | null;
  userId: string | null;
  setOnboarded: (onboarded: boolean) => void;
  setUserRole: (role: UserRole) => void;
  setUserId: (id: string) => void;

  // Sesión real (Supabase Auth)
  session: Session | null;
  profile: Profile | null;
  authLoading: boolean;
  isLoggedIn: () => boolean;
  isApproved: () => boolean;

  initAuth: () => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, meta: SignUpMeta) => Promise<{ needsApproval: boolean }>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  isOnboarded: false,
  userRole: null,
  userId: null,
  setOnboarded: (onboarded) => set({ isOnboarded: onboarded }),
  setUserRole: (role) => set({ userRole: role }),
  setUserId: (id) => set({ userId: id }),

  session: null,
  profile: null,
  authLoading: true,

  isLoggedIn: () => !!get().session,
  // Puede usar features personales: aprobado por admin u organizador.
  isApproved: () => {
    const p = get().profile;
    return !!p && (p.approved || p.role === 'organizador');
  },

  // Restaura sesión guardada al arrancar la app.
  initAuth: async () => {
    set({ authLoading: true });
    try {
      const session = await getSession();
      const profile = session?.user ? await fetchProfile(session.user.id) : null;
      set({
        session: session ?? null,
        profile,
        userId: session?.user.id ?? get().userId,
        userRole: profile?.role ?? get().userRole,
      });
    } finally {
      set({ authLoading: false });
    }
  },

  login: async (email, password) => {
    const { session, user } = await signInWithEmail(email, password);
    const profile = user ? await fetchProfile(user.id) : null;
    set({
      session,
      profile,
      userId: user?.id ?? null,
      userRole: profile?.role ?? get().userRole,
    });
  },

  register: async (email, password, meta) => {
    const { session, user } = await signUpWithEmail(email, password, meta);
    const profile = user ? await fetchProfile(user.id) : null;
    set({
      session: session ?? null,
      profile,
      userId: user?.id ?? null,
      userRole: meta.role,
    });
    // Si no hay sesión (requiere confirmar email) o no está aprobado → pendiente.
    const needsApproval = !profile?.approved && profile?.role !== 'organizador';
    return { needsApproval };
  },

  logout: async () => {
    await sbSignOut();
    set({ session: null, profile: null });
  },

  refreshProfile: async () => {
    const { session } = get();
    if (!session?.user) return;
    const profile = await fetchProfile(session.user.id);
    set({ profile });
  },
}));
