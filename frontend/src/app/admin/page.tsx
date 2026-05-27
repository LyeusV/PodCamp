'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import { useModal } from '@/hooks/useModal';
import { useAuthStore } from '@/store/authStore';
import { useLocale } from '@/hooks/useLocale';
import { routes } from '@/constants/routes';
import { categoryService } from '@/services/podcastService';
import api from '@/lib/api';
import { MicrophoneIcon } from '@/components/ui/Icons/icons';
import styles from './admin.module.css';

interface Stats {
  userCount: number;
  podcastCount: number;
  commentCount: number;
  likeCount: number;
}

interface AdminUser {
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

interface AdminCategory {
  id: string;
  name: string;
  slug: string;
  description?: string;
  iconUrl?: string;
  podcastCount: number;
  createdAt: string;
}

interface AdminComment {
  id: string;
  content: string;
  username: string;
  podcastTitle: string;
  createdAt: string;
}

type TabType = 'users' | 'podcasts' | 'categories' | 'comments';

export default function AdminPage() {
  const router = useRouter();
  const { t, mounted } = useLocale();
  const { user, isAuthenticated, loadUser } = useAuthStore();
  const { modalState, loading: modalLoading, closeModal, showConfirm, showSuccess, showError, handleConfirm } = useModal();
  
  const [stats, setStats] = useState<Stats | null>(null);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [podcasts, setPodcasts] = useState<AdminPodcast[]>([]);
  const [categories, setCategories] = useState<AdminCategory[]>([]);
  const [comments, setComments] = useState<AdminComment[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<TabType>('users');

  // Category form state
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<AdminCategory | null>(null);
  const [categoryName, setCategoryName] = useState('');
  const [categoryDescription, setCategoryDescription] = useState('');
  const [categorySaving, setCategorySaving] = useState(false);

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  const fetchData = async () => {
    if (user?.role !== 'Admin') return;
    try {
      const [statsRes, usersRes, podsRes, catsRes, commentsRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/users'),
        api.get('/admin/podcasts'),
        api.get('/admin/categories'),
        api.get('/admin/comments'),
      ]);
      setStats(statsRes.data);
      setUsers(usersRes.data.items);
      setPodcasts(podsRes.data.items);
      setCategories(catsRes.data);
      setComments(commentsRes.data.items);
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

  // ─── User Management ───
  const toggleBan = (id: string, username: string, isBanned: boolean) => {
    showConfirm({
      title: isBanned ? 'Ban Kaldır' : 'Kullanıcı Banla',
      message: isBanned
        ? `@${username} kullanıcısının banını kaldırmak istiyor musunuz?`
        : `@${username} kullanıcısını banlamak istiyor musunuz?`,
      type: isBanned ? 'warning' : 'danger',
      confirmText: isBanned ? 'Ban Kaldır' : 'Banla',
      onConfirm: async () => {
        await api.put(`/admin/users/${id}/toggle-ban`);
        fetchData();
        showSuccess(isBanned ? 'Ban kaldırıldı' : 'Kullanıcı banlandı');
      },
    });
  };

  // ─── Podcast Management ───
  const deletePodcast = (id: string, title: string) => {
    showConfirm({
      title: 'Podcast Sil',
      message: `"${title}" podcastini silmek istediğinize emin misiniz?`,
      type: 'danger',
      confirmText: 'Sil',
      onConfirm: async () => {
        await api.delete(`/admin/podcasts/${id}`);
        fetchData();
        showSuccess('Podcast silindi');
      },
    });
  };

  const togglePodcastStatus = (id: string, title: string, isHidden: boolean) => {
    showConfirm({
      title: isHidden ? 'Podcasti Aktif Et' : 'Podcasti Gizle',
      message: `"${title}" podcastini ${isHidden ? 'aktif etmek' : 'gizlemek'} istediğinize emin misiniz?`,
      type: 'warning',
      confirmText: isHidden ? 'Aktif Et' : 'Gizle',
      onConfirm: async () => {
        await api.put(`/podcast/${id}/toggle-status`);
        fetchData();
        showSuccess(isHidden ? 'Podcast aktif edildi' : 'Podcast gizlendi');
      },
    });
  };

  // ─── Category Management ───
  const openCategoryModal = (cat?: AdminCategory) => {
    if (cat) {
      setEditingCategory(cat);
      setCategoryName(cat.name);
      setCategoryDescription(cat.description || '');
    } else {
      setEditingCategory(null);
      setCategoryName('');
      setCategoryDescription('');
    }
    setIsCategoryModalOpen(true);
  };

  const handleSaveCategory = async () => {
    if (!categoryName.trim()) return;
    setCategorySaving(true);
    try {
      if (editingCategory) {
        await categoryService.update(editingCategory.id, {
          name: categoryName,
          description: categoryDescription,
        });
        showSuccess('Kategori güncellendi');
      } else {
        await categoryService.create({
          name: categoryName,
          description: categoryDescription,
        });
        showSuccess('Kategori oluşturuldu');
      }
      setIsCategoryModalOpen(false);
      fetchData();
    } catch (err: any) {
      showError(err?.response?.data?.error || 'Kategori kaydedilemedi', err?.response?.status?.toString());
    } finally {
      setCategorySaving(false);
    }
  };

  const deleteCategory = (id: string, name: string, podcastCount: number) => {
    showConfirm({
      title: 'Kategori Sil',
      message: podcastCount > 0
        ? `"${name}" kategorisini silmek istediğinize emin misiniz? Bu kategoriye ait ${podcastCount} podcast kategorisiz kalacaktır.`
        : `"${name}" kategorisini silmek istediğinize emin misiniz?`,
      type: 'danger',
      confirmText: 'Sil',
      onConfirm: async () => {
        await categoryService.delete(id);
        fetchData();
        showSuccess('Kategori silindi');
      },
    });
  };

  // ─── Comment Management ───
  const deleteComment = (id: string) => {
    showConfirm({
      title: 'Yorum Sil',
      message: 'Bu yorumu ve tüm yanıtlarını silmek istediğinize emin misiniz?',
      type: 'danger',
      confirmText: 'Sil',
      onConfirm: async () => {
        await api.delete(`/admin/comments/${id}`);
        fetchData();
        showSuccess('Yorum silindi');
      },
    });
  };

  if (!mounted || loading) {
    return (
      <>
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

          <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
            {(['users', 'podcasts', 'categories', 'comments'] as TabType[]).map(tab => (
              <Button
                key={tab}
                variant={activeTab === tab ? 'primary' : 'secondary'}
                onClick={() => setActiveTab(tab)}
              >
                {tab === 'users' ? '👥 Kullanıcılar' : tab === 'podcasts' ? '🎙️ Podcastler' : tab === 'categories' ? '📁 Kategoriler' : '💬 Yorumlar'}
              </Button>
            ))}
          </div>

          <div className={styles.section}>
            {/* ─── Users Tab ─── */}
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
                              onClick={() => toggleBan(u.id, u.username, u.status === 'Banned')}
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

            {/* ─── Podcasts Tab ─── */}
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
                          <span style={{ color: p.status === 'Deleted' ? 'var(--color-error)' : p.status === 'Hidden' ? '#f59e0b' : 'var(--color-text-secondary)' }}>
                            {p.status === 'Active' ? 'Aktif' : p.status === 'Hidden' ? 'Gizli' : 'Silindi'}
                          </span>
                        </td>
                        <td>
                          {p.status !== 'Deleted' && (
                            <div style={{ display: 'flex', gap: '8px' }}>
                              <button 
                                onClick={() => togglePodcastStatus(p.id, p.title, p.status === 'Hidden')}
                                style={{ 
                                  padding: '4px 8px', 
                                  borderRadius: '4px',
                                  background: 'var(--color-surface)',
                                  color: 'var(--color-text)',
                                  border: '1px solid var(--color-border)',
                                  cursor: 'pointer'
                                }}
                              >
                                {p.status === 'Hidden' ? 'Göster' : 'Gizle'}
                              </button>
                              <button 
                                onClick={() => deletePodcast(p.id, p.title)}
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
                            </div>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </>
            )}

            {/* ─── Categories Tab ─── */}
            {activeTab === 'categories' && (
              <>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--spacing-md)' }}>
                  <h2 className={styles.sectionTitle} style={{ margin: 0 }}>📁 Kategoriler</h2>
                  <Button variant="primary" onClick={() => openCategoryModal()}>
                    + Yeni Kategori
                  </Button>
                </div>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>Ad</th>
                      <th>Slug</th>
                      <th>Açıklama</th>
                      <th>Podcast</th>
                      <th>İşlem</th>
                    </tr>
                  </thead>
                  <tbody>
                    {categories.map(cat => (
                      <tr key={cat.id}>
                        <td style={{ fontWeight: 500 }}>{cat.name}</td>
                        <td style={{ color: 'var(--color-text-muted)', fontSize: '13px' }}>{cat.slug}</td>
                        <td style={{ color: 'var(--color-text-secondary)', fontSize: '13px', maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {cat.description || '—'}
                        </td>
                        <td>{cat.podcastCount}</td>
                        <td>
                          <div style={{ display: 'flex', gap: '6px' }}>
                            <button
                              onClick={() => openCategoryModal(cat)}
                              style={{
                                padding: '4px 8px',
                                borderRadius: '4px',
                                background: 'var(--color-primary-light, rgba(99,102,241,0.1))',
                                color: 'var(--color-primary)',
                                border: 'none',
                                cursor: 'pointer',
                                fontSize: '13px',
                              }}
                            >
                              Düzenle
                            </button>
                            <button
                              onClick={() => deleteCategory(cat.id, cat.name, cat.podcastCount)}
                              style={{
                                padding: '4px 8px',
                                borderRadius: '4px',
                                background: 'var(--color-error-light)',
                                color: 'var(--color-error)',
                                border: 'none',
                                cursor: 'pointer',
                                fontSize: '13px',
                              }}
                            >
                              Sil
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </>
            )}

            {/* ─── Comments Tab ─── */}
            {activeTab === 'comments' && (
              <>
                <h2 className={styles.sectionTitle}>💬 Tüm Yorumlar</h2>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>Yorum</th>
                      <th>Kullanıcı</th>
                      <th>Podcast</th>
                      <th>Tarih</th>
                      <th>İşlem</th>
                    </tr>
                  </thead>
                  <tbody>
                    {comments.map(c => (
                      <tr key={c.id}>
                        <td style={{ maxWidth: '250px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {c.content}
                        </td>
                        <td>@{c.username}</td>
                        <td style={{ maxWidth: '150px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {c.podcastTitle}
                        </td>
                        <td style={{ fontSize: '13px', color: 'var(--color-text-muted)' }}>
                          {new Date(c.createdAt).toLocaleDateString('tr-TR')}
                        </td>
                        <td>
                          <button
                            onClick={() => deleteComment(c.id)}
                            style={{
                              padding: '4px 8px',
                              borderRadius: '4px',
                              background: 'var(--color-error-light)',
                              color: 'var(--color-error)',
                              border: 'none',
                              cursor: 'pointer',
                              fontSize: '13px',
                            }}
                          >
                            Sil
                          </button>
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

      {/* Category Create/Edit Modal */}
      <Modal
        isOpen={isCategoryModalOpen}
        onClose={() => setIsCategoryModalOpen(false)}
        title={editingCategory ? 'Kategori Düzenle' : 'Yeni Kategori'}
        size="sm"
        footer={
          <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
            <Button variant="secondary" onClick={() => setIsCategoryModalOpen(false)} disabled={categorySaving}>
              İptal
            </Button>
            <Button variant="primary" onClick={handleSaveCategory} disabled={categorySaving || !categoryName.trim()}>
              {categorySaving ? 'Kaydediliyor...' : editingCategory ? 'Güncelle' : 'Oluştur'}
            </Button>
          </div>
        }
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-md)' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '6px', fontSize: '14px', color: 'var(--color-text-secondary)', fontWeight: 500 }}>
              Kategori Adı *
            </label>
            <input
              type="text"
              value={categoryName}
              onChange={(e) => setCategoryName(e.target.value)}
              placeholder="Örn: Teknoloji"
              style={{
                width: '100%',
                padding: '10px 14px',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--color-border)',
                background: 'var(--color-surface-hover)',
                color: 'var(--color-text-primary)',
                fontSize: '14px',
              }}
            />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '6px', fontSize: '14px', color: 'var(--color-text-secondary)', fontWeight: 500 }}>
              Açıklama
            </label>
            <textarea
              value={categoryDescription}
              onChange={(e) => setCategoryDescription(e.target.value)}
              placeholder="Kategori açıklaması (opsiyonel)"
              rows={3}
              style={{
                width: '100%',
                padding: '10px 14px',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--color-border)',
                background: 'var(--color-surface-hover)',
                color: 'var(--color-text-primary)',
                fontSize: '14px',
                resize: 'vertical',
              }}
            />
          </div>
        </div>
      </Modal>

      {/* Confirm/Success/Error Modal */}
      <ConfirmModal
        isOpen={modalState.isOpen}
        onClose={closeModal}
        onConfirm={handleConfirm}
        title={modalState.title}
        message={modalState.message}
        type={modalState.type}
        confirmText={modalState.confirmText}
        cancelText={modalState.cancelText}
        loading={modalLoading}
        errorCode={modalState.errorCode}
        autoClose={modalState.autoClose}
      />
    </>
  );
}
