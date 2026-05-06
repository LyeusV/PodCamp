'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { useAuthStore } from '@/store/authStore';
import { useLocale } from '@/hooks/useLocale';
import { routes } from '@/constants/routes';
import api from '@/lib/api';
import styles from './admin.module.css';

interface Stats {
  userCount: number;
  podcastCount: number;
  commentCount: number;
  likeCount: number;
}

interface User {
  id: string;
  username: string;
  email: string;
  role: string;
  status: number;
  createdAt: string;
}

export default function AdminPage() {
  const router = useRouter();
  const { t, mounted } = useLocale();
  const { user, isAuthenticated, loadUser } = useAuthStore();
  
  const [stats, setStats] = useState<Stats | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  useEffect(() => {
    if (!mounted) return;

    if (!isAuthenticated) {
      router.push(routes.login);
      return;
    }

    if (user && user.role !== 'Admin') {
      router.push(routes.home);
      return;
    }

    if (user?.role === 'Admin') {
      Promise.all([
        api.get('/admin/stats').then(r => r.data),
        api.get('/admin/users').then(r => r.data)
      ])
      .then(([statsData, usersData]) => {
        setStats(statsData);
        setUsers(usersData);
      })
      .catch((err) => {
        console.error("Admin fetch error", err);
      })
      .finally(() => {
        setLoading(false);
      });
    }
  }, [mounted, isAuthenticated, user, router]);

  if (!mounted || loading) {
    return (
      <>
        <Header />
        <main className={styles.page}>
          <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}>
            {t('common.loading')}
          </div>
        </main>
      </>
    );
  }

  if (!user || user.role !== 'Admin') return null;

  return (
    <>
      <Header />
      <main className={styles.page}>
        <div className={styles.container}>
          <div className={styles.header}>
            <h1 className={styles.title}>🛡️ Admin Dashboard</h1>
            <p className={styles.subtitle}>Platform genel bakışı ve istatistikler</p>
          </div>

          {stats && (
            <div className={styles.statsGrid}>
              <div className={styles.statCard}>
                <span className={styles.statValue}>{stats.userCount}</span>
                <span className={styles.statLabel}>Kullanıcı</span>
              </div>
              <div className={styles.statCard}>
                <span className={styles.statValue}>{stats.podcastCount}</span>
                <span className={styles.statLabel}>Podcast</span>
              </div>
              <div className={styles.statCard}>
                <span className={styles.statValue}>{stats.likeCount}</span>
                <span className={styles.statLabel}>Beğeni</span>
              </div>
              <div className={styles.statCard}>
                <span className={styles.statValue}>{stats.commentCount}</span>
                <span className={styles.statLabel}>Yorum</span>
              </div>
            </div>
          )}

          <div className={styles.section}>
            <h2 className={styles.sectionTitle}>👥 Son Kayıt Olan Kullanıcılar</h2>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Kullanıcı Adı</th>
                  <th>Email</th>
                  <th>Rol</th>
                  <th>Kayıt Tarihi</th>
                </tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u.id}>
                    <td>@{u.username}</td>
                    <td>{u.email}</td>
                    <td><span className={styles.badge}>{u.role}</span></td>
                    <td>{new Date(u.createdAt).toLocaleDateString('tr-TR')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

        </div>
      </main>
      <Footer />
    </>
  );
}
