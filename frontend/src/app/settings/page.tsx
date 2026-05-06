'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { Button } from '@/components/ui/Button';
import { Input, TextArea } from '@/components/ui/Input';
import { useLocale } from '@/hooks/useLocale';
import { useAuthStore } from '@/store/authStore';
import { routes } from '@/constants/routes';
import api from '@/lib/api';
import styles from './settings.module.css';

export default function SettingsPage() {
  const router = useRouter();
  const { t, mounted, locale, setLocale } = useLocale();
  const { user, isAuthenticated, loadUser } = useAuthStore();

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    bio: '',
  });

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  useEffect(() => {
    if (mounted && !isAuthenticated && !user) {
      router.push(routes.login);
    }
  }, [mounted, isAuthenticated, user, router]);

  useEffect(() => {
    if (user) {
      setFormData({
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        bio: user.bio || '',
      });
    }
  }, [user]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setSuccess(false);
    setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setSuccess(false);
    setError('');

    try {
      await api.put('/user/me', formData);
      await loadUser(); // Refresh user state
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const handleLanguageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newLang = e.target.value as 'tr' | 'en';
    setLocale(newLang);
    api.put('/user/me', { language: newLang }).catch(() => {});
  };

  if (!mounted || !user) return null;

  return (
    <>
      <Header />
      <main className={styles.page}>
        <div className={styles.container}>
          <div className={styles.header}>
            <h1 className={styles.title}>⚙️ {t('settings.title')}</h1>
            <p className={styles.subtitle}>{t('profile.editProfile')}</p>
          </div>

          <div className={styles.card}>
            <form className={styles.form} onSubmit={handleSubmit}>
              
              {success && (
                <div className={styles.successMsg}>
                  ✅ {t('common.save')}
                </div>
              )}
              
              {error && (
                <div className={styles.errorMsg}>
                  {error}
                </div>
              )}

              <div className={styles.sectionTitle}>{t('profile.editProfile')}</div>

              <div className={styles.row}>
                <Input
                  label={t('auth.register.firstName')}
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleChange}
                  required
                />
                <Input
                  label={t('auth.register.lastName')}
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleChange}
                  required
                />
              </div>

              <Input
                label={t('auth.register.username')}
                value={user.username}
                disabled
              />

              <Input
                label={t('auth.register.email')}
                value={user.email}
                disabled
              />

              <TextArea
                label={t('podcast.description')}
                name="bio"
                value={formData.bio}
                onChange={handleChange}
                placeholder="..."
                rows={4}
              />

              <div className={styles.divider} />

              <div className={styles.sectionTitle}>{t('settings.title')}</div>

              <div>
                <label style={{ display: 'block', fontSize: '14px', marginBottom: '8px', color: 'var(--color-text-secondary)' }}>
                  {t('settings.language')}
                </label>
                <select 
                  value={locale} 
                  onChange={handleLanguageChange}
                  style={{
                    width: '100%',
                    padding: '10px 16px',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--color-border)',
                    background: 'var(--color-surface)',
                    color: 'var(--color-text-primary)'
                  }}
                >
                  <option value="tr">Türkçe</option>
                  <option value="en">English</option>
                </select>
              </div>

              <Button
                type="submit"
                variant="gradient"
                size="lg"
                loading={loading}
                style={{ marginTop: 'var(--spacing-md)' }}
              >
                💾 {t('common.save')}
              </Button>
            </form>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
