'use client';

import React, { useRef, useState, useEffect, useCallback } from 'react';
import WaveSurfer from 'wavesurfer.js';
import { MicrophoneIcon, PlayIcon, PauseIcon, SkipBackIcon, SkipForwardIcon, VolumeMuteIcon, VolumeLowIcon, VolumeHighIcon, CloseIcon, LoaderIcon, ChevronDownIcon } from '@/components/ui/Icons/icons';
import styles from './AudioPlayer.module.css';

interface AudioPlayerProps {
  src: string;
  title: string;
  artist: string;
  coverUrl?: string;
  onClose?: () => void;
}

function formatTime(seconds: number): string {
  if (!seconds || isNaN(seconds)) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function AudioPlayer({ src, title, artist, coverUrl, onClose }: AudioPlayerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const wavesurferRef = useRef<WaveSurfer | null>(null);
  const volumeRef = useRef<HTMLDivElement>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.8);
  const [isMuted, setIsMuted] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);

  // Initialize wavesurfer
  useEffect(() => {
    if (!containerRef.current) return;
    let isDestroyed = false;

    const ws = WaveSurfer.create({
      container: containerRef.current,
      waveColor: 'rgba(255, 255, 255, 0.2)',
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

  // Handle wavesurfer resize when player expands/collapses
  useEffect(() => {
    if (wavesurferRef.current && isReady) {
      // Small timeout to allow the transition/layout change to complete
      const timer = setTimeout(() => {
        if (wavesurferRef.current) {
          try {
            wavesurferRef.current.zoom(1); // triggers internal recalculation/render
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

  const handleWrapperClick = useCallback((e: React.MouseEvent) => {
    // Only expand if it's currently minimized
    if (!isExpanded) {
      // Avoid expanding if we clicked a button, waveform, or volume slider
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

        {/* Close */}
        {onClose && (
          <button className={styles.closeBtn} onClick={handleClose} title="Close"><CloseIcon /></button>
        )}
      </div>
    </div>
  );
}
