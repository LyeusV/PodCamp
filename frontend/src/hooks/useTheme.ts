'use client';

import { useState, useEffect, useCallback } from 'react';
import { create } from 'zustand';
import { config, Theme } from '@/constants/config';

interface ThemeStore {
  theme: Theme;
  setTheme: (theme: Theme) => void;
}

export const useThemeStore = create<ThemeStore>((set) => ({
  theme: config.defaultTheme,
  setTheme: (theme: Theme) => {
    set({ theme });
    if (typeof window !== 'undefined') {
      localStorage.setItem('podcamp-theme', theme);
      document.documentElement.setAttribute('data-theme', theme);
    }
  },
}));

export function useTheme() {
  const { theme, setTheme } = useThemeStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setMounted(true);
      const stored = localStorage.getItem('podcamp-theme') as Theme | null;
      const initial = stored && config.supportedThemes.includes(stored) ? stored : config.defaultTheme;
      if (useThemeStore.getState().theme !== initial) {
        useThemeStore.setState({ theme: initial });
      }
      document.documentElement.setAttribute('data-theme', initial);
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  }, [theme, setTheme]);

  return { theme, setTheme, toggleTheme, mounted };
}
