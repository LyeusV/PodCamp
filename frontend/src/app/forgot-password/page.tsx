'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useLocale } from '@/hooks/useLocale';
import { useTheme } from '@/hooks/useTheme';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { routes } from '@/constants/routes';
import styles from '../(auth)/auth.module.css';
import { LockIcon, MailIcon, ShieldIcon, MicrophoneIcon } from '@/components/ui/Icons/icons';
import api from '@/lib/api';

type ForgotPasswordStep = 'request' | 'verify' | 'reset';

export default function ForgotPasswordPage() {
  const router = useRouter();
  const { t, mounted: localeMounted } = useLocale();
  const { theme, toggleTheme, mounted: themeMounted } = useTheme();

  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [step, setStep] = useState<ForgotPasswordStep>('request');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const resetFeedback = () => {
    setError('');
    setSuccess('');
  };

  const normalizedEmail = email.trim().toLowerCase();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    resetFeedback();

    try {
      await api.post('/auth/forgot-password', { email: normalizedEmail });
      setStep('verify');
      setSuccess('6 haneli doğrulama kodu gönderildi. Email kutunu kontrol et.');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Kod gönderilemedi');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    resetFeedback();

    try {
      await api.post('/auth/verify-reset-code', {
        email: normalizedEmail,
        code: code.trim(),
      });
      setStep('reset');
      setSuccess('Kod doğrulandı. Şimdi yeni şifreni belirleyebilirsin.');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Kod doğrulanamadı');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();

    if (newPassword !== confirmPassword) {
      setError('Yeni şifreler eşleşmiyor');
      return;
    }

    setLoading(true);
    resetFeedback();

    try {
      await api.post('/auth/reset-password', {
        email: normalizedEmail,
        code: code.trim(),
        newPassword,
      });

      setSuccess('Şifre güncellendi. Giriş sayfasına yönlendiriliyorsun.');
      setTimeout(() => {
        router.push(routes.login);
      }, 1500);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Şifre güncellenemedi');
    } finally {
      setLoading(false);
    }
  };

  const handleResendCode = async () => {
    if (!normalizedEmail) {
      setError('Email adresi gerekli');
      return;
    }

    setLoading(true);
    resetFeedback();

    try {
      await api.post('/auth/forgot-password', { email: normalizedEmail });
      setSuccess('Yeni doğrulama kodu gönderildi.');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Kod yeniden gönderilemedi');
    } finally {
      setLoading(false);
    }
  };

  const stepIndex = step === 'request' ? 0 : step === 'verify' ? 1 : 2;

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
            <div className={styles.logoIcon}><MicrophoneIcon /></div>
            <span className={styles.logoText}>PodCamp</span>
          </Link>
          <div className={styles.stepper} aria-label="Şifre sıfırlama adımları">
            {['Email', 'Kod', 'Yeni Şifre'].map((label, index) => (
              <span
                key={label}
                className={`${styles.stepPill} ${index <= stepIndex ? styles.stepPillActive : ''}`}
              >
                {index + 1}. {label}
              </span>
            ))}
          </div>
          <h1 className={styles.authTitle}>
            {step === 'request' && 'Şifremi Unuttum'}
            {step === 'verify' && 'Kodu Doğrula'}
            {step === 'reset' && 'Yeni Şifre Belirle'}
          </h1>
          <p className={styles.authSubtitle}>
            {step === 'request' && 'Email adresine 6 haneli doğrulama kodu göndereceğiz.'}
            {step === 'verify' && 'Email kutuna gelen kodu girip devam et.'}
            {step === 'reset' && 'Kod doğrulandı. Artık yeni şifreni belirleyebilirsin.'}
          </p>
        </div>

        <form className={styles.authForm} onSubmit={step === 'request' ? handleSubmit : step === 'verify' ? handleVerifyCode : handleResetPassword}>
          {error && <div className={styles.errorMessage}>{error}</div>}
          {success && <div className={styles.successMessage}>{success}</div>}

          {step === 'request' && (
            <Input
              label="Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="ornek@email.com"
              required
              autoFocus
              icon={<MailIcon />}
              autoComplete="email"
            />
          )}

          {step === 'verify' && (
            <>
              <Input
                label="Email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="ornek@email.com"
                required
                icon={<MailIcon />}
                autoComplete="email"
              />
              <Input
                label="6 Haneli Kod"
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="123456"
                required
                inputMode="numeric"
                pattern="[0-9]{6}"
                maxLength={6}
                icon={<ShieldIcon />}
                autoComplete="one-time-code"
                hint="Email ile gelen kodu gir."
              />
            </>
          )}

          {step === 'reset' && (
            <>
              <Input
                label="Email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="ornek@email.com"
                required
                icon={<MailIcon />}
                autoComplete="email"
              />
              <Input
                label="6 Haneli Kod"
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="123456"
                required
                inputMode="numeric"
                pattern="[0-9]{6}"
                maxLength={6}
                icon={<ShieldIcon />}
                autoComplete="one-time-code"
              />
              <Input
                label="Yeni Şifre"
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="••••••••"
                required
                minLength={6}
                icon={<LockIcon />}
                autoComplete="new-password"
              />
              <Input
                label="Yeni Şifre (Tekrar)"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                required
                minLength={6}
                icon={<LockIcon />}
                autoComplete="new-password"
              />
            </>
          )}

          <Button
            type="submit"
            variant="gradient"
            size="lg"
            fullWidth
            loading={loading}
          >
            {step === 'request' && 'Doğrulama Kodu Gönder'}
            {step === 'verify' && 'Kodu Doğrula'}
            {step === 'reset' && 'Şifreyi Sıfırla'}
          </Button>

          {step !== 'request' && (
            <div className={styles.authActions}>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setStep(step === 'reset' ? 'verify' : 'request')}
              >
                Geri
              </Button>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={handleResendCode}
                loading={loading}
              >
                Kodu Yeniden Gönder
              </Button>
            </div>
          )}
        </form>

        <div className={styles.authFooter}>
          <Link href={routes.login}>← Giriş Sayfasına Dön</Link>
        </div>
      </div>
    </div>
  );
}
