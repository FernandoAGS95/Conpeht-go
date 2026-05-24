import { create } from 'zustand';
import type { UserRole } from '@/types';

interface AuthState {
  isOnboarded: boolean;
  userRole: UserRole | null;
  userId: string | null;
  setOnboarded: (onboarded: boolean) => void;
  setUserRole: (role: UserRole) => void;
  setUserId: (id: string) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  isOnboarded: false,
  userRole: null,
  userId: null,
  setOnboarded: (onboarded) => set({ isOnboarded: onboarded }),
  setUserRole: (role) => set({ userRole: role }),
  setUserId: (id) => set({ userId: id }),
}));
