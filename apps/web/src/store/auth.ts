import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { authApi, getApiError, type User } from '@/lib/api';

interface AuthState {
  user: User | null;
  loading: boolean;
  error: string | null;
  // actions
  setUser: (user: User | null) => void;
  login: (email: string, password: string) => Promise<void>;
  register: (data: {
    firstName: string;
    lastName: string;
    email: string;
    phone?: string;
    password: string;
  }) => Promise<{ _devOtp?: string }>;
  logout: () => Promise<void>;
  fetchMe: () => Promise<void>;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      loading: false,
      error: null,

      setUser: (user) => set({ user }),
      clearError: () => set({ error: null }),

      login: async (email, password) => {
        set({ loading: true, error: null });
        try {
          const res = await authApi.login({ email, password });
          set({ user: res.data.data.user, loading: false });
        } catch (err) {
          set({ error: getApiError(err), loading: false });
          throw err;
        }
      },

      register: async (data) => {
        set({ loading: true, error: null });
        try {
          const res = await authApi.register(data);
          set({ user: res.data.data.user, loading: false });
          return { _devOtp: res.data.data._devOtp };
        } catch (err) {
          set({ error: getApiError(err), loading: false });
          throw err;
        }
      },

      logout: async () => {
        set({ loading: true });
        try {
          await authApi.logout();
        } finally {
          set({ user: null, loading: false, error: null });
        }
      },

      fetchMe: async () => {
        set({ loading: true });
        try {
          const res = await authApi.me();
          set({ user: res.data.data.user, loading: false });
        } catch {
          set({ user: null, loading: false });
        }
      },
    }),
    {
      name: 'jazet-auth',
      partialize: (s) => ({ user: s.user }),
    },
  ),
);
