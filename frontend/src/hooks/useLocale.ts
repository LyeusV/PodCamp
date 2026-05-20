'use client';

import { useState, useEffect, useCallback } from 'react';
import { create } from 'zustand';
import { config, Language } from '@/constants/config';

// Translation dictionaries
import tr from '@/i18n/tr.json';
import en from '@/i18n/en.json';

const translations: Record<Language, Record<string, string>> = { tr, en };

interface LocaleStore {
  locale: Language;
  setLocale: (locale: Language) => void;
}

export const useLocaleStore = create<LocaleStore>((set) => ({
  locale: config.defaultLanguage,
  setLocale: (locale: Language) => {
    set({ locale });
    if (typeof window !== 'undefined') {
      localStorage.setItem('podcamp-locale', locale);
      document.documentElement.setAttribute('lang', locale);
    }
  },
}));

export function useLocale() {
  const { locale, setLocale } = useLocaleStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setMounted(true);
      const stored = localStorage.getItem('podcamp-locale') as Language | null;
      const initial = stored && config.supportedLanguages.includes(stored) ? stored : config.defaultLanguage;
      if (useLocaleStore.getState().locale !== initial) {
        useLocaleStore.setState({ locale: initial });
      }
      document.documentElement.setAttribute('lang', initial);
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  const toggleLocale = useCallback(() => {
    setLocale(locale === 'tr' ? 'en' : 'tr');
  }, [locale, setLocale]);

  const t = useCallback((key: string): string => {
    return translations[locale]?.[key] || key;
  }, [locale]);

  return { locale, setLocale, toggleLocale, t, mounted };
}
