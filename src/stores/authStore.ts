import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface AuthState {
  userId: number | null;
  username: string;
  nombre: string;
  isAuthenticated: boolean;
  hydrated: boolean;
  login: (userId: number, username: string, nombre: string) => Promise<void>;
  logout: () => Promise<void>;
  hydrate: () => Promise<void>;
}

const STORAGE_KEY = 'auth_session';

export const useAuthStore = create<AuthState>((set) => ({
  userId: null,
  username: '',
  nombre: '',
  isAuthenticated: false,
  hydrated: false,

  login: async (userId, username, nombre) => {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify({ userId, username, nombre }));
    set({ userId, username, nombre, isAuthenticated: true });
  },

  logout: async () => {
    await AsyncStorage.removeItem(STORAGE_KEY);
    set({ userId: null, username: '', nombre: '', isAuthenticated: false });
  },

  hydrate: async () => {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      if (raw) {
        const { userId, username, nombre } = JSON.parse(raw);
        set({ userId, username, nombre, isAuthenticated: true });
      }
    } finally {
      set({ hydrated: true });
    }
  },
}));
