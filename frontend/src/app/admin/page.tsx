'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { Button } from '@/components/ui/Button';
import { useAuthStore } from '@/store/authStore';
import { useLocale } from '@/hooks/useLocale';
import { routes } from '@/constants/routes';
import api from '@/lib/api';
import { MicrophoneIcon } from '@/components/ui/Icons/icons';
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
  status: string;
  createdAt: string;
}

interface AdminPodcast {
  id: string;
  title: string;
  username: string;
  status: string;
  createdAt: string;
  viewCount: number;
}

export default function AdminPage() {
  const router = useRouter();
  const { t, mounted } = useLocale();
  const { user, isAuthenticated, loadUser } = useAuthStore();
  
  const [stats, setStats] = useState<Stats | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [podcasts, setPodcasts] = useState<AdminPodcast[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'users' | 'podcasts'>('users');

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  const fetchData = async () => {
    if (user?.role !== 'Admin') return;
    try {
      const [statsRes, usersRes, podsRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/users'),
        api.get('/admin/podcasts')
      ]);
      setStats(statsRes.data);
      setUsers(usersRes.data.items);
      setPodcasts(podsRes.data.items);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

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
    fetchData();
  }, [mounted, isAuthenticated, user, router]);

  const toggleBan = async (id: string) => {
    if (!confirm('Emin misiniz?')) return;
    try {
      await api.put(`/admin/users/${id}/toggle-ban`);
      fetchData();
    } catch (err) {
      alert('İşlem başarısız');
    }
  };

  const deletePodcast = async (id: string) => {
    if (!confirm('Bu podcasti silmek istediğinize emin misiniz?')) return;
    try {
      await api.delete(`/admin/podcasts/${id}`);
      fetchData();
    } catch (err) {
      alert('İşlem başarısız');
    }
  };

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
            <p className={styles.subtitle}>Platform genel bakışı ve yönetimi</p>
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

          <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem' }}>
            <Button 
              variant={activeTab === 'users' ? 'primary' : 'secondary'} 
              onClick={() => setActiveTab('users')}
            >
              Kullanıcılar
            </Button>
            <Button 
              variant={activeTab === 'podcasts' ? 'primary' : 'secondary'} 
              onClick={() => setActiveTab('podcasts')}
            >
              Podcastler
            </Button>
          </div>

          <div className={styles.section}>
            {activeTab === 'users' && (
              <>
                <h2 className={styles.sectionTitle}>👥 Tüm Kullanıcılar</h2>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>Kullanıcı Adı</th>
                      <th>Email</th>
                      <th>Rol</th>
                      <th>Durum</th>
                      <th>İşlem</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map(u => (
                      <tr key={u.id}>
                        <td>@{u.username}</td>
                        <td>{u.email}</td>
                        <td><span className={styles.badge}>{u.role}</span></td>
                        <td>
                          <span style={{ color: u.status === 'Banned' ? 'var(--color-error)' : 'var(--color-success)' }}>
                            {u.status}
                          </span>
                        </td>
                        <td>
                          {u.role !== 'Admin' && (
                            <button 
                              onClick={() => toggleBan(u.id)}
                              style={{ 
                                padding: '4px 8px', 
                                borderRadius: '4px',
                                background: u.status === 'Banned' ? 'var(--color-success-light)' : 'var(--color-error-light)',
                                color: u.status === 'Banned' ? 'var(--color-success)' : 'var(--color-error)',
                                border: 'none',
                                cursor: 'pointer'
                              }}
                            >
                              {u.status === 'Banned' ? 'Ban Kaldır' : 'Banla'}
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </>
            )}

            {activeTab === 'podcasts' && (
              <>
                <h2 className={styles.sectionTitle}><MicrophoneIcon /> Tüm Podcastler</h2>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>Başlık</th>
                      <th>Yükleyen</th>
                      <th>Görüntülenme</th>
                      <th>Durum</th>
                      <th>İşlem</th>
                    </tr>
                  </thead>
                  <tbody>
                    {podcasts.map(p => (
                      <tr key={p.id}>
                        <td>{p.title}</td>
                        <td>@{p.username}</td>
                        <td>{p.viewCount}</td>
                        <td>
                          <span style={{ color: p.status === 'Deleted' ? 'var(--color-error)' : 'var(--color-text-secondary)' }}>
                            {p.status}
                          </span>
                        </td>
                        <td>
                          {p.status !== 'Deleted' && (
                            <button 
                              onClick={() => deletePodcast(p.id)}
                              style={{ 
                                padding: '4px 8px', 
                                borderRadius: '4px',
                                background: 'var(--color-error-light)',
                                color: 'var(--color-error)',
                                border: 'none',
                                cursor: 'pointer'
                              }}
                            >
                              Sil
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </>
            )}
          </div>

        </div>
      </main>
      <Footer />
    </>
  );
}
