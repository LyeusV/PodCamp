'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { AudioPlayer } from '@/components/podcast/AudioPlayer';
import { PodcastCard } from '@/components/podcast/PodcastCard';
import { Button } from '@/components/ui/Button';
import { useLocale } from '@/hooks/useLocale';
import { useAuthStore } from '@/store/authStore';
import { usePlayerStore } from '@/store/playerStore';
import { Podcast, UserProfile } from '@/types';
import { routes } from '@/constants/routes';
import api from '@/lib/api';
import { MicrophoneIcon } from '@/components/ui/Icons/icons';
import styles from './profile.module.css';

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('tr-TR', {
    year: 'numeric', month: 'long'
  });
}

export default function ProfilePage() {
  const params = useParams();
  const router = useRouter();
  const { t, mounted } = useLocale();
  const { user: currentUser, isAuthenticated, loadUser } = useAuthStore();
  const { currentTrack, isVisible, close } = usePlayerStore();

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [podcasts, setPodcasts] = useState<Podcast[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'podcasts' | 'likes'>('podcasts');
  const [isFollowing, setIsFollowing] = useState(false);

  const username = params.username as string;
  const isOwnProfile = currentUser?.username === username;

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  useEffect(() => {
    if (!username) return;

    setLoading(true);
    api.get(`/user/${username}`)
      .then(res => {
        setProfile(res.data);
        setIsFollowing(res.data.isFollowing);
        // Fetch user podcasts
        return api.get(`/user/${res.data.id}/podcasts`);
      })
      .then(res => {
        setPodcasts(res.data.items || []);
      })
      .catch(() => {
        router.push(routes.home);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [username]);

  const handleFollow = async () => {
    if (!isAuthenticated) { router.push(routes.login); return; }
    if (!profile) return;

    try {
      const res = await api.post(`/user/${profile.id}/follow`);
      setIsFollowing(res.data.isFollowing);
      setProfile(prev => prev ? {
        ...prev,
        followerCount: res.data.isFollowing
          ? prev.followerCount + 1
          : prev.followerCount - 1
      } : prev);
    } catch {}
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

  if (!profile) return null;

  return (
    <>
      <main className={styles.page}>
        <div className={styles.container}>
          {/* Profile header */}
          <div className={styles.profileHeader}>
            <div className={styles.avatar}>
              {profile.avatarUrl ? (
                <img src={profile.avatarUrl} alt={profile.username} />
              ) : profile.firstName.charAt(0).toUpperCase()}
            </div>

            <div className={styles.profileInfo}>
              <div className={styles.nameRow}>
                <h1 className={styles.displayName}>
                  {profile.firstName} {profile.lastName}
                </h1>
                <span className={styles.username}>@{profile.username}</span>
              </div>

              {profile.bio && <p className={styles.bio}>{profile.bio}</p>}

              <div className={styles.statsRow}>
                <div className={styles.statItem}>
                  <span className={styles.statValue}>{profile.podcastCount}</span>
                  <span>{t('profile.podcasts')}</span>
                </div>
                <div className={styles.statItem}>
                  <span className={styles.statValue}>{profile.followerCount}</span>
                  <span>{t('profile.followers')}</span>
                </div>
                <div className={styles.statItem}>
                  <span className={styles.statValue}>{profile.followingCount}</span>
                  <span>{t('profile.following')}</span>
                </div>
              </div>

              <div className={styles.profileActions}>
                {isOwnProfile ? (
                  <Link href="/settings">
                    <Button variant="secondary">
                      ✏️ {t('profile.editProfile') || 'Profili Düzenle'}
                    </Button>
                  </Link>
                ) : (
                  <Button
                    variant={isFollowing ? 'secondary' : 'gradient'}
                    onClick={handleFollow}
                  >
                    {isFollowing ? t('profile.unfollow') : t('profile.follow')}
                  </Button>
                )}
              </div>

              <div className={styles.joined}>
                📅 {formatDate(profile.createdAt)}
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div className={styles.tabs}>
            <button
              className={`${styles.tab} ${activeTab === 'podcasts' ? styles.active : ''}`}
              onClick={() => setActiveTab('podcasts')}
            >
              <><MicrophoneIcon /> {t('profile.podcasts')} ({profile.podcastCount})</>
            </button>
          </div>

          {/* Content */}
          {podcasts.length === 0 ? (
            <div className={styles.empty}>
              <div className={styles.emptyIcon}><MicrophoneIcon /></div>
              <p>{t('common.empty')}</p>
            </div>
          ) : (
            <div className={styles.grid}>
              {podcasts.map((podcast) => (
                <PodcastCard key={podcast.id} podcast={podcast} />
              ))}
            </div>
          )}
        </div>
      </main>
      <Footer />

      {isVisible && currentTrack && (
        <AudioPlayer
          src={currentTrack.audioUrl}
          title={currentTrack.title}
          artist={currentTrack.artist}
          coverUrl={currentTrack.coverUrl}
          onClose={close}
        />
      )}
    </>
  );
}
