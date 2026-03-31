import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type UserRole = 'user' | 'seller';

interface User {
  id: string;
  name: string;
  phone: string;
  role: UserRole;
}

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  userRole: UserRole | null;
  hydrated: boolean;
  setAuth: (user: User, token: string) => void;
  logout: () => void;
  hydrate: () => Promise<void>;
}

const STORAGE_KEY = 'shelfy_auth';

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: null,
  isAuthenticated: false,
  userRole: null,
  hydrated: false,

  setAuth: (user, token) => {
    // Set in-memory immediately — no async delay
    set({ user, token, isAuthenticated: true, userRole: user.role });
    // Persist in background — don't await
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify({ user, token })).catch(() => {});
  },

  logout: () => {
    set({ user: null, token: null, isAuthenticated: false, userRole: null });
    AsyncStorage.removeItem(STORAGE_KEY).catch(() => {});
  },

  hydrate: async () => {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      if (raw) {
        const { user, token } = JSON.parse(raw);
        if (user && token) {
          set({ user, token, isAuthenticated: true, userRole: user.role });
        }
      }
    } catch {
      // ignore — user will need to log in
    } finally {
      set({ hydrated: true });
    }
  },
}));
