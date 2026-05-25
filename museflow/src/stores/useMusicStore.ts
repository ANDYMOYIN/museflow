// MuseFlow — Music store (player state, playlist, visualizer)

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Song, VisualizerMode } from '../types';

interface MusicState {
  currentSong: Song | null;
  playlist: Song[];
  playlistIndex: number;
  isPlaying: boolean;
  volume: number;
  progress: number;
  duration: number;
  loopMode: 'none' | 'one' | 'all';
  visualizerMode: VisualizerMode;

  // Actions
  setSong: (song: Song) => void;
  play: () => void;
  pause: () => void;
  togglePlay: () => void;
  next: () => void;
  prev: () => void;
  seek: (time: number) => void;
  setVolume: (v: number) => void;
  setProgress: (p: number) => void;
  setDuration: (d: number) => void;
  setLoopMode: (mode: 'none' | 'one' | 'all') => void;
  setVisualizerMode: (mode: VisualizerMode) => void;
  addToPlaylist: (song: Song) => void;
  removeFromPlaylist: (songId: string) => void;
  setPlaylist: (songs: Song[]) => void;
}

export const useMusicStore = create<MusicState>()(
  persist(
    (set, get) => ({
      currentSong: null,
      playlist: [],
      playlistIndex: -1,
      isPlaying: false,
      volume: 0.7,
      progress: 0,
      duration: 0,
      loopMode: 'all',
      visualizerMode: 'ripple-blocks',

      setSong: (song) => {
        const idx = get().playlist.findIndex(s => s.id === song.id);
        if (idx >= 0) {
          set({ currentSong: song, playlistIndex: idx });
        } else {
          set(s => ({
            currentSong: song,
            playlist: [...s.playlist, song],
            playlistIndex: s.playlist.length,
          }));
        }
      },
      play: () => set({ isPlaying: true }),
      pause: () => set({ isPlaying: false }),
      togglePlay: () => set(s => ({ isPlaying: !s.isPlaying })),
      next: () => {
        const { playlist, playlistIndex, loopMode } = get();
        if (!playlist.length) return;
        let nextIdx = playlistIndex + 1;
        if (nextIdx >= playlist.length) {
          nextIdx = loopMode === 'all' ? 0 : playlistIndex;
        }
        if (nextIdx < playlist.length) {
          set({ currentSong: playlist[nextIdx], playlistIndex: nextIdx });
        }
      },
      prev: () => {
        const { playlist, playlistIndex } = get();
        if (!playlist.length) return;
        const prevIdx = playlistIndex <= 0 ? playlist.length - 1 : playlistIndex - 1;
        if (prevIdx < playlist.length) {
          set({ currentSong: playlist[prevIdx], playlistIndex: prevIdx });
        }
      },
      seek: (time) => set({ progress: time }),
      setVolume: (v) => set({ volume: Math.max(0, Math.min(1, v)) }),
      setProgress: (p) => set({ progress: p }),
      setDuration: (d) => set({ duration: d }),
      setLoopMode: (mode) => set({ loopMode: mode }),
      setVisualizerMode: (mode) => set({ visualizerMode: mode }),
      addToPlaylist: (song) => set(s => {
        if (s.playlist.find(p => p.id === song.id)) return s;
        return { playlist: [...s.playlist, song] };
      }),
      removeFromPlaylist: (songId) => set(s => ({
        playlist: s.playlist.filter(p => p.id !== songId),
        playlistIndex: s.playlist.findIndex(p => p.id === songId) === s.playlistIndex ? -1 : s.playlistIndex,
      })),
      setPlaylist: (songs) => set({ playlist: songs, playlistIndex: 0 }),
    }),
    { name: 'museflow-music' }
  )
);
