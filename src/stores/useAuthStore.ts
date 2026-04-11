import { create } from 'zustand';
import * as SecureStore from 'expo-secure-store';
import type { User } from '../types';
import env from '../config/env';

const TOKEN_KEY = `tenant-${env.TENANT_KEY}-token`;
const REFRESH_TOKEN_KEY = `tenant-${env.TENANT_KEY}-refresh-token`;

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isGuest: boolean;
  sessionToken: string | null;
  isLoading: boolean;

  // Actions
  setUser: (user: User) => void;
  setTokens: (token: string, refreshToken: string) => Promise<void>;
  getToken: () => Promise<string | null>;
  getRefreshToken: () => Promise<string | null>;
  setGuestSession: (sessionToken: string) => void;
  logout: () => Promise<void>;
  setLoading: (loading: boolean) => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  isAuthenticated: false,
  isGuest: false,
  sessionToken: null,
  isLoading: true,

  setUser: (user: User) => set({
    user,
    isAuthenticated: true,
    isGuest: false,
    isLoading: false,
  }),

  setTokens: async (token: string, refreshToken: string) => {
    try {
      await SecureStore.setItemAsync(TOKEN_KEY, token);
      await SecureStore.setItemAsync(REFRESH_TOKEN_KEY, refreshToken);
    } catch (error) {
      console.error('Failed to store tokens:', error);
    }
  },

  getToken: async () => {
    try {
      return await SecureStore.getItemAsync(TOKEN_KEY);
    } catch {
      return null;
    }
  },

  getRefreshToken: async () => {
    try {
      return await SecureStore.getItemAsync(REFRESH_TOKEN_KEY);
    } catch {
      return null;
    }
  },

  setGuestSession: (sessionToken: string) => set({
    sessionToken,
    isGuest: true,
    isAuthenticated: false,
    isLoading: false,
  }),

  logout: async () => {
    try {
      await SecureStore.deleteItemAsync(TOKEN_KEY);
      await SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY);
    } catch (error) {
      console.error('Failed to clear tokens:', error);
    }
    set({
      user: null,
      isAuthenticated: false,
      isGuest: false,
      sessionToken: null,
      isLoading: false,
    });
  },

  setLoading: (loading: boolean) => set({ isLoading: loading }),
}));
