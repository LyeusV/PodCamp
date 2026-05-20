'use client';

import React from 'react';
import { AudioPlayer } from '@/components/podcast/AudioPlayer';
import { usePlayerStore } from '@/store/playerStore';

export function GlobalPlayer() {
  const { currentTrack, isVisible, close } = usePlayerStore();

  if (!isVisible || !currentTrack) return null;

  return (
    <AudioPlayer
      src={currentTrack.audioUrl}
      title={currentTrack.title}
      artist={currentTrack.artist}
      coverUrl={currentTrack.coverUrl}
      onClose={close}
    />
  );
}
