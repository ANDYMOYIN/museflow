// MuseFlow — Core TypeScript types

export interface Song {
  id: string;
  title: string;
  artist: string;
  album?: string;
  duration: number;
  coverUrl?: string;
  audioUrl?: string;
  file_path?: string;
  hash?: string;
  songmid?: string;
  source?: string;
  platform?: string;
  lyrics?: LyricLine[];
  added_at?: string;
}

export interface LyricLine {
  time: number;
  text: string;
}

export interface ChatMessage {
  role: 'user' | 'ai';
  content: string;
  timestamp: number;
}

export type ThemeId = 'minimal' | 'punk' | 'scifi' | 'space' | 'retro' | 'corridor';

export type SceneId =
  | 'morning-light' | 'midnight-ink' | 'misty-haze'
  | 'rainy-street' | 'cyber-factory' | 'digital-abyss'
  | 'bridge-command' | 'deep-space-dock' | 'quantum-comm'
  | 'low-orbit' | 'nebula' | 'asteroid-belt'
  | 'synthwave-sunset' | 'arcade-pixel' | 'cassette-deck'
  | 'stone-corridor' | 'glass-tube' | 'mirror-void';

export type VisualizerMode = 'ripple-blocks' | 'diffusion-halo' | 'particle-spectrum';

export interface ThemeDefinition {
  id: ThemeId;
  name: string;
  nameZh: string;
  cssVars: Record<string, string>;
  scenes: SceneConfig[];
  cursorStyle: 'dot' | 'pixel' | 'hologram' | 'star' | 'neon' | 'simple';
}

export interface SceneConfig {
  id: SceneId;
  name: string;
  nameZh: string;
  component: 'galaxy' | 'space' | 'corridor';
  params?: Record<string, unknown>;
}

export interface WeatherData {
  weather: string;
  city: string;
}

export interface PreferenceData {
  genres: string[];
  artists: string[];
  moods: string[];
  languages: string[];
  favorite_songs: string[];
  listen_history: unknown[];
  theme: string;
  volume: number;
  speaker_name: string;
}

export interface ReminderData {
  id: string;
  text: string;
  remind_at: string;
  type: string;
  done: boolean;
}

export interface WSMessage {
  type: 'message' | 'play_result' | 'reminder_added' | 'reminder_fired';
  content?: string;
  commands?: Command[];
  found?: boolean;
  song?: Song;
  text?: string;
  source?: string;
  error?: string;
}

export interface Command {
  type: 'play' | 'remind';
  query?: string;
  text?: string;
  time?: string;
}
