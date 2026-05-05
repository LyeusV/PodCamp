'use client';

import { useState, useEffect, useCallback } from 'react';
import { config, Language } from '@/constants/config';

// Translation dictionaries
import tr from '@/i18n/tr.json';
import en from '@/i18n/en.json';

const translations: Record<Language, Record<string, string>> = { tr, en };

export function useLocale() {
  const [locale, setLocaleState] = useState<Language>(config.defaultLanguage);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const stored = localStorage.getItem('podcamp-locale') as Language | null;
    const initial = stored && config.supportedLanguages.includes(stored) ? stored : config.defaultLanguage;
    setLocaleState(initial);
    document.documentElement.setAttribute('lang', initial);
  }, []);

  const setLocale = useCallback((newLocale: Language) => {
    setLocaleState(newLocale);
    localStorage.setItem('podcamp-locale', newLocale);
    document.documentElement.setAttribute('lang', newLocale);
  }, []);

  const toggleLocale = useCallback(() => {
    setLocale(locale === 'tr' ? 'en' : 'tr');
  }, [locale, setLocale]);

  const t = useCallback((key: string): string => {
    return translations[locale]?.[key] || key;
  }, [locale]);

  return { locale, setLocale, toggleLocale, t, mounted };
}
