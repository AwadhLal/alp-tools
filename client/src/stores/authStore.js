import { create } from 'zustand';

/**
 * In-memory authentication state.
 * Access tokens are NEVER stored in localStorage.
 */
export const useAuthStore = create((set) => ({
  user: null,
  accessToken: null,
  initialized: false,
  setSession: ({ user, accessToken }) =>
    set({
      user: user || null,
      accessToken: accessToken || null,
      initialized: true,
    }),
  setUser: (user) => set({ user }),
  clearSession: () =>
    set({
      user: null,
      accessToken: null,
      initialized: true,
    }),
  markInitialized: () => set({ initialized: true }),
}));
