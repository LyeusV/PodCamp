'use client';

import React from 'react';
import Link from 'next/link';
import { Podcast } from '@/types';
import { routes } from '@/constants/routes';
import { usePlayerStore } from '@/store/playerStore';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { MicrophoneIcon, PlayIcon, HeartFillIcon, HeartIcon, EyeIcon, CommentIcon } from '@/components/ui/Icons/icons';
import styles from './PodcastCard.module.css';

function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

function formatCount(n: number): string {
  if (n >= 1000000) return `${(n / 1000000).toFixed(1)}M`;
  if (n >= 1000) return `${(n / 1000).toFixed(1)}K`;
  return n.toString();
}

interface PodcastCardProps {
  podcast: Podcast;
  variant?: 'vertical' | 'horizontal';
}

export function PodcastCard({ podcast, variant = 'vertical' }: PodcastCardProps) {
  const play = usePlayerStore((s) => s.play);

  const handlePlay = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    play({
      id: podcast.id,
      title: podcast.title,
      artist: `${podcast.user.firstName} ${podcast.user.lastName}`,
      audioUrl: podcast.audioUrl,
      coverUrl: podcast.coverImageUrl,
    });
  };

  return (
    <Card
      as={Link}
      href={routes.podcast(podcast.id)}
      hoverable
      className={`${styles.card} ${variant === 'horizontal' ? styles.horizontal : ''}`}
    >
      <div className={styles.coverWrapper}>
        {podcast.coverImageUrl ? (
          <img src={podcast.coverImageUrl} alt={podcast.title} className={styles.coverImage} />
        ) : (
          <div className={styles.coverPlaceholder}><MicrophoneIcon /></div>
        )}

        <div className={styles.playOverlay} onClick={handlePlay}>
          <div className={styles.playIcon}><PlayIcon /></div>
        </div>

        {podcast.duration > 0 && (
          <span className={styles.duration}>{formatDuration(podcast.duration)}</span>
        )}

        {podcast.category && (
          <Badge className={styles.category}>
            {podcast.category.name}
          </Badge>
        )}

        {podcast.status === 'Hidden' && (
          <Badge className={styles.hiddenBadge} variant="warning">
            Gizli
          </Badge>
        )}
      </div>

      <div className={styles.info}>
        <div className={styles.title}>{podcast.title}</div>
        <div className={styles.author}>
          <span className={styles.authorAvatar}>
            {podcast.user.firstName.charAt(0)}
          </span>
          <span className={styles.authorName}>
            {podcast.user.firstName} {podcast.user.lastName}
          </span>
          <span className={styles.authorUsername}>
            @{podcast.user.username}
          </span>
        </div>
        <div className={styles.meta}>
          <span className={styles.metaItem}>
            <span style={{ display: 'flex', color: podcast.isLiked ? 'var(--color-error)' : undefined }}>
              {podcast.isLiked ? <HeartFillIcon /> : <HeartIcon />}
            </span>
            {formatCount(podcast.likeCount)}
          </span>
          <span className={styles.metaItem}><EyeIcon /> {formatCount(podcast.viewCount)}</span>
          <span className={styles.metaItem}><CommentIcon /> {formatCount(podcast.commentCount)}</span>
        </div>
      </div>
    </Card>
  );
}
