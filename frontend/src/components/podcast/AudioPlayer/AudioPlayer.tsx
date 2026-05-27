'use client';

import React, { useRef, useState, useEffect, useCallback } from 'react';
import WaveSurfer from 'wavesurfer.js';
import { useThemeStore } from '@/hooks/useTheme';
import { MicrophoneIcon, PlayIcon, PauseIcon, SkipBackIcon, SkipForwardIcon, VolumeMuteIcon, VolumeLowIcon, VolumeHighIcon, CloseIcon, LoaderIcon, ChevronDownIcon, HeartIcon, HeartFillIcon, EyeIcon } from '@/components/ui/Icons/icons';
import styles from './AudioPlayer.module.css';

interface AudioPlayerProps {
  src: string;
  title: string;
  artist: string;
  coverUrl?: string;
  onClose?: () => void;
  podcastId?: string;
  viewCount?: number;
  likeCount?: number;
  isLiked?: boolean;
  onLike?: () => void;
  onShare?: () => void;
}

function formatTime(seconds: number): string {
  if (!seconds || isNaN(seconds)) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

const SPEED_OPTIONS = [0.5, 0.75, 1, 1.25, 1.5, 2];

export function AudioPlayer({ src, title, artist, coverUrl, onClose, podcastId, viewCount, likeCount, isLiked, onLike, onShare }: AudioPlayerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const wavesurferRef = useRef<WaveSurfer | null>(null);
  const volumeRef = useRef<HTMLDivElement>(null);
  const { theme } = useThemeStore();

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.8);
  const [isMuted, setIsMuted] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [speed, setSpeed] = useState(1);

  const isDark = theme === 'dark';

  // Initialize wavesurfer
  useEffect(() => {
    if (!containerRef.current) return;
    let isDestroyed = false;

    const ws = WaveSurfer.create({
      container: containerRef.current,
      waveColor: isDark ? 'rgba(255, 255, 255, 0.2)' : 'rgba(0, 0, 0, 0.15)',
      progressColor: '#ff2a5f',
      cursorColor: '#ff2a5f',
      barWidth: 2,
      barGap: 2,
      barRadius: 2,
      height: 36,
      url: src,
    });

    wavesurferRef.current = ws;

    ws.on('ready', () => {
      if (isDestroyed) return;
      setIsReady(true);
      setDuration(ws.getDuration());
      ws.setVolume(volume);
      ws.setPlaybackRate(speed);
      ws.play();
    });

    ws.on('audioprocess', () => {
      if (isDestroyed) return;
      setCurrentTime(ws.getCurrentTime());
    });

    ws.on('seeking', () => {
      if (isDestroyed) return;
      setCurrentTime(ws.getCurrentTime());
    });

    ws.on('play', () => { if (!isDestroyed) setIsPlaying(true); });
    ws.on('pause', () => { if (!isDestroyed) setIsPlaying(false); });
    ws.on('finish', () => { if (!isDestroyed) setIsPlaying(false); });

    return () => {
      isDestroyed = true;
      try {
        ws.pause();
        ws.destroy();
      } catch (e) {}
    };
  }, [src]);

  // Update waveform colors when theme changes
  useEffect(() => {
    const ws = wavesurferRef.current;
    if (!ws || !isReady) return;
    try {
      ws.setOptions({
        waveColor: isDark ? 'rgba(255, 255, 255, 0.2)' : 'rgba(0, 0, 0, 0.15)',
      });
    } catch (e) {
      console.warn('Wavesurfer setOptions skipped:', e);
    }
  }, [isDark, isReady]);

  // Handle wavesurfer resize when player expands/collapses
  useEffect(() => {
    if (wavesurferRef.current && isReady) {
      const timer = setTimeout(() => {
        if (wavesurferRef.current) {
          try {
            wavesurferRef.current.zoom(1);
          } catch (e) {
            console.warn('Wavesurfer zoom skipped:', e);
          }
        }
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [isExpanded, isReady]);

  const togglePlay = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    const ws = wavesurferRef.current;
    if (!ws) return;

    if (isPlaying) ws.pause();
    else ws.play();
  }, [isPlaying]);

  const handleVolumeClick = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    e.stopPropagation();
    const bar = volumeRef.current;
    const ws = wavesurferRef.current;
    if (!bar || !ws) return;

    const rect = bar.getBoundingClientRect();
    const newVolume = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    setVolume(newVolume);
    ws.setVolume(newVolume);
    setIsMuted(newVolume === 0);
  }, []);

  const toggleMute = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    const ws = wavesurferRef.current;
    if (!ws) return;

    if (isMuted) {
      ws.setVolume(volume || 0.8);
      setIsMuted(false);
    } else {
      ws.setVolume(0);
      setIsMuted(true);
    }
  }, [isMuted, volume]);

  const skipBack = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    const ws = wavesurferRef.current;
    if (ws) ws.skip(-15);
  }, []);

  const skipForward = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    const ws = wavesurferRef.current;
    if (ws) ws.skip(15);
  }, []);

  const changeSpeed = useCallback((e: React.MouseEvent, newSpeed: number) => {
    e.stopPropagation();
    setSpeed(newSpeed);
    const ws = wavesurferRef.current;
    if (ws) ws.setPlaybackRate(newSpeed);
  }, []);

  const handleWrapperClick = useCallback((e: React.MouseEvent) => {
    if (!isExpanded) {
      const target = e.target as HTMLElement;
      if (
        target.closest('button') ||
        target.closest(`.${styles.waveformContainer}`) ||
        target.closest(`.${styles.volumeSlider}`)
      ) {
        return;
      }
      setIsExpanded(true);
    }
  }, [isExpanded]);

  const minimize = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    setIsExpanded(false);
  }, []);

  const handleClose = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    if (onClose) onClose();
  }, [onClose]);

  const handleShareClick = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    if (onShare) {
      onShare();
    } else if (navigator.share) {
      navigator.share({ title, url: window.location.href }).catch(() => {});
    } else {
      navigator.clipboard.writeText(window.location.href);
    }
  }, [onShare, title]);

  return (
    <div 
      className={`${styles.playerWrapper} ${isExpanded ? styles.expanded : ''}`}
      onClick={handleWrapperClick}
    >
      <div className={styles.playerInner}>
        {/* Minimize Button (Only when expanded) */}
        {isExpanded && (
          <button className={styles.minimizeBtn} onClick={minimize} title="Minimize">
            <ChevronDownIcon />
          </button>
        )}

        {/* Cover */}
        <div className={styles.cover}>
          {coverUrl ? <img src={coverUrl} alt={title} /> : <MicrophoneIcon />}
        </div>

        {/* Track info */}
        <div className={styles.trackInfo}>
          <div className={styles.trackTitle}>{title}</div>
          <div className={styles.trackArtist}>{artist}</div>
        </div>

        {/* Controls */}
        <div className={styles.controls} onClick={(e) => e.stopPropagation()}>
          <button className={styles.skipBtn} onClick={skipBack} title="-15s"><SkipBackIcon /></button>
          <button className={styles.playBtn} onClick={togglePlay} disabled={!isReady}>
            {!isReady ? <LoaderIcon /> : isPlaying ? <PauseIcon /> : <PlayIcon />}
          </button>
          <button className={styles.skipBtn} onClick={skipForward} title="+15s"><SkipForwardIcon /></button>
        </div>

        {/* Waveform Progress */}
        <div className={styles.progressSection} onClick={(e) => e.stopPropagation()}>
          <span className={styles.time}>{formatTime(currentTime)}</span>
          <div className={styles.waveformContainer} ref={containerRef} style={{ flex: 1, margin: '0 10px', height: '36px' }} />
          <span className={styles.time}>{formatTime(duration)}</span>
        </div>

        {/* Volume */}
        <div className={styles.volumeSection} onClick={(e) => e.stopPropagation()}>
          <button className={styles.volumeBtn} onClick={toggleMute}>
            {isMuted || volume === 0 ? <VolumeMuteIcon /> : volume < 0.5 ? <VolumeLowIcon /> : <VolumeHighIcon />}
          </button>
          <div className={styles.volumeSlider} ref={volumeRef} onClick={handleVolumeClick}>
            <div className={styles.volumeFill} style={{ width: `${(isMuted ? 0 : volume) * 100}%` }} />
          </div>
        </div>

        {/* Expanded: Extra actions */}
        {isExpanded && (
          <div className={styles.expandedActions} onClick={(e) => e.stopPropagation()}>
            {/* Like */}
            {onLike && (
              <button
                className={`${styles.expandedBtn} ${isLiked ? styles.expandedBtnActive : ''}`}
                onClick={(e) => { e.stopPropagation(); onLike(); }}
              >
                {isLiked ? <HeartFillIcon /> : <HeartIcon />}
                <span>{likeCount ?? 0}</span>
              </button>
            )}

            {/* Views */}
            {viewCount !== undefined && (
              <div className={styles.expandedStat}>
                <EyeIcon />
                <span>{viewCount}</span>
              </div>
            )}

            {/* Share */}
            <button className={styles.expandedBtn} onClick={handleShareClick}>
              🔗
              <span>Paylaş</span>
            </button>

            {/* Speed */}
            <div className={styles.speedControl}>
              {SPEED_OPTIONS.map(s => (
                <button
                  key={s}
                  className={`${styles.speedBtn} ${speed === s ? styles.speedActive : ''}`}
                  onClick={(e) => changeSpeed(e, s)}
                >
                  {s}x
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Close */}
        {onClose && (
          <button className={styles.closeBtn} onClick={handleClose} title="Close"><CloseIcon /></button>
        )}
      </div>
    </div>
  );
}
