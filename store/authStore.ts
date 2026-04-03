"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export type AuthUser = {
  id: string;
  email: string;
  full_name: string | null;
  role: "mentor" | "student";
  avatar_url: string | null;
  created_at?: string;
};

type AuthState = {
  user: AuthUser | null;
  token: string | null;
  isLoading: boolean;
  setUser: (user: AuthUser, token: string) => void;
  clearAuth: () => void;
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      isLoading: false,
      setUser: (user, token) => set({ user, token }),
      clearAuth: () => set({ user: null, token: null })
    }),
    {
      name: "mentora-auth",
      partialize: (state) => ({ user: state.user, token: state.token })
    }
  )
);

