import { create } from 'zustand';

interface PlayerTrack {
  id: string;
  title: string;
  artist: string;
  audioUrl: string;
  coverUrl?: string;
  podcastId?: string;
  viewCount?: number;
  likeCount?: number;
  isLiked?: boolean;
}

interface PlayerState {
  currentTrack: PlayerTrack | null;
  isVisible: boolean;
  play: (track: PlayerTrack) => void;
  close: () => void;
}

export const usePlayerStore = create<PlayerState>((set) => ({
  currentTrack: null,
  isVisible: false,

  play: (track) => set({ currentTrack: track, isVisible: true }),
  close: () => set({ currentTrack: null, isVisible: false }),
}));
