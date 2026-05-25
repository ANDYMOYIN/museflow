// MuseFlow — API client

import type { Song, LyricLine, WeatherData, PreferenceData, ReminderData } from '../types';

const BASE = '';

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${url}`, {
    headers: { 'Content-Type': 'application/json', ...options?.headers },
    ...options,
  });
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  return res.json();
}

export const api = {
  getLibrary(sort = 'recent', search = '') {
    const params = new URLSearchParams({ sort });
    if (search) params.set('search', search);
    return request<{ songs: Song[]; total: number }>(`/api/music/list?${params}`);
  },

  searchOnline(query: string) {
    return request<{ songs: Song[]; total: number }>(`/api/music/search?query=${encodeURIComponent(query)}`, { method: 'POST' });
  },

  downloadSong(params: Record<string, string>) {
    const qs = new URLSearchParams(params);
    return request<{ success: boolean; song?: Song; error?: string }>(`/api/music/download?${qs}`, { method: 'POST' });
  },

  getStreamUrl(songId: string) {
    return `${BASE}/api/music/stream/${songId}`;
  },

  getPlayUrl(source: string, hashVal = '', songmid = '') {
    const params = new URLSearchParams({ source, hash_val: hashVal, songmid });
    return request<{ success: boolean; play_url?: string }>(`/api/music/play-url?${params}`);
  },

  getLyrics(title = '', artist = '', songmid = '', hashVal = '') {
    const params = new URLSearchParams({ title, artist, songmid, hash_val: hashVal });
    return request<{ lyrics: string; lines: LyricLine[] }>(`/api/music/lyrics?${params}`);
  },

  getWeather(city = '') {
    const params = city ? `?city=${encodeURIComponent(city)}` : '';
    return request<WeatherData>(`/api/weather${params}`);
  },

  getRecommend() {
    return request<{ recommendations: { title: string; artist: string; reason: string }[]; mood: string; weather: string }>('/api/recommend');
  },

  getPreferences() {
    return request<PreferenceData>('/api/preferences');
  },

  updatePreferences(data: Record<string, unknown>) {
    return request<{ success: boolean }>('/api/preferences', { method: 'POST', body: JSON.stringify(data) });
  },

  getReminders() {
    return request<{ reminders: ReminderData[] }>('/api/reminders');
  },

  createReminder(data: { text: string; remind_at: string; type?: string }) {
    return request<ReminderData>('/api/reminders', { method: 'POST', body: JSON.stringify(data) });
  },

  deleteReminder(id: string) {
    return request<{ success: boolean }>(`/api/reminders/${id}`, { method: 'DELETE' });
  },

  getStats() {
    return request<{ total_songs: number; total_listens: number; unique_songs_played: number }>('/api/stats');
  },
};
