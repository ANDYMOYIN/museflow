// MuseFlow — Chat store (messages, WebSocket state, dialog UI)

import { create } from 'zustand';
import type { ChatMessage } from '../types';

interface ChatState {
  messages: ChatMessage[];
  isOpen: boolean;
  isMinimized: boolean;
  position: { x: number; y: number };
  subtitleOpacity: number;
  fontSize: number;
  isConnecting: boolean;
  unreadCount: number;

  addMessage: (msg: ChatMessage) => void;
  setOpen: (open: boolean) => void;
  setMinimized: (min: boolean) => void;
  setPosition: (pos: { x: number; y: number }) => void;
  setSubtitleOpacity: (val: number) => void;
  setFontSize: (val: number) => void;
  setConnecting: (val: boolean) => void;
  incrementUnread: () => void;
  clearUnread: () => void;
}

export const useChatStore = create<ChatState>((set) => ({
  messages: [],
  isOpen: false,
  isMinimized: false,
  position: { x: window.innerWidth - 420, y: window.innerHeight - 560 },
  subtitleOpacity: 0.85,
  fontSize: 13,
  isConnecting: false,
  unreadCount: 0,

  addMessage: (msg) => set(s => ({ messages: [...s.messages, msg].slice(-200) })),
  setOpen: (open) => set({ isOpen: open, isMinimized: open ? false : undefined }),
  setMinimized: (min) => set({ isMinimized: min }),
  setPosition: (pos) => set({ position: pos }),
  setSubtitleOpacity: (val) => set({ subtitleOpacity: Math.max(0.3, Math.min(1, val)) }),
  setFontSize: (val) => set({ fontSize: Math.max(10, Math.min(20, val)) }),
  setConnecting: (val) => set({ isConnecting: val }),
  incrementUnread: () => set(s => ({ unreadCount: s.unreadCount + 1 })),
  clearUnread: () => set({ unreadCount: 0 }),
}));
