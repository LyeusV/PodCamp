'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useLocale } from '@/hooks/useLocale';
import { useTheme } from '@/hooks/useTheme';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { routes } from '@/constants/routes';
import styles from '../(auth)/auth.module.css';
import { MailIcon } from '@/components/ui/Icons/icons';
import api from '@/lib/api';

export default function ForgotPasswordPage() {
  const router = useRouter();
  const { t, mounted: localeMounted } = useLocale();
  const { theme, toggleTheme, mounted: themeMounted } = useTheme();

  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess(false);

    try {
      // Call reset password endpoint (backend stub for now)
      await api.post('/auth/forgot-password', { email });
      setSuccess(true);
      setEmail('');
      setTimeout(() => {
        router.push(routes.login);
      }, 3000);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to send reset link');
    } finally {
      setLoading(false);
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
          <h1 className={styles.authTitle}>Şifremi Unuttum</h1>
          <p className={styles.authSubtitle}>Email adresinizi girin, size şifre sıfırlama linki göndereceğiz</p>
        </div>

        <form className={styles.authForm} onSubmit={handleSubmit}>
          {error && <div className={styles.errorMessage}>{error}</div>}
          {success && (
            <div className={styles.successMessage}>
              ✅ Sıfırlama linki email adresinize gönderildi. Lütfen kontrol edin.
            </div>
          )}

          <Input
            label="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="ornek@email.com"
            required
            autoFocus
          />

          <Button
            type="submit"
            variant="gradient"
            size="lg"
            fullWidth
            loading={loading}
          >
            Sıfırlama Linki Gönder
          </Button>
        </form>

        <div className={styles.authFooter}>
          <Link href={routes.login}>← Giriş Sayfasına Dön</Link>
        </div>
      </div>
    </div>
  );
}
