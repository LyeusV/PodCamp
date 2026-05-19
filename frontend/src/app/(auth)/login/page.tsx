'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useLocale } from '@/hooks/useLocale';
import { useTheme } from '@/hooks/useTheme';
import { useAuthStore } from '@/store/authStore';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { routes } from '@/constants/routes';
import styles from '../auth.module.css';

export default function LoginPage() {
  const router = useRouter();
  const { t, mounted: localeMounted } = useLocale();
  const { theme, toggleTheme, mounted: themeMounted } = useTheme();
  const { login, isLoading, error, clearError, isAuthenticated } = useAuthStore();

  const [emailOrUsername, setEmailOrUsername] = useState('');
  const [password, setPassword] = useState('');

  useEffect(() => {
    if (isAuthenticated) {
      router.push(routes.home);
    }
  }, [isAuthenticated, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearError();
    const success = await login(emailOrUsername, password);
    if (success) {
      router.push(routes.home);
    }
  };

  if (!localeMounted || !themeMounted) return null;

  return (
    <div className={styles.authPage}>
      <div className={styles.authGlow} />
      <div className={styles.authGlow2} />

      {/* Theme toggle */}
      <button className={styles.themeToggle} onClick={toggleTheme}>
        {theme === 'dark' ? '☀️' : '🌙'}
      </button>

      <div className={styles.authCard}>
        <div className={styles.authHeader}>
          <Link href={routes.home} className={styles.authLogo}>
            <div className={styles.logoIcon}>🎙</div>
            <span className={styles.logoText}>PodCamp</span>
          </Link>
          <h1 className={styles.authTitle}>{t('auth.login.title')}</h1>
          <p className={styles.authSubtitle}>{t('app.tagline')}</p>
        </div>

        <form className={styles.authForm} onSubmit={handleSubmit}>
          {error && <div className={styles.errorMessage}>{error}</div>}

          <Input
            label={t('auth.login.email')}
            type="text"
            value={emailOrUsername}
            onChange={(e) => setEmailOrUsername(e.target.value)}
            placeholder={t('auth.login.email')}
            required
            autoFocus
          />

          <Input
            label={t('auth.login.password')}
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            required
          />

          <Link href="/forgot-password" className={styles.forgotLink}>
            {t('auth.login.forgotPassword')}
          </Link>

          <Button
            type="submit"
            variant="gradient"
            size="lg"
            fullWidth
            loading={isLoading}
          >
            {t('auth.login.submit')}
          </Button>
        </form>

        <div className={styles.authFooter}>
          {t('auth.login.noAccount')}{' '}
          <Link href={routes.register}>{t('auth.login.registerLink')}</Link>
        </div>
      </div>
    </div>
  );
}
