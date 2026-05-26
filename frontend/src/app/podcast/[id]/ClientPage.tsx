'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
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

  // Share state
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [shareUrl, setShareUrl] = useState('');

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

              <h1 className={styles.podcastTitle}>{podcast.title}</h1>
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
                {/* <button
                  className={`${styles.actionBtn} ${isBookmarked ? styles.bookmarked : ''}`}
                  onClick={handleBookmark}
                >
                  {isBookmarked ? '🔖' : '📑'} Kaydet
                </button> */}
                <button className={styles.actionBtn} onClick={handleShare}>
                  🔗 {t('podcast.share')}
                </button>
                {(user?.username === podcast.user.username || user?.role === 'Admin') && (
                  <button
                    className={styles.actionBtn}
                    style={{ color: 'var(--color-error)' }}
                    onClick={async () => {
                      if (window.confirm(t('common.confirm') + '?')) {
                        try {
                          await api.delete(`/podcast/${podcast.id}`);
                          router.push(routes.home);
                        } catch (err) {
                          alert(t('common.error'));
                        }
                      }
                    }}
                    title={t('common.delete')}
                  >
                    🗑
                  </button>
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
                        {comment.user?.firstName} {comment.user?.lastName}
                      </span>
                      <span className={styles.commentDate}>{timeAgo(comment.createdAt)}</span>
                    </div>
                    <div className={styles.commentContent}>{comment.content}</div>
                    {isAuthenticated && (
                      <button
                        className={styles.replyBtn}
                        onClick={() => setReplyingTo(replyingTo === comment.id ? null : comment.id)}
                      >
                        <CommentIcon /> {t('comment.reply')}
                      </button>
                    )}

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
                                  {reply.user?.firstName} {reply.user?.lastName}
                                </span>
                                <span className={styles.commentDate}>{timeAgo(reply.createdAt)}</span>
                              </div>
                              <div className={styles.commentContent}>{reply.content}</div>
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
    </>
  );
}
