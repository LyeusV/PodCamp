'use client';

import { useState, useEffect, useCallback } from 'react';
import { config, Theme } from '@/constants/config';

export function useTheme() {
  const [theme, setThemeState] = useState<Theme>(config.defaultTheme);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const stored = localStorage.getItem('podcamp-theme') as Theme | null;
    const initial = stored && config.supportedThemes.includes(stored) ? stored : config.defaultTheme;
    setThemeState(initial);
    document.documentElement.setAttribute('data-theme', initial);
  }, []);

  const setTheme = useCallback((newTheme: Theme) => {
    setThemeState(newTheme);
    localStorage.setItem('podcamp-theme', newTheme);
    document.documentElement.setAttribute('data-theme', newTheme);
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  }, [theme, setTheme]);

  return { theme, setTheme, toggleTheme, mounted };
}
