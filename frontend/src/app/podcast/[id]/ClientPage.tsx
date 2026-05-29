'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import { useModal } from '@/hooks/useModal';
import { useLocale } from '@/hooks/useLocale';
import { useAuthStore } from '@/store/authStore';
import { usePlayerStore } from '@/store/playerStore';
import { podcastService } from '@/services/podcastService';
import { Podcast, Comment } from '@/types';
import { routes } from '@/constants/routes';
import api from '@/lib/api';
import { MicrophoneIcon, HeartFillIcon, HeartIcon, EyeIcon, CommentIcon, PlayIcon } from '@/components/ui/Icons/icons';
import styles from './detail.module.css';

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('tr-TR', {
    year: 'numeric', month: 'long', day: 'numeric'
  });
}

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}dk`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}sa`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}g`;
  return formatDate(dateStr);
}

export default function PodcastDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { t, mounted } = useLocale();
  const { user, isAuthenticated, loadUser } = useAuthStore();
  const { currentTrack, isVisible, play, close } = usePlayerStore();

  const [podcast, setPodcast] = useState<Podcast | null>(null);
  const [comments, setComments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [commentText, setCommentText] = useState('');
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const [isLiked, setIsLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [isBookmarked, setIsBookmarked] = useState(false);

  // Edit state
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editCoverImage, setEditCoverImage] = useState<File | null>(null);
  const [editCoverPreview, setEditCoverPreview] = useState<string | null>(null);
  const [editSaving, setEditSaving] = useState(false);

  // Share state
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [shareUrl, setShareUrl] = useState('');

  // Modal hook for confirmations
  const { modalState, loading: modalLoading, closeModal, showConfirm, showSuccess, showError, handleConfirm } = useModal();

  const podcastId = params.id as string;

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  useEffect(() => {
    if (!podcastId) return;

    setLoading(true);
    Promise.all([
      podcastService.getById(podcastId),
      api.get(`/comment/podcast/${podcastId}`).then(r => r.data).catch(() => [])
    ]).then(([p, c]) => {
      setPodcast(p);
      setComments(c);
      setIsLiked(p.isLiked);
      setLikeCount(p.likeCount);
      setIsBookmarked(p.isBookmarked);
    }).catch(() => {
      router.push(routes.home);
    }).finally(() => {
      setLoading(false);
    });
  }, [podcastId]);

  const handlePlay = () => {
    if (!podcast) return;
    play({
      id: podcast.id,
      title: podcast.title,
      artist: `${podcast.user.firstName} ${podcast.user.lastName}`,
      audioUrl: podcast.audioUrl,
      coverUrl: podcast.coverImageUrl,
    });
  };

  const handleLike = async () => {
    if (!isAuthenticated) { router.push(routes.login); return; }
    try {
      const result = await podcastService.toggleLike(podcastId);
      setIsLiked(result.isLiked);
      setLikeCount(prev => result.isLiked ? prev + 1 : prev - 1);
    } catch { }
  };

  const handleBookmark = async () => {
    if (!isAuthenticated) { router.push(routes.login); return; }
    try {
      const result = await podcastService.toggleBookmark(podcastId);
      setIsBookmarked(result.isBookmarked);
    } catch { }
  };

  const handleShare = () => {
    setShareUrl(window.location.href);
    setIsShareOpen(true);
    setCopied(false);
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // ─── Podcast Edit ───
  const openEditModal = () => {
    if (!podcast) return;
    setEditTitle(podcast.title);
    setEditDescription(podcast.description || '');
    setEditCoverImage(null);
    setEditCoverPreview(podcast.coverImageUrl || null);
    setIsEditOpen(true);
  };

  const handleEditSave = async () => {
    if (!podcast) return;
    setEditSaving(true);
    try {
      const formData = new FormData();
      formData.append('title', editTitle);
      if (editDescription) formData.append('description', editDescription);
      if (editCoverImage) formData.append('coverImage', editCoverImage);

      await podcastService.update(podcast.id, formData);
      
      const newCoverUrl = editCoverPreview || podcast.coverImageUrl;
      setPodcast(prev => prev ? { ...prev, title: editTitle, description: editDescription, isEdited: true, coverImageUrl: newCoverUrl } : null);
      setIsEditOpen(false);
      showSuccess('Podcast başarıyla güncellendi');
    } catch (err: any) {
      showError(err?.response?.data?.error || 'Podcast güncellenirken bir hata oluştu', err?.response?.status?.toString());
    } finally {
      setEditSaving(false);
    }
  };

  const handleEditCoverChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setEditCoverImage(file);
      setEditCoverPreview(URL.createObjectURL(file));
    }
  };

  // ─── Podcast Delete ───
  const handleDeletePodcast = () => {
    showConfirm({
      title: 'Podcast Sil',
      message: 'Bu podcasti kalıcı olarak silmek istediğinize emin misiniz? Bu işlem geri alınamaz.',
      type: 'danger',
      confirmText: 'Evet, Sil',
      onConfirm: async () => {
        await api.delete(`/podcast/${podcast!.id}`);
        showSuccess('Podcast başarıyla silindi');
        setTimeout(() => router.push(routes.home), 1500);
      },
    });
  };

  // ─── Podcast Toggle Status ───
  const handleToggleStatus = () => {
    const isActive = podcast?.status === 'Active';
    showConfirm({
      title: isActive ? 'Podcasti Gizle' : 'Podcasti Yayınla',
      message: isActive
        ? 'Bu podcast gizlenecek ve kimse tarafından görüntülenemeyecek. Daha sonra tekrar aktif edebilirsiniz.'
        : 'Bu podcast tekrar aktif hale getirilecek ve herkes tarafından görüntülenebilecek.',
      type: 'warning',
      confirmText: isActive ? 'Gizle' : 'Yayınla',
      onConfirm: async () => {
        await podcastService.toggleStatus(podcast!.id);
        setPodcast(prev => prev ? { ...prev, status: isActive ? 'Hidden' : 'Active' } : null);
        showSuccess(isActive ? 'Podcast gizlendi' : 'Podcast yayında!');
      },
    });
  };

  // ─── Comments ───
  const handleComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim() || !isAuthenticated) return;

    try {
      const res = await api.post('/comment', {
        content: commentText,
        podcastId,
      });
      setComments(prev => [{ ...res.data, replies: [] }, ...prev]);
      setCommentText('');
    } catch { }
  };

  const handleReply = async (parentId: string) => {
    if (!replyText.trim() || !isAuthenticated) return;

    try {
      const res = await api.post('/comment', {
        content: replyText,
        podcastId,
        parentId,
      });
      setComments(prev => prev.map(c =>
        c.id === parentId
          ? { ...c, replies: [...(c.replies || []), res.data] }
          : c
      ));
      setReplyText('');
      setReplyingTo(null);
    } catch { }
  };

  // ─── Comment Delete ───
  const handleDeleteComment = (commentId: string, isReply: boolean, parentId?: string) => {
    showConfirm({
      title: 'Yorumu Sil',
      message: isReply
        ? 'Bu yanıtı silmek istediğinize emin misiniz?'
        : 'Bu yorumu ve tüm yanıtlarını silmek istediğinize emin misiniz?',
      type: 'danger',
      confirmText: 'Sil',
      onConfirm: async () => {
        await api.delete(`/comment/${commentId}`);
        if (isReply && parentId) {
          setComments(prev => prev.map(c =>
            c.id === parentId
              ? { ...c, replies: c.replies.filter((r: any) => r.id !== commentId) }
              : c
          ));
        } else {
          setComments(prev => prev.filter(c => c.id !== commentId));
        }
      },
    });
  };

  // ─── Comment Like ───
  const handleCommentLike = async (commentId: string, isReply: boolean, parentId?: string) => {
    if (!isAuthenticated) { router.push(routes.login); return; }
    try {
      const res = await api.post(`/comment/${commentId}/like`);
      if (isReply && parentId) {
        setComments(prev => prev.map(c =>
          c.id === parentId
            ? { ...c, replies: c.replies.map((r: any) => r.id === commentId ? { ...r, isLiked: res.data.isLiked, likeCount: res.data.likeCount } : r) }
            : c
        ));
      } else {
        setComments(prev => prev.map(c =>
          c.id === commentId ? { ...c, isLiked: res.data.isLiked, likeCount: res.data.likeCount } : c
        ));
      }
    } catch { }
  };

  const canDeleteComment = (commentUserId: string) => {
    if (!user) return false;
    return user.id === commentUserId || user.role === 'Admin';
  };

  const isOwner = user && podcast && user.username === podcast.user.username;
  const isAdmin = user?.role === 'Admin';
  const canManage = isOwner || isAdmin;

  if (!mounted || loading) {
    return (
      <>
        <main className={styles.page}>
          <div className={styles.loading}><div className={styles.spinner} /></div>
        </main>
      </>
    );
  }

  if (!podcast) return null;

  return (
    <>
      <main className={styles.page}>
        <div className={styles.container}>
          {/* Hidden badge */}
          {podcast.status === 'Hidden' && canManage && (
            <div style={{ textAlign: 'center', padding: 'var(--spacing-md)', background: 'rgba(245, 158, 11, 0.1)', borderRadius: 'var(--radius-md)', marginBottom: 'var(--spacing-md)', color: '#f59e0b', fontSize: '14px' }}>
              ⚠️ Bu podcast şu anda gizli durumda ve sadece sizin tarafınızdan görüntülenebilir.
            </div>
          )}

          {/* Hero */}
          <div className={styles.hero}>
            <div className={styles.cover}>
              {podcast.coverImageUrl ? (
                <img src={podcast.coverImageUrl} alt={podcast.title} />
              ) : <MicrophoneIcon />}
            </div>

            <div className={styles.details}>

              <div className={styles.titleRow}>

              {podcast.category && (
                <Badge variant="primary" size="lg" className={styles.categoryBadge}>
                  {podcast.category.name}
                </Badge>
              )}

              <h1 className={styles.podcastTitle}>
                {podcast.title}
                {podcast.isEdited && (
                  <span style={{ fontSize: '12px', color: 'var(--color-text-muted)', fontWeight: 400, marginLeft: '8px', verticalAlign: 'middle' }}>
                    (düzenlendi)
                  </span>
                )}
              </h1>
              </div>

              <div className={styles.authorRow}>
                <Link href={routes.profile(podcast.user.username)} className={styles.authorAvatar}>
                  {podcast.user.firstName.charAt(0)}
                </Link>
                <div className={styles.authorInfo}>
                  <Link href={routes.profile(podcast.user.username)} className={styles.authorName}>
                    {podcast.user.firstName} {podcast.user.lastName}
                  </Link>
                  <span className={styles.authorUsername}>@{podcast.user.username}</span>
                </div>
              </div>

              <div className={styles.stats}>
                <div className={styles.stat}>
                  <span className={styles.statIcon} style={{ display: 'flex', color: isLiked ? 'var(--color-error)' : undefined }}>
                    {isLiked ? <HeartFillIcon /> : <HeartIcon />}
                  </span>
                  <span className={styles.statValue}>{likeCount}</span>
                  <span>{t('podcast.likes')}</span>
                </div>
                <div className={styles.stat}>
                  <span className={styles.statIcon}><EyeIcon /></span>
                  <span className={styles.statValue}>{podcast.viewCount}</span>
                  <span>{t('podcast.views')}</span>
                </div>
                <div className={styles.stat}>
                  <span className={styles.statIcon}><CommentIcon /></span>
                  <span className={styles.statValue}>{comments.length}</span>
                  <span>{t('podcast.comments')}</span>
                </div>
              </div>

              <div className={styles.actions}>
                <Button variant="gradient" size="lg" onClick={handlePlay}>
                  <PlayIcon /> {t('podcast.play')}
                </Button>
                <button
                  className={`${styles.actionBtn} ${isLiked ? styles.liked : ''}`}
                  onClick={handleLike}
                >
                  {isLiked ? <HeartFillIcon /> : <HeartIcon />} {likeCount}
                </button>
                <button className={styles.actionBtn} onClick={handleShare}>
                  🔗 {t('podcast.share')}
                </button>
                {canManage && (
                  <>
                    <button className={styles.actionBtn} onClick={openEditModal} title="Düzenle">
                      ✏️ Düzenle
                    </button>
                    <button className={styles.actionBtn} onClick={handleToggleStatus} title={podcast.status === 'Active' ? 'Gizle' : 'Yayınla'}>
                      {podcast.status === 'Active' ? '👁️‍🗨️ Gizle' : '📢 Yayınla'}
                    </button>
                    <button
                      className={styles.actionBtn}
                      style={{ color: 'var(--color-error)' }}
                      onClick={handleDeletePodcast}
                      title={t('common.delete')}
                    >
                      🗑
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Description */}
          {podcast.description && (
            <div className={styles.description}>
              <h3 className={styles.descTitle}>{t('podcast.description')}</h3>
              <p className={styles.descText}>{podcast.description}</p>
            </div>
          )}
            <span className={styles.date}>{formatDate(podcast.createdAt)}</span>

          {/* Comments */}
          <div className={styles.commentsSection}>
            <h3 className={styles.commentsHeader}>
              <CommentIcon /> {t('podcast.comments')} ({comments.length})
            </h3>

            {/* Comment form */}
            {isAuthenticated ? (
              <form className={styles.commentForm} onSubmit={handleComment}>
                <input
                  type="text"
                  className={styles.commentInput}
                  placeholder={t('comment.write')}
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                />
                <Button type="submit" variant="primary" disabled={!commentText.trim()}>
                  {t('comment.submit')}
                </Button>
              </form>
            ) : (
              <div style={{ marginBottom: 'var(--spacing-lg)', color: 'var(--color-text-muted)', fontSize: '14px' }}>
                <Link href={routes.login} style={{ color: 'var(--color-primary)' }}>
                  {t('nav.login')}
                </Link>{' '}
                to comment
              </div>
            )}

            {/* Comment list */}
            {comments.map((comment: any) => (
              <div key={comment.id}>
                <div className={styles.comment}>
                  <div className={styles.commentAvatar}>
                    {comment.user?.firstName?.charAt(0) || '?'}
                  </div>
                  <div className={styles.commentBody}>
                    <div className={styles.commentMeta}>
                      <span className={styles.commentAuthor}>
                        @{comment.user?.username || '?'}
                      </span>
                      <span className={styles.commentDate}>
                        {timeAgo(comment.createdAt)}
                        {comment.isEdited && <span style={{ marginLeft: '4px', fontSize: '11px', color: 'var(--color-text-muted)' }}>(düzenlendi)</span>}
                      </span>
                    </div>
                    <div className={styles.commentContent}>{comment.content}</div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginTop: '6px' }}>
                      {isAuthenticated && (
                        <button
                          className={styles.replyBtn}
                          onClick={() => setReplyingTo(replyingTo === comment.id ? null : comment.id)}
                        >
                          <CommentIcon /> {t('comment.reply')}
                        </button>
                      )}
                      <button
                        className={styles.replyBtn}
                        onClick={() => handleCommentLike(comment.id, false)}
                        style={{ color: comment.isLiked ? 'var(--color-error)' : undefined }}
                      >
                        {comment.isLiked ? <HeartFillIcon /> : <HeartIcon />} {comment.likeCount || 0}
                      </button>
                      {canDeleteComment(comment.user?.id) && (
                        <button
                          className={styles.replyBtn}
                          style={{ color: 'var(--color-error)' }}
                          onClick={() => handleDeleteComment(comment.id, false)}
                        >
                          🗑 Sil
                        </button>
                      )}
                    </div>

                    {/* Replies */}
                    {comment.replies && comment.replies.length > 0 && (
                      <div className={styles.replies}>
                        {comment.replies.map((reply: any) => (
                          <div key={reply.id} className={styles.comment}>
                            <div className={styles.commentAvatar} style={{ width: 28, height: 28, fontSize: 12 }}>
                              {reply.user?.firstName?.charAt(0) || '?'}
                            </div>
                            <div className={styles.commentBody}>
                              <div className={styles.commentMeta}>
                                <span className={styles.commentAuthor}>
                                  @{reply.user?.username || '?'}
                                </span>
                                <span className={styles.commentDate}>
                                  {timeAgo(reply.createdAt)}
                                  {reply.isEdited && <span style={{ marginLeft: '4px', fontSize: '11px', color: 'var(--color-text-muted)' }}>(düzenlendi)</span>}
                                </span>
                              </div>
                              <div className={styles.commentContent}>{reply.content}</div>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginTop: '6px' }}>
                                <button
                                  className={styles.replyBtn}
                                  onClick={() => handleCommentLike(reply.id, true, comment.id)}
                                  style={{ color: reply.isLiked ? 'var(--color-error)' : undefined }}
                                >
                                  {reply.isLiked ? <HeartFillIcon /> : <HeartIcon />} {reply.likeCount || 0}
                                </button>
                                {canDeleteComment(reply.user?.id) && (
                                  <button
                                    className={styles.replyBtn}
                                    style={{ color: 'var(--color-error)' }}
                                    onClick={() => handleDeleteComment(reply.id, true, comment.id)}
                                  >
                                    🗑 Sil
                                  </button>
                                )}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Reply form */}
                {replyingTo === comment.id && (
                  <div className={styles.replyForm}>
                    <input
                      type="text"
                      className={styles.commentInput}
                      placeholder={`${t('comment.reply')}...`}
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      autoFocus
                    />
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => handleReply(comment.id)}
                      disabled={!replyText.trim()}
                    >
                      {t('comment.submit')}
                    </Button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </main>

      {/* Share Modal */}
      <Modal
        isOpen={isShareOpen}
        onClose={() => setIsShareOpen(false)}
        title={t('podcast.share') || 'Paylaş'}
        size="md"
        footer={
          <Button variant="secondary" onClick={() => setIsShareOpen(false)}>
            {t('common.close') || 'Kapat'}
          </Button>
        }
      >
        <div className={styles.shareModalContent}>
          <p className={styles.shareLabel}>Bu podcastin bağlantısını kopyalayarak arkadaşlarınızla paylaşabilirsiniz:</p>
          <div className={styles.shareInputRow}>
            <input
              type="text"
              readOnly
              value={shareUrl}
              className={styles.shareInput}
              onClick={(e) => (e.target as HTMLInputElement).select()}
            />
            <Button variant="primary" onClick={handleCopyLink}>
              {copied ? 'Kopyalandı!' : 'Kopyala'}
            </Button>
          </div>
          {copied && <span className={styles.copySuccess}>✓ Bağlantı panoya kopyalandı!</span>}
        </div>
      </Modal>

      {/* Edit Modal */}
      <Modal
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        title="Podcast Düzenle"
        size="md"
        footer={
          <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
            <Button variant="secondary" onClick={() => setIsEditOpen(false)} disabled={editSaving}>
              İptal
            </Button>
            <Button variant="primary" onClick={handleEditSave} disabled={editSaving || !editTitle.trim()}>
              {editSaving ? 'Kaydediliyor...' : 'Kaydet'}
            </Button>
          </div>
        }
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-md)' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '6px', fontSize: '14px', color: 'var(--color-text-secondary)', fontWeight: 500 }}>
              Kapak Fotoğrafı
            </label>
            <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
              {editCoverPreview ? (
                <img src={editCoverPreview} alt="Cover Preview" style={{ width: 80, height: 80, objectFit: 'cover', borderRadius: 'var(--radius-md)' }} />
              ) : (
                <div style={{ width: 80, height: 80, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--color-surface-hover)', borderRadius: 'var(--radius-md)' }}>
                  <MicrophoneIcon />
                </div>
              )}
              <input
                type="file"
                accept="image/*"
                onChange={handleEditCoverChange}
                style={{ fontSize: '14px', color: 'var(--color-text-primary)' }}
              />
            </div>
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '6px', fontSize: '14px', color: 'var(--color-text-secondary)', fontWeight: 500 }}>
              Başlık
            </label>
            <input
              type="text"
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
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
              value={editDescription}
              onChange={(e) => setEditDescription(e.target.value)}
              rows={5}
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
          <p style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>
            ℹ️ Ses dosyası değiştirilemez. Düzenlenen podcastlerde &quot;düzenlendi&quot; etiketi görünecektir.
          </p>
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
