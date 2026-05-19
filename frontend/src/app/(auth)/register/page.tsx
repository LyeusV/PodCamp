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

export default function RegisterPage() {
  const router = useRouter();
  const { t, mounted: localeMounted } = useLocale();
  const { theme, toggleTheme, mounted: themeMounted } = useTheme();
  const { register, isLoading, error, clearError, isAuthenticated } = useAuthStore();

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordMismatch, setPasswordMismatch] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      router.push(routes.home);
    }
  }, [isAuthenticated, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearError();

    if (password !== confirmPassword) {
      setPasswordMismatch(true);
      return;
    }

    const success = await register(firstName, lastName, username, email, password);
    if (success) {
      router.push(routes.home);
    }
  };

  if (!localeMounted || !themeMounted) return null;

  return (
    <div className={styles.authPage}>
      <div className={styles.authGlow} />
      <div className={styles.authGlow2} />

      <button className={styles.themeToggle} onClick={toggleTheme}>
        {theme === 'dark' ? '☀️' : '🌙'}
      </button>

      <div className={styles.authCard}>
        <div className={styles.authHeader}>
          <Link href={routes.home} className={styles.authLogo}>
            <div className={styles.logoIcon}>🎙</div>
            <span className={styles.logoText}>PodCamp</span>
          </Link>
          <h1 className={styles.authTitle}>{t('auth.register.title')}</h1>
          <p className={styles.authSubtitle}>{t('app.tagline')}</p>
        </div>

        <form className={styles.authForm} onSubmit={handleSubmit}>
          {error && <div className={styles.errorMessage}>{error}</div>}

          <div className={styles.nameRow}>
            <Input
              label={t('auth.register.firstName')}
              type="text"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              placeholder={t('auth.register.firstName')}
              required
              autoFocus
            />
            <Input
              label={t('auth.register.lastName')}
              type="text"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              placeholder={t('auth.register.lastName')}
              required
            />
          </div>

          <Input
            label={t('auth.register.username')}
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''))}
            placeholder="kullanici_adi"
            required
          />

          <Input
            label={t('auth.register.email')}
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="ornek@email.com"
            required
          />

          <Input
            label={t('auth.register.password')}
            type="password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              setPasswordMismatch(false);
            }}
            placeholder="••••••••"
            hint={password.length > 0 && password.length < 6 ? 'Min. 6 karakter' : undefined}
            required
          />

          <Input
            label={t('auth.register.confirmPassword')}
            type="password"
            value={confirmPassword}
            onChange={(e) => {
              setConfirmPassword(e.target.value);
              setPasswordMismatch(false);
            }}
            placeholder="••••••••"
            error={passwordMismatch ? t('auth.register.passwordMismatch') : undefined}
            required
          />

          <Button
            type="submit"
            variant="gradient"
            size="lg"
            fullWidth
            loading={isLoading}
            disabled={password.length < 6}
          >
            {t('auth.register.submit')}
          </Button>
        </form>

        <div className={styles.authFooter}>
          {t('auth.register.hasAccount')}{' '}
          <Link href={routes.login}>{t('auth.register.loginLink')}</Link>
        </div>
      </div>
    </div>
  );
}
