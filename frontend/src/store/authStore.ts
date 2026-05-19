import { create } from 'zustand';
import { User } from '@/types';
import { authService } from '@/services/authService';
import api from '@/lib/api';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;

  login: (emailOrUsername: string, password: string) => Promise<boolean>;
  register: (firstName: string, lastName: string, username: string, email: string, password: string) => Promise<boolean>;
  logout: () => void;
  loadUser: () => void;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,

  login: async (emailOrUsername: string, password: string) => {
    set({ isLoading: true, error: null });
    try {
      const result = await authService.login({ emailOrUsername, password });
      if (result.success && result.accessToken && result.user) {
        localStorage.setItem('podcamp-token', result.accessToken);
        if (result.refreshToken) {
          localStorage.setItem('podcamp-refresh-token', result.refreshToken);
        }
        localStorage.setItem('podcamp-user', JSON.stringify(result.user));
        set({ user: result.user, isAuthenticated: true, isLoading: false });
        return true;
      } else {
        set({ error: result.error || 'Login failed', isLoading: false });
        return false;
      }
    } catch (err: any) {
      const message = err.response?.data?.error || 'Connection error';
      set({ error: message, isLoading: false });
      return false;
    }
  },

  register: async (firstName, lastName, username, email, password) => {
    set({ isLoading: true, error: null });
    try {
      const result = await authService.register({ firstName, lastName, username, email, password });
      if (result.success && result.accessToken && result.user) {
        localStorage.setItem('podcamp-token', result.accessToken);
        if (result.refreshToken) {
          localStorage.setItem('podcamp-refresh-token', result.refreshToken);
        }
        localStorage.setItem('podcamp-user', JSON.stringify(result.user));
        set({ user: result.user, isAuthenticated: true, isLoading: false });
        return true;
      } else {
        set({ error: result.error || 'Registration failed', isLoading: false });
        return false;
      }
    } catch (err: any) {
      const message = err.response?.data?.error || 'Connection error';
      set({ error: message, isLoading: false });
      return false;
    }
  },

  logout: () => {
    authService.logout();
    set({ user: null, isAuthenticated: false, error: null });
  },

  loadUser: async () => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('podcamp-token');
      const userStr = localStorage.getItem('podcamp-user');
      if (token && userStr) {
        try {
          const localUser = JSON.parse(userStr) as User;
          set({ user: localUser, isAuthenticated: true });
          
          // Fetch latest data from server
          try {
            const res = await api.get(`/user/${localUser.username}`);
            const updatedUser = { ...localUser, ...res.data };
            localStorage.setItem('podcamp-user', JSON.stringify(updatedUser));
            set({ user: updatedUser });
          } catch (e) {
            // Silently fail if network error, user is still logged in via local storage
          }
        } catch {
          set({ user: null, isAuthenticated: false });
        }
      }
    }
  },

  clearError: () => set({ error: null }),
}));
