import { create } from 'zustand';
import { apiFetch } from '../utils/api';

interface AuthState {
  isLoggedIn: boolean;
  admin: { id: number; username: string } | null;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
  checkAuth: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  isLoggedIn: false,
  admin: null,

  login: async (username, password) => {
    const data = await apiFetch('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
    localStorage.setItem('token', data.token);
    set({ isLoggedIn: true, admin: data.admin });
  },

  logout: () => {
    localStorage.removeItem('token');
    set({ isLoggedIn: false, admin: null });
  },

  checkAuth: async () => {
    const token = localStorage.getItem('token');
    if (!token) return;
    try {
      const data = await apiFetch('/auth/me');
      set({ isLoggedIn: true, admin: data });
    } catch {
      localStorage.removeItem('token');
      set({ isLoggedIn: false, admin: null });
    }
  },
}));
